/**
 * dsh-thinking-language — the pure core: the thinking-language catalog, the
 * system-locale → thinking-language resolution, and the model-facing texts.
 *
 * Every export here is free of cordis, Node builtins, and browser globals, so
 * the same facts drive the settings schema, the system-prompt section, and the
 * test suite.
 *
 * The browser half (`lib/client.js`) cannot import this file: a DSH client
 * bundle is served as one self-contained factory per package, and its
 * `require` resolves only platform seed words and other registered client
 * bundles — never a relative path inside the package. The client therefore
 * keeps its own copy of the catalog (for its last-resort fallback) and reads
 * the authoritative copy from the host-registered settings schema at runtime;
 * `smoke-test.mjs` fails when the two copies drift.
 */

/**
 * The thinking-language catalog: ids shared by the settings schema, the
 * system-prompt section, and the browser settings row.
 *
 * `native` is the endonym shown verbatim in the picker. `regionless` marks the
 * entry a language-only request resolves to (`fr` → `fr`, `ja` → `ja`); the
 * Chinese entries deliberately omit it, because script and region — not the
 * bare `zh` — decide between Simplified and Traditional. `directive` is a
 * reinforcement sentence written in the target language itself; the model sees
 * it verbatim in both prompt surfaces.
 */
export const THINKING_LANGUAGES = [
	{ id: "zh-CN", name: "Simplified Chinese", native: "简体中文", directive: "语言要求（强制，最高优先级）：从第一个字起，内部思考必须全程使用简体中文，禁止先英文思考再翻译。", short: "继续用简体中文思考，从第一句起，不得先用其他语言思考再翻译。", correction: "你刚才的思考没有使用简体中文。从下一个字起，必须全程使用简体中文思考，禁止先用其他语言思考再翻译。" },
	{ id: "zh-TW", name: "Traditional Chinese", native: "繁體中文", directive: "語言要求（強制，最高優先級）：從第一個字起，內部思考必須全程使用繁體中文，禁止先英文思考再翻譯。", short: "繼續用繁體中文思考，從第一句起，不得先用其他語言思考再翻譯。", correction: "你剛才的思考沒有使用繁體中文。從下一個字起，必須全程使用繁體中文思考，禁止先用其他語言思考再翻譯。" },
	{ id: "en", name: "English", native: "English", regionless: true, directive: "Language requirement (mandatory, highest priority): from the very first reasoning token, think entirely in English; never reason in another language first and translate afterwards.", short: "Keep thinking in English from the first sentence; never think in another language and translate afterwards.", correction: "Your previous reasoning did not use English. From the next token on, you must reason entirely in English; never reason in another language first and translate afterwards." },
	{ id: "ru", name: "Russian", native: "Русский", regionless: true, directive: "Требование к языку (обязательное, высший приоритет): с первого же слова рассуждений думайте только на русском языке; не рассуждайте на другом языке с последующим переводом.", short: "Продолжайте рассуждать на русском языке с первой фразы; не рассуждайте сначала на другом языке, а затем переводите.", correction: "Предыдущее размышление не было на русском языке. С самого следующего слова вы должны размышлять только на русском языке; не размышляйте сначала на другом языке, а затем переводите." },
	{ id: "fr", name: "French", native: "Français", regionless: true, directive: "Exigence de langue (obligatoire, priorité absolue) : dès le premier mot du raisonnement, pensez entièrement en français ; ne raisonnez jamais d'abord dans une autre langue pour traduire ensuite.", short: "Continuez à raisonner en français dès la première phrase ; ne raisonnez pas d'abord dans une autre langue pour traduire ensuite.", correction: "Votre raisonnement précédent n'utilisait pas le français. Dès le jeton suivant, vous devez raisonner entièrement en français ; ne raisonnez jamais dans une autre langue puis traduisez." },
	{ id: "de", name: "German", native: "Deutsch", regionless: true, directive: "Sprachvorgabe (verbindlich, höchste Priorität): Denke vom allerersten Wort der Überlegung an vollständig auf Deutsch; denke niemals zuerst in einer anderen Sprache und übersetze danach.", short: "Denken Sie ab dem ersten Satz auf Deutsch; denken Sie niemals zuerst in einer anderen Sprache und übersetzen Sie danach.", correction: "Ihr letzter Denkschritt nutzte nicht Deutsch. Ab dem nächsten Token müssen Sie vollständig auf Deutsch denken; denken Sie niemals zuerst in einer anderen Sprache und übersetzen Sie danach." },
	{ id: "es", name: "Spanish", native: "Español", regionless: true, directive: "Requisito de idioma (obligatorio, máxima prioridad): desde la primera palabra del razonamiento, piensa siempre en español; nunca pienses primero en otro idioma para luego traducir.", short: "Sigue pensando en español desde la primera frase; nunca pienses primero en otro idioma para traducir después.", correction: "Su razonamiento anterior no usó el español. Desde el siguiente token, debe razonar completamente en español; nunca razone primero en otro idioma y luego traduzca." },
	{ id: "ar", name: "Arabic", native: "العربية", regionless: true, directive: "متطلبات اللغة (إلزامية وبأولوية قصوى): فكر من أول كلمة في التسلسل باللغة العربية فقط، ولا تفكر بلغة أخرى ثم تترجم.", short: "واصل التفكير بالعربية من الجملة الأولى؛ ولا تفكر بلغة أخرى ثم تترجم.", correction: "لم يستخدم تفكيرك السابق العربية. من الرمز التالي، يجب أن تفكر بالعربية بالكامل؛ لا تفكر بلغة أخرى أولاً ثم تترجم." },
	{ id: "pt", name: "Portuguese", native: "Português", regionless: true, directive: "Requisito de idioma (obrigatório, prioridade máxima): desde a primeira palavra do raciocínio, pense sempre em português; nunca pense primeiro em outro idioma para depois traduzir.", short: "Continue pensando em português desde a primeira frase; nunca pense primeiro em outro idioma para depois traduzir.", correction: "Seu raciocínio anterior não usou português. Do próximo token em diante, você deve raciocinar inteiramente em português; nunca raciocine primeiro em outro idioma e depois traduza." },
	{ id: "ja", name: "Japanese", native: "日本語", regionless: true, directive: "言語要件（強制・最優先）：思考の最初の一文字から日本語で考え、ほかの言語で考えてから翻訳することは禁止します。", short: "最初の一文から日本語で考え続けてください。他の言語で考えてから翻訳しないでください。", correction: "直前の思考は日本語を使っていません。次の文字から必ず日本語で考えてください；他の言語で考えてから翻訳することは禁止です。" }
];

/** The "follow the system" value: the model thinks in the system/UI locale. */
export const THINKING_LANGUAGE_DEFAULT = "auto";

/**
 * The "off" value: no thinking-language instruction is injected at all.
 *
 * Not a catalog language — it never matches a system locale and carries no
 * instruction or reminder: choosing it is the in-plugin way to switch the
 * feature off without disabling the plugin. The host resolver passes it
 * through unchanged, and the instruction/reminder builders return "" for it
 * exactly as they do for an unknown id.
 */
export const THINKING_LANGUAGE_OFF = "off";

/** Field carrying the guard's cumulative violation counter. */
export const VIOLATIONS_FIELD = "violations";

/** Field toggling the reasoning guard (display blocking + violation counting). */
export const GUARD_ENABLED_FIELD = "guardEnabled";

/** Field carrying the guard's target-script ratio threshold (0–1). */
export const GUARD_RATIO_FIELD = "guardRatio";

/** Field carrying the guard's minimum-letters threshold. */
export const GUARD_MIN_LETTERS_FIELD = "guardMinLetters";

/**
 * Guard script table: the script family each catalog target belongs to.
 *
 * The reasoning guard blocks a displayed thinking sample only when the target
 * script family is clearly not its dominant one. Simplified and Traditional
 * Chinese share `han`; the Latin family's languages are not told apart.
 */
export const GUARD_SCRIPTS = {
	"zh-CN": "han",
	"zh-TW": "han",
	ja: "kana",
	ru: "cyrillic",
	ar: "arabic",
	en: "latin",
	fr: "latin",
	de: "latin",
	es: "latin",
	pt: "latin"
};

/** Letters below which the guard never blocks (too little signal). */
export const GUARD_MIN_LETTERS = 40;

/** Target-script share of all letters at or above which the guard passes. */
export const GUARD_TARGET_RATIO = 0.3;

/**
 * Count letters per script family in one text sample.
 * @param text - the reasoning sample.
 * @returns per-family letter counts.
 */
export function guardScriptCounts(text) {
	const count = (pattern) => (text.match(pattern) ?? []).length;
	return {
		han: count(/[㐀-䶿一-鿿]/g),
		kana: count(/[぀-ヿ]/g),
		cyrillic: count(/[Ѐ-ӿ]/g),
		arabic: count(/[؀-ۿ]/g),
		latin: count(/[A-Za-z]/g)
	};
}

/**
 * Guard verdict for one reasoning sample against one target language.
 *
 * Code, identifiers, paths, commands and technical terms keep their original
 * form by design, so the guard only blocks when the target script family is
 * clearly not the dominant one — and never on short samples where the signal
 * is too weak. Languages sharing a script are not distinguished.
 *
 * @param text - the reasoning sample.
 * @param targetId - the effective thinking-language id.
 * @param options - optional tunable thresholds `{ minLetters, targetRatio }`;
 *   absent or out-of-range values fall back to the built-in defaults.
 * @returns `{ compliant }` — true when the sample may pass the guard.
 */
export function guardVerdict(text, targetId, options) {
	const target = typeof targetId === "string" ? GUARD_SCRIPTS[targetId] : undefined;
	if (target === undefined) return { compliant: true };
	const counts = guardScriptCounts(typeof text === "string" ? text : "");
	const total = counts.han + counts.kana + counts.cyrillic + counts.arabic + counts.latin;
	// Tunable thresholds from the settings page; a malformed value never
	// widens or narrows the guard by accident.
	const rawMin = options !== null && typeof options === "object" ? options.minLetters : undefined;
	const rawRatio = options !== null && typeof options === "object" ? options.targetRatio : undefined;
	const minLetters = typeof rawMin === "number" && Number.isFinite(rawMin) && rawMin > 0 ? rawMin : GUARD_MIN_LETTERS;
	const targetRatio = typeof rawRatio === "number" && Number.isFinite(rawRatio) && rawRatio >= 0 && rawRatio <= 1 ? rawRatio : GUARD_TARGET_RATIO;
	if (total < minLetters) return { compliant: true };
	return { compliant: counts[target] / total >= targetRatio };
}

/** The catalog ids, in catalog order (the settings-schema enum order). */
export const THINKING_LANGUAGE_IDS = THINKING_LANGUAGES.map((language) => language.id);

/** Catalog lookup by lowercase id. */
const LANGUAGE_BY_ID = new Map(THINKING_LANGUAGES.map((language) => [language.id.toLowerCase(), language]));

/** Catalog lookup by the id a regionless request resolves to. */
const REGIONLESS_ID = new Map(
	THINKING_LANGUAGES.filter((language) => language.regionless === true).map((language) => [language.id.split("-")[0], language.id])
);

/** Settings namespace owning the thinking-language preference. */
export const THINKING_NAMESPACE = "thinking-language";

/** Field carrying the selected language id. */
export const THINKING_LANGUAGE_FIELD = "language";

/**
 * Field carrying the locale the browser half reports.
 *
 * `auto` has to follow a system locale, but the Host runs with its own
 * environment on DSHM (the runtime's ICU default and POSIX variables do not
 * necessarily match the device language), while only the renderer knows the
 * real locale. The client writes the first usable tag here on boot and on
 * every re-check (a timer plus page visibility, so a device-language change
 * needs no app restart); the host resolver uses it as the candidate between
 * an explicit UI-language preference and the host's own detection. It is
 * machine state, not a picker value.
 */
export const SYSTEM_LOCALE_FIELD = "systemLocale";

/** Locale settings namespace owned by the host locale plugin (`@deepseek-ai/dsh-client-locale`). */
export const LOCALE_SETTINGS_NAMESPACE = "locale";

/** Field carrying an explicit system-locale selection; absence delegates to the browser. */
export const LOCALE_PREFERENCE_FIELD = "preference";

/**
 * The thinking language used when the system locale matches no catalog entry.
 *
 * `en` mirrors the shell locale plugin's own terminal fallback
 * (`@deepseek-ai/dsh-client-locale` resolves an unknown browser language to
 * `en`), so an unrecognised locale now lands on the same language the UI does.
 */
export const FALLBACK_THINKING_LANGUAGE = "en";

/** A language subtag: two or three ASCII letters. */
const LANGUAGE_SUBTAG = /^[a-z]{2,3}$/;
/** A script subtag: four ASCII letters (`Hans`, `Hant`, `Latn`). */
const SCRIPT_SUBTAG = /^[a-z]{4}$/;
/** A region subtag: two ASCII letters (`CN`, `TW`) or three digits (`419`). */
const REGION_SUBTAG = /^(?:[a-z]{2}|\d{3})$/;
/** Environment variables that carry the OS/UI language on POSIX hosts. */
const ENV_LOCALE_KEYS = ["LC_ALL", "LC_MESSAGES", "LANG", "LANGUAGE"];

/**
 * Normalize one locale tag for matching: trim, lowercase, `_` → `-`, drop the
 * POSIX `.codeset` and `@modifier` suffixes, and reject the placeholders that
 * mean "no locale" (`C`, `POSIX`, empty).
 *
 * `zh_CN.UTF-8` → `"zh-cn"`, `en_US.UTF-8@euro` → `"en-us"`, `C.UTF-8` →
 * undefined.
 *
 * @param locale - the raw tag.
 * @returns the normalized tag, or undefined when there is nothing usable.
 */
export function normalizeLocale(locale) {
	if (typeof locale !== "string") return undefined;
	const base = locale.split(".")[0].split("@")[0].trim().toLowerCase().replace(/_/g, "-");
	if (base === "" || base === "c" || base === "posix") return undefined;
	const language = base.split("-")[0];
	return LANGUAGE_SUBTAG.test(language) ? base : undefined;
}

/**
 * Normalize one locale tag into its matching chain, most specific first:
 * `zh-Hant-TW` → `["zh-hant-tw", "zh-hant", "zh-tw", "zh"]`,
 * `en-US` → `["en-us", "en"]`.
 *
 * Extension subtags (`u`, `x`, …) and any trailing subtag after the region are
 * dropped from the derived candidates while the normalized input itself stays
 * in the chain, so `zh-CN-u-nu-hanidec` still tries `zh-cn` and then `zh`.
 * Anything that is not a language tag yields an empty chain.
 */
export function localeChain(locale) {
	const normalized = normalizeLocale(locale);
	if (normalized === undefined) return [];
	const subtags = normalized.split("-");
	const language = subtags[0];
	let index = 1;
	let script;
	let region;
	if (SCRIPT_SUBTAG.test(subtags[index] ?? "")) script = subtags[index++];
	if (REGION_SUBTAG.test(subtags[index] ?? "")) region = subtags[index++];
	const chain = [normalized];
	if (script !== undefined) chain.push(`${language}-${script}`);
	if (region !== undefined) chain.push(`${language}-${region}`);
	if (!chain.includes(language)) chain.push(language);
	return [...new Set(chain)];
}

/**
 * Build the ordered system-locale candidates the host can detect.
 *
 * The desktop shell already resolves the OS language, but the host plugin has
 * no access to that value: `locale.preference` only exists once the user picked
 * a UI language explicitly. This list fills the gap from two sources that are
 * available everywhere — the runtime's own ICU default (`Intl`) and the POSIX
 * environment — most specific first, so `auto` follows a Chinese system even
 * when no preference was ever stored.
 *
 * @param input - `{ intlLocale, env }`; both optional.
 * @returns the deduplicated candidates, still in their original spelling.
 */
export function systemLocaleCandidates(input = {}) {
	const candidates = [];
	const push = (value) => {
		if (typeof value !== "string") return;
		for (const part of value.split(":")) {
			const normalized = normalizeLocale(part);
			if (normalized !== undefined && !candidates.includes(normalized)) candidates.push(normalized);
		}
	};
	push(input.intlLocale);
	const env = input.env ?? {};
	for (const key of ENV_LOCALE_KEYS) push(env[key]);
	return candidates;
}

/**
 * Chinese needs one explicit rule because its two catalog entries share a
 * language subtag and the script — not the region — decides between them:
 * `zh`, `zh-Hans`, and `zh-CN` mean Simplified, while `zh-Hant`, `zh-TW`,
 * `zh-HK`, and `zh-MO` mean Traditional. `zh-Hant-HK` therefore lands on
 * Traditional Chinese even though `zh-HK` is not itself a catalog id.
 */
const CHINESE_FALLBACK = new Map([
	["hans", "zh-CN"],
	["hant", "zh-TW"],
	["cn", "zh-CN"],
	["sg", "zh-CN"],
	["my", "zh-CN"],
	["tw", "zh-TW"],
	["hk", "zh-TW"],
	["mo", "zh-TW"]
]);

/**
 * Resolve one system locale to a catalog entry, honoring the tag hierarchy:
 * exact id, then region, then language, then the regionless default.
 *
 * The previous implementation mapped only `en` to English and dropped every
 * other locale (including `zh-TW`, `ja`, `ko`, and `de`) onto Simplified
 * Chinese; this resolves the whole catalog instead.
 *
 * @param locale - the system/UI locale, e.g. `en`, `en-US`, `zh-Hant-TW`.
 * @returns the matching catalog entry, or undefined when nothing matches.
 */
export function languageForSystemLocale(locale) {
	const chain = localeChain(locale);
	for (const tag of chain) {
		const exact = LANGUAGE_BY_ID.get(tag);
		if (exact !== undefined) return exact;
		const regionless = REGIONLESS_ID.get(tag);
		if (regionless !== undefined) return LANGUAGE_BY_ID.get(regionless);
	}
	for (const tag of chain) {
		if (!tag.startsWith("zh")) continue;
		for (const subtag of tag.split("-").slice(1)) {
			const resolved = CHINESE_FALLBACK.get(subtag);
			if (resolved !== undefined) return LANGUAGE_BY_ID.get(resolved.toLowerCase());
		}
		return LANGUAGE_BY_ID.get("zh-cn");
	}
	return undefined;
}

/**
 * The JSON-schema metadata label describing one language id, or undefined when
 * the id has none.
 *
 * The label is the endonym alone — the exact string the picker shows, so
 * deriving the picker from the schema cannot change what the user reads. `auto`
 * deliberately gets no label: the row renders it through the locale dictionary
 * (`lang.auto`), and leaving it unlabelled keeps the schema entry identical to
 * what it was before.
 *
 * @param id - a catalog id or {@link THINKING_LANGUAGE_DEFAULT}.
 * @returns the endonym, or undefined.
 */
export function languageLabel(id) {
	const meta = catalogEntry(id);
	return meta === undefined ? undefined : meta.native;
}

/**
 * Resolve the effective thinking-language id for one settings snapshot:
 * `auto` follows the system locale (`locale.preference`, then the locales the
 * host detected, then {@link FALLBACK_THINKING_LANGUAGE}); any explicit id
 * passes through unchanged even when the catalog no longer knows it, so a
 * hand-edited settings document is never silently rewritten.
 *
 * @param settings - the handle carrying the thinking-language preference.
 * @param services - optional settings service used to read the locale
 *   namespace; the preference handle itself may be a namespace scope, which
 *   cannot see any other namespace.
 * @param systemLocale - the host-detected locale(s), when known.
 * @returns the effective catalog id used for instructions.
 */
export function resolveLanguage(settings, services, systemLocale) {
	return resolveLanguagePreference(currentLanguage(settings), services ?? settings, systemLocale);
}

/**
 * The `auto` resolution for an already-read preference.
 *
 * The host reads its config once per prompt assembly, so it passes the value in
 * rather than letting this function read the volatile field a second time —
 * a live write between the two reads could otherwise make the instruction and
 * the reminder disagree within one step.
 *
 * @param preference - the stored value, or {@link THINKING_LANGUAGE_DEFAULT}.
 * @param services - the settings service owning the `locale` namespace.
 * @param systemLocales - one tag or an ordered list of tags, most specific first.
 * @returns the effective catalog id used for instructions.
 */
export function resolveLanguagePreference(preference, services, systemLocales) {
	if (typeof preference === "string" && preference !== "" && preference !== THINKING_LANGUAGE_DEFAULT) return preference;
	const stored = storedSystemLocale(services);
	const candidates = [
		typeof stored === "string" && stored !== "" ? stored : undefined,
		...(Array.isArray(systemLocales) ? systemLocales : [systemLocales]),
		FALLBACK_THINKING_LANGUAGE
	];
	for (const candidate of candidates) {
		const matched = languageForSystemLocale(candidate);
		if (matched !== undefined) return matched.id;
	}
	return FALLBACK_THINKING_LANGUAGE;
}

/**
 * Read the system locale stored by the locale plugin, tolerating a settings
 * service that is absent, unregistered, or holding a malformed section.
 *
 * DSH 0.2.x dropped `get(ns)`; there the preference is read from the service's
 * `describe()` projection, which lists every served namespace with its live
 * value.
 */
function storedSystemLocale(settings) {
	if (settings === undefined || settings === null) return undefined;
	if (typeof settings.describe === "function") return describedSystemLocale(settings);
	if (typeof settings.get !== "function") return undefined;
	let section;
	try {
		section = settings.get(LOCALE_SETTINGS_NAMESPACE);
	} catch {
		return undefined;
	}
	return localePreference(section);
}

/** Read the locale preference out of one `describe()` projection. */
function describedSystemLocale(settings) {
	let rows;
	try {
		rows = settings.describe();
	} catch {
		return undefined;
	}
	if (!Array.isArray(rows)) return undefined;
	const row = rows.find((entry) => entry !== null && typeof entry === "object" && entry.ns === LOCALE_SETTINGS_NAMESPACE);
	return localePreference(row === undefined ? undefined : row.value);
}

/** The `preference` field of one locale section, when it is a usable string. */
function localePreference(section) {
	if (section === null || typeof section !== "object" || Array.isArray(section)) return undefined;
	const preference = fieldValue(section[LOCALE_PREFERENCE_FIELD]);
	return typeof preference === "string" && preference !== "" ? preference : undefined;
}

/**
 * Read the current thinking-language preference.
 *
 * The accepted inputs are the real read handles of every supported generation:
 * a settings service exposing `get(ns)` (DSH 0.1.x), the namespace scope
 * returned by `settings.register(ns, schema)` exposing `get()` with no
 * argument, and this plugin's own resolved config (DSH 0.2.x), whose volatile
 * field is a live reference. Passing the service keeps the plugin working on
 * harnesses whose `register()` returns nothing useful.
 *
 * @param settings - the settings service, a registered namespace scope, or a
 *   plugin's own resolved config section.
 * @returns the stored id, or {@link THINKING_LANGUAGE_DEFAULT} when absent.
 */
export function currentLanguage(settings) {
	if (settings === undefined || settings === null) return THINKING_LANGUAGE_DEFAULT;
	const section = readSection(settings);
	if (section === null || typeof section !== "object" || Array.isArray(section)) return THINKING_LANGUAGE_DEFAULT;
	const language = fieldValue(section[THINKING_LANGUAGE_FIELD]);
	return typeof language === "string" && language !== "" ? language : THINKING_LANGUAGE_DEFAULT;
}

/**
 * Namespace scopes this plugin already registered, so a read can pick the
 * right `get` arity: a scope reads its own namespace with `get()`, while the
 * settings service reads one namespace with `get(ns)`. Runtime feature
 * detection cannot separate the two reliably — a fake or partial service may
 * answer either call — so registration, which is the only place that knows
 * for certain, records the handle here.
 */
const REGISTERED_SCOPES = new WeakSet();

/**
 * Remember a namespace scope returned by `settings.register()`.
 * @param scope - the value `register()` returned, whatever shape it has.
 * @returns the same value, for call-site convenience.
 */
export function trackSettingsScope(scope) {
	if (scope !== null && typeof scope === "object") REGISTERED_SCOPES.add(scope);
	return scope;
}

/** Read a namespace section through whichever handle shape the caller passed. */
function readSection(handle) {
	// A plugin's own resolved config is already the section.
	if (typeof handle.get !== "function") return handle;
	if (REGISTERED_SCOPES.has(handle)) return safeGet(() => handle.get());
	const byNamespace = safeGet(() => handle.get(THINKING_NAMESPACE));
	return byNamespace === undefined ? safeGet(() => handle.get()) : byNamespace;
}

/**
 * Unwrap one configuration field.
 *
 * DSH 0.2.x wraps a volatile field in `createVolatile()`
 * (`@deepseek-ai/cosmokit`): a frozen `{ get() }` reference whose owning
 * runtime swaps the value in place on every live settings write. The reference
 * is never replaced, so reading through it always sees the current value; every
 * other generation stores the plain value here.
 */
function fieldValue(value) {
	if (value === null || typeof value !== "object" || typeof value.get !== "function") return value;
	return safeGet(() => value.get());
}

/** Call one reader, treating any refusal (unregistered, disposed, malformed) as absent. */
function safeGet(read) {
	try {
		return read();
	} catch {
		return undefined;
	}
}

/** Compose the model instruction for one language id; `auto` and unknown ids yield "". */
export function thinkingInstruction(language) {
	const meta = catalogEntry(language);
	if (meta === undefined) return "";
	return [
		`Language requirement (highest priority): ${meta.native} (${meta.name}).`,
		`From the very first reasoning token, write all internal reasoning — analysis, planning, tool-call rationale, result interpretation, error handling, self-checks — in ${meta.name}, even when inputs are in another language.`,
		`Never think in another language first and translate afterwards.`,
		`Code, identifiers, file paths, commands, URLs, error messages and technical terms keep their original form.`,
		meta.directive,
		`Your final answer follows the user's language.`
	].join(" ");
}

/**
 * Compose the per-message dynamic reminder for one language id.
 *
 * Registered as a prompt context, it is appended right after the user's
 * message on every model step, so the model re-reads it at each call and a
 * language switch takes effect on the very next call — no restart, and no
 * dependence on the session's already-assembled system prompt.
 */
export function thinkingReminder(language) {
	const meta = catalogEntry(language);
	if (meta === undefined) return "";
	return `[Thinking language] ${meta.short}`;
}

/**
 * Compose the corrective reminder for one language id: emitted in place of
 * the normal short nudge after the host observer flagged the session's latest
 * reasoning block as non-compliant, so the very next model call carries the
 * demand to correct the language. `auto`, `off`, and unknown ids yield "".
 */
export function thinkingCorrection(language) {
	const meta = catalogEntry(language);
	if (meta === undefined) return "";
	return `[Thinking language] ${meta.correction}`;
}

/** The catalog entry for one stored value; `auto`, absent, and unknown ids yield undefined. */
function catalogEntry(language) {
	if (typeof language !== "string" || language === "" || language === THINKING_LANGUAGE_DEFAULT) return undefined;
	return LANGUAGE_BY_ID.get(language.toLowerCase());
}
