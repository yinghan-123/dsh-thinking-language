/**
 * dsh-thinking-language — host entry: switch the language of the agent's
 * thinking/reasoning process.
 *
 * Registers the `thinking-language` settings namespace, injects a
 * system-prompt section that tells the model to write its chain-of-thought in
 * the selected language (evaluated per prompt assembly), and injects a dynamic
 * prompt context that re-states the choice on every model step.
 *
 * The browser half (`./client`) renders the language picker row in Settings →
 * General and writes the same namespace, so both surfaces stay in sync.
 *
 * Compatibility notes (why this file looks the way it does):
 *
 *  - Every service is acquired through its own nested `ctx.inject` branch. A
 *    harness without `systemPrompt` still gets the settings namespace instead
 *    of a fiber that never activates.
 *  - Two settings generations are supported. DSH 0.1.x has
 *    `settings.register(ns, schema)` and hands back an owner scope; DSH 0.2.x
 *    dropped it — the namespace *is* this plugin's profile entry, keyed by the
 *    entry id (`thinking-language`), and is served only when the exported
 *    `Config` declares a volatile field. The namespace is therefore claimed
 *    defensively: whichever generation is present is used, an absent one logs
 *    once, and the prompt surfaces keep working either way.
 *  - The preference is read from the live source of its generation: the
 *    registered scope on 0.1.x, and this plugin's own resolved config on
 *    0.2.x, where a volatile field is a reference its owning runtime updates
 *    in place.
 *  - A volatile-capable schemastery is not required. The field is marked
 *    volatile directly and the reference is built by this plugin against
 *    cosmokit's shared `Symbol.for` protocol (`markVolatile` /
 *    `withVolatileReference`), so a profile whose lockfile pinned an older
 *    schemastery — one without the `.volatile()` decorator — is still served a
 *    live, writable namespace instead of a silently missing settings page.
 *  - `auto` resolves against the locales this host can actually see: the stored
 *    `locale.preference` first, then the OS language detected through `Intl`
 *    and the POSIX environment, then English. The shell only stores a
 *    preference once the user picks a UI language, so without the detection a
 *    Chinese system would have silently fallen back to English.
 */
import z from "@deepseek-ai/schemastery";
import {
	FALLBACK_THINKING_LANGUAGE,
	THINKING_LANGUAGE_DEFAULT,
	THINKING_LANGUAGE_FIELD,
	THINKING_LANGUAGE_IDS,
	THINKING_LANGUAGE_OFF,
	THINKING_LANGUAGES,
	THINKING_NAMESPACE,
	SYSTEM_LOCALE_FIELD,
	VIOLATIONS_FIELD,
	GUARD_ENABLED_FIELD,
	GUARD_RATIO_FIELD,
	GUARD_MIN_LETTERS_FIELD,
	GUARD_MIN_LETTERS,
	GUARD_SCRIPTS,
	GUARD_TARGET_RATIO,
	currentLanguage,
	guardScriptCounts,
	guardVerdict,
	languageForSystemLocale,
	languageLabel,
	localeChain,
	normalizeLocale,
	resolveLanguage,
	resolveLanguagePreference,
	systemLocaleCandidates,
	thinkingCorrection,
	thinkingInstruction,
	thinkingReminder,
	trackSettingsScope
} from "./languages.js";

/** Stable Cordis plugin name. */
export const name = "thinking-language";

/** Plugin-level service requirements: none — every service is acquired through nested `ctx.inject` branches. */
export const inject = [];

/**
 * The shared key of cosmokit's volatile-reference protocol.
 *
 * References are recognized through a global symbol rather than by class
 * identity, so a reference built here is understood by the harness's own
 * cosmokit copy however many copies of the library are installed.
 */
const VOLATILE_WRITE = Symbol.for("cosmokit.volatile.write");

/**
 * The config fields that must resolve to live references.
 *
 * All are written while the plugin runs — the user's pick from the settings
 * page, the browser-reported locale from the client half, the guard's toggle
 * and thresholds from the settings page, and the guard's violation counter
 * from the host observer — and a DSH 0.2.x settings write is accepted only
 * for a path the schema marks volatile.
 */
const VOLATILE_FIELDS = [THINKING_LANGUAGE_FIELD, SYSTEM_LOCALE_FIELD, VIOLATIONS_FIELD, GUARD_ENABLED_FIELD, GUARD_RATIO_FIELD, GUARD_MIN_LETTERS_FIELD];

/**
 * Wrap a parsed value in a volatile reference.
 *
 * This is the shape `createVolatile()` produces in a current cosmokit, and
 * what schemastery 3.18.4's resolver returns for a `volatile()` field: a frozen
 * reference whose value only its owning runtime swaps. The Settings service
 * hands the running fiber's reference to the Loader, which compares it with
 * `deepEqual(…, true)` — references always compare equal to each other — and
 * commits changed values with `updateVolatile()` without remounting the
 * plugin. The reference is therefore what makes a settings write live.
 */
function volatileReference(value) {
	let current = value;
	return Object.freeze({
		get: () => current,
		[VOLATILE_WRITE]: (next) => {
			current = next;
		}
	});
}

/** Whether a parsed value already is a volatile reference (from any cosmokit copy). */
function isVolatileReference(value) {
	return typeof value === "object" && value !== null && VOLATILE_WRITE in value;
}

/**
 * Mark a schema field as volatile.
 *
 * `volatileForm()` reads this marker to decide whether the namespace is served
 * at all, and `isVolatilePath()` reads it for every write, so it must be set
 * even where the decorator is missing: `.volatile()` arrived in schemastery
 * 3.18.4, while an installed copy pinned by a stale lockfile can be an older
 * 3.18.x that only carries `meta`.
 */
function markVolatile(field) {
	if (typeof field.volatile === "function") return field.volatile();
	field.meta = { ...field.meta, volatile: true };
	return field;
}

/**
 * Make a schema resolve its volatile fields into live references.
 *
 * A config is parsed through the schema's own Standard-Schema face
 * (`Config["~standard"].validate`), which the Loader calls for every config
 * update, so this is the one place a reference can be introduced when the
 * installed schemastery does not create one itself. A schemastery that already
 * wraps volatile fields returns references, which pass through untouched;
 * `vendor` is preserved so the Loader keeps diffing the config as schemastery
 * and takes its in-place update path.
 *
 * Every field in {@link VOLATILE_FIELDS} is wrapped, and the original result is
 * returned unchanged when all of them already are references, so a schemastery
 * that handles `.volatile()` itself keeps its own value identity.
 */
function withVolatileReference(schema) {
	const face = schema["~standard"];
	const validate = face.validate;
	Object.defineProperty(schema, "~standard", {
		configurable: true,
		get() {
			return {
				version: face.version,
				vendor: face.vendor,
				validate: (value, options) => {
					const result = validate(value, options);
					if (result === null || typeof result !== "object" || !("value" in result)) return result;
					const parsed = result.value;
					if (parsed === null || typeof parsed !== "object") return result;
					let next = parsed;
					for (const field of VOLATILE_FIELDS) {
						const current = Reflect.get(parsed, field);
						if (current === undefined || isVolatileReference(current)) continue;
						next = { ...next, [field]: volatileReference(current) };
					}
					return next === parsed ? result : { ...result, value: next };
				}
			};
		}
	});
	return schema;
}

/**
 * Build the durable settings schema.
 *
 * The field carries per-language metadata (`description` = endonym plus
 * English name) so a configuration form can render a friendly enum label, and
 * so the browser page can derive its picker from the registered schema instead
 * of keeping a second copy of the catalog. `description()` is applied only
 * when the installed schemastery provides it, and the construction falls back
 * to a plain union — an unknown-builder harness still gets a valid schema.
 *
 * The field is marked volatile and resolves to a live reference: DSH 0.2.x
 * derives the served namespace list from `volatileForm()` and the writable
 * paths from `isVolatilePath()`, both of which key off that marker.
 */
function buildSettingsSchema() {
	// `off` is last: not a language, but the explicit "switch the feature off"
	// choice. It carries no label (like `auto`); the browser half renders it
	// through its locale dictionary (`lang.off`).
	const languageValues = [THINKING_LANGUAGE_DEFAULT, ...THINKING_LANGUAGE_IDS, THINKING_LANGUAGE_OFF];
	const consts = languageValues.map((value) => {
		const label = languageLabel(value);
		const base = z.const(value);
		if (label === undefined) return base;
		// `description()` returns a labelled copy; the original stays untouched so
		// a schemastery without it still yields a usable, if unlabelled, schema.
		return typeof base.description === "function" ? base.description(label) : base;
	});
	const field = markVolatile(z.union(consts).default(THINKING_LANGUAGE_DEFAULT));
	// The browser-reported locale is machine state, not a choice: it stays out of
	// the picker (which reads the enum above) and exists only so the client can
	// hand the Host the one value it cannot observe by itself.
	const reported = markVolatile(z.string().default(""));
	// The guard's cumulative violation counter: written by the host observer on
	// every non-compliant reasoning block, read by the settings page. Machine
	// state like `systemLocale`, so it stays out of the picker.
	const violations = markVolatile(z.natural().default(0));
	// The guard's on/off toggle: the settings page flips it; the client guard
	// body and the host counter both stand down when it is false. The default
	// true keeps existing settings documents guarded.
	const guardEnabled = markVolatile(z.boolean().default(true));
	// The guard's tunable detection thresholds, adjusted on the settings page:
	// a sample passes when its target-script share reaches the ratio, or when
	// it is shorter than the letter minimum. The schema bounds keep stored
	// values sane; the reads re-check them anyway.
	const guardRatio = markVolatile(z.number().min(0).max(1).default(GUARD_TARGET_RATIO));
	const guardMinLetters = markVolatile(z.number().min(10).max(500).default(GUARD_MIN_LETTERS));
	return withVolatileReference(z.object({
		[THINKING_LANGUAGE_FIELD]: field,
		[SYSTEM_LOCALE_FIELD]: reported,
		[VIOLATIONS_FIELD]: violations,
		[GUARD_ENABLED_FIELD]: guardEnabled,
		[GUARD_RATIO_FIELD]: guardRatio,
		[GUARD_MIN_LETTERS_FIELD]: guardMinLetters
	}));
}

/** Durable settings schema; the schema default is `auto` (follow the system locale). */
export const Config = buildSettingsSchema();

/**
 * The single namespace claim this plugin owns: the settings service used for
 * reads, the namespace scope `settings.register()` returned when the harness
 * provides one (DSH 0.1.x), and this plugin's own resolved config (DSH 0.2.x,
 * where the entry itself is the namespace).
 *
 * Module-level state is enough because the settings namespace is a process
 * singleton: a second registration in the same process would be rejected as a
 * duplicate anyway, and `apply` is called once per plugin fiber.
 */
const registration = {
	/** Set once the claim was attempted, so a refused attempt is not retried per branch. */
	attempted: false,
	/** The namespace scope, when the harness returns one. */
	scope: undefined,
	/** This plugin's resolved config, whose volatile fields are live references. */
	config: undefined
};

/**
 * Forget the recorded registration so the next `apply` registers again.
 *
 * The settings namespace is a process singleton, so this exists for the two
 * flows where a fresh registration attempt is the point: a development reload
 * that swaps the plugin body, and a test that exercises a harness refusing the
 * registration.
 */
export function resetRegistration() {
	registration.attempted = false;
	registration.scope = undefined;
	registration.config = undefined;
}

/**
 * The read handle for one application context: the registered scope, else this
 * plugin's own live config, else the settings service itself.
 */
function languageReader(ctx) {
	return registration.scope ?? registration.config ?? ctx.get("settings");
}

/**
 * Claim the settings namespace once, tolerating a harness that has neither
 * generation available.
 *
 * @param ctx - the settings-injected context, used for the service and effects.
 * @param fiber - the plugin's own fiber, which owns the settings presentation.
 * @returns the namespace scope on the generation that has one, else undefined.
 */
function ensureNamespace(ctx, fiber) {
	if (registration.attempted) return registration.scope;
	registration.attempted = true;
	const settings = ctx.get("settings");
	try {
		if (typeof settings.register === "function") {
			// DSH 0.1.x: the plugin hands over its namespace and schema, and later
			// reads the live section back through the returned owner scope.
			registration.scope = trackSettingsScope(settings.register(THINKING_NAMESPACE, Config));
			return registration.scope;
		}
		if (typeof settings.configure === "function") {
			// DSH 0.2.x: this plugin's profile entry IS the namespace, keyed by
			// the entry id and served from the exported `Config`; the only thing
			// left to declare is that the instance draws its own settings row
			// (the browser half) instead of an auto-generated page. The owner
			// fiber must be the plugin's own, because that is the fiber the
			// settings service looks the policy up by.
			ctx.effect(() => settings.configure({ auto: false }, fiber));
		}
	} catch (error) {
		// A harness that already owns the namespace (or validates registrations
		// more strictly) must not take the prompt surfaces down with it: log once
		// and keep reading through whatever handle is left.
		const logger = ctx.get("logger");
		if (logger !== undefined && typeof logger.warn === "function") logger.warn("thinking-language: settings namespace not registered", error);
	}
	return registration.scope;
}

/**
 * The system locales this host can detect, most specific first.
 *
 * `auto` used to fall back to English on a Chinese machine because the only
 * locale it consulted was `locale.preference`, which the shell writes ONLY when
 * the user picked a UI language explicitly. The Host has no access to the
 * renderer's `navigator.languages`, so it derives the OS language from what it
 * does have: the runtime's ICU default (`Intl`, which Electron initializes from
 * `app.getLocale()`/the OS) and the POSIX environment of the Host process.
 *
 * Re-detected per prompt assembly: on a phone the OS language can change while
 * the Host process runs, and the detection is two cheap reads (the runtime's
 * ICU default and the POSIX environment). The browser-reported locale outranks
 * these candidates, so on DSHM this fallback only matters between a language
 * change and the page's next re-report.
 */
function detectedSystemLocales() {
	let intlLocale;
	try {
		intlLocale = new Intl.DateTimeFormat().resolvedOptions().locale;
	} catch {
		// A stripped ICU build may refuse; the environment variables below and
		// the built-in fallback still answer.
	}
	const env = typeof process === "object" && process !== null ? process.env : undefined;
	return systemLocaleCandidates({ intlLocale, env });
}

/**
 * The locale the browser reported on its last boot, when it has one.
 *
 * It rides in this plugin's own config — the client half writes the volatile
 * field — because on DSHM the Host has no other way to see the renderer's
 * locale: `navigator.languages` and the native `__DSH_LOCALE__` bridge never
 * leave the page, and the Host runtime's own `Intl`/environment does not
 * necessarily reflect the device language.
 * @returns the reported BCP 47 tag, or undefined before the client reports one.
 */
function reportedSystemLocale() {
	const config = registration.config;
	if (config === null || typeof config !== "object") return undefined;
	const value = Reflect.get(config, SYSTEM_LOCALE_FIELD);
	const tag = value !== null && typeof value === "object" && typeof value.get === "function" ? value.get() : value;
	return typeof tag === "string" && tag.trim() !== "" ? tag.trim() : undefined;
}

/**
 * Read the cumulative violation counter from this plugin's live config.
 * @returns the stored count, or 0 when absent or malformed.
 */
function readViolations() {
	const config = registration.config;
	if (config === null || typeof config !== "object") return 0;
	const value = Reflect.get(config, VIOLATIONS_FIELD);
	const count = value !== null && typeof value === "object" && typeof value.get === "function" ? value.get() : value;
	return typeof count === "number" && Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
}

/**
 * Read the guard's on/off toggle from this plugin's live config.
 * @returns true unless the settings page explicitly stored false.
 */
function readGuardEnabled() {
	const config = registration.config;
	if (config === null || typeof config !== "object") return true;
	const value = Reflect.get(config, GUARD_ENABLED_FIELD);
	const enabled = value !== null && typeof value === "object" && typeof value.get === "function" ? value.get() : value;
	return enabled !== false;
}

/**
 * Read the guard's tunable detection thresholds from this plugin's live
 * config. Absent or non-finite values fall back to the built-in defaults, so
 * a malformed document never widens or narrows the guard by accident.
 * @returns `{ minLetters, targetRatio }` used by the observer's verdict.
 */
function readGuardThresholds() {
	const config = registration.config;
	const read = (fieldName, fallback) => {
		if (config === null || typeof config !== "object") return fallback;
		const value = Reflect.get(config, fieldName);
		const number = value !== null && typeof value === "object" && typeof value.get === "function" ? value.get() : value;
		return typeof number === "number" && Number.isFinite(number) ? number : fallback;
	};
	return {
		minLetters: read(GUARD_MIN_LETTERS_FIELD, GUARD_MIN_LETTERS),
		targetRatio: read(GUARD_RATIO_FIELD, GUARD_TARGET_RATIO)
	};
}

/**
 * Sessions whose latest observed reasoning block was non-compliant. The
 * per-step reminder switches to the corrective line while a session is in
 * this set; a compliant block removes it again. Keyed by session id, so
 * subagents and parallel sessions never correct each other's prompts.
 */
const correctionSessions = new Set();

/**
 * The session id of one prompt-assembly context, when it carries one.
 * @param context - the assembly context passed to prompt text callbacks.
 * @returns the session id, or undefined.
 */
function contextSessionId(context) {
	if (context === null || typeof context !== "object") return undefined;
	const session = context.session;
	const id = session !== null && typeof session === "object" ? session.id : undefined;
	return typeof id === "string" && id !== "" ? id : undefined;
}

/**
 * The per-step reminder for one prompt assembly: the normal short nudge, or
 * the corrective line while the session's latest observed reasoning block was
 * non-compliant (the model then retries the language on the very next call).
 * @param context - the assembly context passed to prompt text callbacks.
 * @param promptCtx - the settings-injected plugin context.
 * @returns the reminder text for this assembly.
 */
function thinkingReminderText(context, promptCtx) {
	const { effective } = readLanguage(promptCtx);
	const sessionId = contextSessionId(context);
	if (readGuardEnabled() && sessionId !== undefined && correctionSessions.has(sessionId)) {
		const correction = thinkingCorrection(effective);
		if (correction !== "") return correction;
	}
	return thinkingReminder(effective);
}

/**
 * Observe one finalized reasoning block: detect the guard's target language,
 * and when the sample does not comply, persist the incremented counter and
 * log the violation. Observation is best-effort: a settings write failure is
 * logged once per step and never disturbs the model call.
 * @param ctx - the settings-injected context.
 * @param text - the finalized reasoning block text.
 */
function observeReasoningBlock(ctx, text, sessionId) {
	if (!readGuardEnabled()) return;
	const { effective } = readLanguage(ctx);
	if (effective === THINKING_LANGUAGE_OFF) return;
	if (guardVerdict(text, effective, readGuardThresholds()).compliant) {
		if (sessionId !== undefined) correctionSessions.delete(sessionId);
		return;
	}
	if (sessionId !== undefined) correctionSessions.add(sessionId);
	const settings = ctx.get("settings");
	const next = readViolations() + 1;
	const logger = ctx.get("logger");
	if (settings !== undefined && settings !== null && typeof settings.update === "function") {
		const pending = settings.update(THINKING_NAMESPACE, { [VIOLATIONS_FIELD]: next });
		if (pending !== undefined && typeof pending.then === "function") pending.then(undefined, (error) => {
			if (logger !== undefined && typeof logger.warn === "function") logger.warn("thinking-language: could not persist the violation counter", error);
		});
	}
	if (logger !== undefined && typeof logger.warn === "function") logger.warn(`thinking-language: reasoning step did not use ${effective}; cumulative violations: ${next}`);
}

/** The current setting plus the effective instruction language for one context. */
function readLanguage(ctx) {
	// The preference comes from the generation's live source (scope or own
	// config); the system locale lives in another namespace and can only be read
	// through the settings service itself. `auto` resolves as: stored UI-language
	// preference → the live config preference → the system locale the browser
	// reported → the Host runtime's own detection → English.
	const settings = languageReader(ctx);
	const preference = currentLanguage(settings);
	const candidates = [reportedSystemLocale(), ...detectedSystemLocales()]
		.filter((tag) => typeof tag === "string" && tag !== "");
	return {
		settings,
		language: preference,
		effective: resolveLanguagePreference(preference, ctx.get("settings"), candidates)
	};
}

/**
 * Register the settings namespace and the reasoning-language prompt surfaces.
 * @param ctx - Host plugin context.
 * @param config - this plugin's resolved config; on DSH 0.2.x its volatile
 *   field is the live preference and the read handle for the prompt surfaces.
 */
export function apply(ctx, config) {
	if (config !== undefined && config !== null) registration.config = config;
	const fiber = ctx.fiber;
	ctx.inject(["settings"], (settingsCtx) => {
		ensureNamespace(settingsCtx, fiber);
	});
	ctx.inject(["systemPrompt", "settings"], (promptCtx) => {
		// Registered before the first assembly that needs it; the section text is
		// evaluated per assembly, so the choice applies to every new session.
		promptCtx.systemPrompt.section({
			name: "app:thinking-language",
			order: 85,
			interpolate: false,
			text: () => thinkingInstruction(readLanguage(promptCtx).effective)
		});
		// Per-step dynamic reminder: appended after the user message on every
		// model call, so a language switch takes effect on the next call even in
		// a session whose system prompt was assembled earlier. After the observer
		// flags a session's reasoning block as non-compliant, this same surface
		// switches to the corrective line for that session's next calls.
		promptCtx.systemPrompt.context({
			name: "app:thinking-language-reminder",
			order: 1000,
			interpolate: false,
			text: (context) => thinkingReminderText(context, promptCtx)
		});
	});
	// Guard statistics: observe every finalized reasoning block of every agent
	// (agent events carry a scope filter, so this subscribes globally) and count
	// the ones the guard would block. Observation only — the blocking itself
	// happens in the browser half's reasoning body.
	ctx.inject(["settings"], (observeCtx) => {
		observeCtx.on("agent/assistant-stream", (payload) => {
			const frame = payload !== null && typeof payload === "object" ? payload.frame : undefined;
			if (frame === null || typeof frame !== "object" || frame.type !== "chunk") return;
			const chunk = frame.chunk;
			if (chunk === null || typeof chunk !== "object" || chunk.type !== "block-end") return;
			const block = chunk.block;
			if (block === null || typeof block !== "object" || block.type !== "reasoning") return;
			if (typeof block.text !== "string" || block.text.trim() === "") return;
			const agent = payload.agent;
			const agentSession = agent !== null && typeof agent === "object" ? agent.session : undefined;
			const sessionId = agentSession !== null && typeof agentSession === "object" && typeof agentSession.id === "string" && agentSession.id !== "" ? agentSession.id : undefined;
			observeReasoningBlock(observeCtx, block.text, sessionId);
		}, { global: true });
	});
}

export {
	FALLBACK_THINKING_LANGUAGE,
	THINKING_LANGUAGE_DEFAULT,
	THINKING_LANGUAGE_FIELD,
	THINKING_LANGUAGE_IDS,
	THINKING_LANGUAGE_OFF,
	THINKING_LANGUAGES,
	THINKING_NAMESPACE,
	SYSTEM_LOCALE_FIELD,
	VIOLATIONS_FIELD,
	GUARD_ENABLED_FIELD,
	GUARD_RATIO_FIELD,
	GUARD_MIN_LETTERS_FIELD,
	GUARD_MIN_LETTERS,
	GUARD_SCRIPTS,
	GUARD_TARGET_RATIO,
	currentLanguage,
	guardScriptCounts,
	guardVerdict,
	languageForSystemLocale,
	languageLabel,
	localeChain,
	normalizeLocale,
	resolveLanguage,
	resolveLanguagePreference,
	systemLocaleCandidates,
	thinkingCorrection,
	thinkingInstruction,
	thinkingReminder
};
