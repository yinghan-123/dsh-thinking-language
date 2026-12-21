window.__ModuleLoader__.load({
	id: "dsh-thinking-language",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		//#region dsh-thinking-language/platform.js
		/**
		 * Platform-module resolution.
		 *
		 * A client bundle's `require` walks a fixed table (platform seed words,
		 * already-materialized modules, registered package factories) and THROWS
		 * on anything else, so a specifier that a different harness generation
		 * does not seed takes the whole bundle — and with it the settings page —
		 * down at materialization. Every optional platform module is therefore
		 * resolved through {@link optionalRequire}, which reports absence instead
		 * of throwing, and React itself is left to the platform's own element
		 * factory (see `element` below) rather than required here.
		 *
		 * The selector is the shell's own dropdown: the built-in Language row
		 * (`dsh-client-locale`) opens `primitives.Menu` with the same pill as
		 * its anchor, so this page does exactly the same and inherits the
		 * popup placement, the selected state and the light/dark palette.
		 */
		/**
		 * Require one of several candidate specifiers, newest first.
		 * @param specifiers - candidate module specifiers.
		 * @returns the first module that resolves, or undefined.
		 */
		function optionalRequire(...specifiers) {
			for (const specifier of specifiers) {
				try {
					const resolved = require(specifier);
					if (resolved !== undefined && resolved !== null) return resolved;
				} catch {}
			}
			return undefined;
		}
		//#endregion
		//#region dsh-thinking-language/element.js
		/**
		 * Element construction.
		 *
		 * A JSX-compiled bundle requires `react/jsx-runtime`; this one uses
		 * `React.createElement` when the platform exposes React and falls back to
		 * a plain element description otherwise. That keeps the bundle loadable on
		 * a harness whose React is not a require-able seed word (the page is a
		 * single control anyway, and the slot renderer accepts whatever React it
		 * already has), and it removes the `react` peer requirement entirely.
		 */
		const platformReact = optionalRequire("react");
		/**
		 * The shell's dropdown primitives.
		 *
		 * `Menu` is the same component the built-in Language row opens, and
		 * `IconChevronDownOutlineRegular` the same icon its pill shows, so the
		 * popup, its placement, its selected state and its light/dark colours
		 * all come from the shell instead of being re-implemented here.
		 */
		const primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		/** Build one element, preferring the platform React and never throwing. */
		function element(type, props, ...children) {
			if (platformReact !== undefined && typeof platformReact.createElement === "function") return platformReact.createElement(type, props, ...children);
			return { type, props: { ...(props ?? {}), children: children.length > 1 ? children : children[0] } };
		}
		/**
		 * Read local state through the platform React.
		 *
		 * Kept outside the component so the hook is always called in the same
		 * order; a harness without React state still renders one static picker
		 * instead of failing the page.
		 */
		const useState = typeof platformReact?.useState === "function" ? platformReact.useState : (initial) => [initial, () => {}];
		//#endregion
		//#region dsh-thinking-language/page.css.mjs
		// The dedicated "Thinking language" settings page: one row, the same shape
		// as the built-in Language / Permission rows — the title and its
		// explanation on the left, the selector pill on the right, one line. The
		// shell's content column already pads its children (`.options` in
		// ui-settings-general), so the page only adds the top rhythm.
		//
		// The pill and the chevron copy `dsh-client-locale`'s `LanguageRow`
		// module verbatim (renamed classes): same radius, height, spacing,
		// type ramp and hover colour. Every colour is a `--dsw-alias-*` token,
		// so the pill follows the light/dark theme without owning any value.
		const css = ".dshtl_page{max-width:760px;padding-top:20px;flex-direction:column;gap:18px;display:flex}.dshtl_row{align-items:center;gap:8px;display:flex}.dshtl_rowText{flex-direction:column;flex:1;gap:4px;min-width:0;padding-right:48px;display:flex}.dshtl_title{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:400;line-height:22px}.dshtl_desc{color:var(--dsw-alias-label-tertiary);font-size:12px;font-weight:400;line-height:18px}.dshtl_selector{border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-module-platform);height:36px;font:inherit;color:var(--dsw-alias-label-primary);cursor:pointer;border:none;align-items:center;gap:12px;padding:0 14px;font-size:14px;line-height:22px;display:inline-flex}.dshtl_selector:focus-visible{outline:2px solid var(--dsw-alias-border-l2);outline-offset:2px}.dshtl_chevron{flex:none}@media (hover:hover){.dshtl_selector:hover{background:var(--dsw-alias-interactive-bg-hover)}.dshtl_guard{border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-module-platform);padding:10px 14px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}.dshtl_guardText{color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:20px}.dshtl_guardStat{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.dshtl_thresholdControls{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}.dshtl_thresholdField{display:flex;flex-direction:column;gap:4px}.dshtl_thresholdLabel{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.dshtl_thresholdInput{border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-module-platform);height:36px;font:inherit;color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);padding:0 10px;font-size:14px;width:96px}";
		const tagId = "dsh-thinking-language/page.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-thinking-language";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		//#endregion
		//#region dsh-thinking-language/languages.js
		/**
		 * The browser copy of the language catalog.
		 *
		 * The authoritative copy lives in the host half (`lib/languages.js`) and
		 * reaches this bundle through the registered settings schema, which carries
		 * every enum value plus its endonym label (see `buildSettingsSchema` in
		 * `lib/index.js`). `readCatalog` derives the picker from that schema.
		 * This table is only the last-resort fallback for a harness whose settings
		 * transport `describe()` is missing, still loading, or shaped
		 * differently; `smoke-test.mjs` fails when the fallback and the host
		 * catalog drift apart.
		 */
		const FALLBACK_LANGUAGES = [
			{ id: "auto" },
			{ id: "zh-CN", label: "简体中文" },
			{ id: "zh-TW", label: "繁體中文" },
			{ id: "en", label: "English" },
			{ id: "ru", label: "Русский" },
			{ id: "fr", label: "Français" },
			{ id: "de", label: "Deutsch" },
			{ id: "es", label: "Español" },
			{ id: "ar", label: "العربية" },
			{ id: "pt", label: "Português" },
			{ id: "ja", label: "日本語" },
			{ id: "off" }
		];
		/** The "follow the system" value shared with the host schema. */
		const THINKING_LANGUAGE_DEFAULT = "auto";
		/** The "off" value shared with the host schema: no instruction is injected. */
		const THINKING_LANGUAGE_OFF = "off";
		//#region dsh-thinking-language/guard.js
		/**
		 * Browser copy of the guard detection table (host: `lib/languages.js`).
		 * `smoke-test.mjs` fails when the two copies drift apart.
		 */
		const GUARD_SCRIPTS = {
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
		const GUARD_MIN_LETTERS = 40;
		/** Target-script share of all letters at or above which the guard passes. */
		const GUARD_TARGET_RATIO = 0.3;
		/** Count letters per script family in one text sample. */
		function guardScriptCounts(text) {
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
		 * Kept behaviorally identical to the host copy (smoke-test compares
		 * verdicts across both halves, including custom thresholds).
		 */
		function guardVerdict(text, targetId, options) {
			const target = typeof targetId === "string" ? GUARD_SCRIPTS[targetId] : undefined;
			if (target === undefined) return { compliant: true };
			const counts = guardScriptCounts(typeof text === "string" ? text : "");
			const total = counts.han + counts.kana + counts.cyrillic + counts.arabic + counts.latin;
			const rawMin = options !== null && typeof options === "object" ? options.minLetters : undefined;
			const rawRatio = options !== null && typeof options === "object" ? options.targetRatio : undefined;
			const minLetters = typeof rawMin === "number" && Number.isFinite(rawMin) && rawMin > 0 ? rawMin : GUARD_MIN_LETTERS;
			const targetRatio = typeof rawRatio === "number" && Number.isFinite(rawRatio) && rawRatio >= 0 && rawRatio <= 1 ? rawRatio : GUARD_TARGET_RATIO;
			if (total < minLetters) return { compliant: true };
			return { compliant: counts[target] / total >= targetRatio };
		}
		/**
		 * Simplified host-style matching for one locale tag against the picker
		 * catalog: exact id, then the Chinese script/region rule, then the
		 * language subtag. Unknown tags yield undefined.
		 */
		function languageForGuardTag(tag) {
			const normalized = tag.trim().toLowerCase().replace(/_/g, "-").split(".")[0].split("@")[0];
			if (normalized === "" || normalized === "c" || normalized === "posix") return undefined;
			const catalogIds = FALLBACK_LANGUAGES.map((entry) => entry.id).filter((id) => id !== THINKING_LANGUAGE_DEFAULT && id !== THINKING_LANGUAGE_OFF);
			for (const id of catalogIds) if (id === normalized) return id;
			if (normalized.startsWith("zh")) return /hant|tw|hk|mo/.test(normalized) ? "zh-TW" : "zh-CN";
			const language = normalized.split("-")[0];
			for (const id of catalogIds) if (id.split("-")[0] === language) return id;
			return undefined;
		}
		/**
		 * Resolve the guard's target language. An explicit pick passes through;
		 * `auto` follows the UI locale, then the locale this page reported,
		 * then English — the host's own Intl/environment candidates sit behind
		 * the reported locale on DSHM and are not observable from the browser.
		 */
		function resolveGuardTarget(language, uiLocale, systemLocale) {
			if (typeof language === "string" && language !== "" && language !== THINKING_LANGUAGE_DEFAULT && language !== THINKING_LANGUAGE_OFF) return language;
			if (language !== THINKING_LANGUAGE_DEFAULT) return undefined;
			for (const candidate of [uiLocale, systemLocale]) {
				if (typeof candidate !== "string" || candidate.trim() === "") continue;
				const resolved = languageForGuardTag(candidate);
				if (resolved !== undefined) return resolved;
			}
			return "en";
		}
		/**
		 * The guard's live state source: a plain getSnapshot/subscribe observable
		 * fed by the settings-scope subscription, exposed to the body component as
		 * the `useGuardState` hook — the same standard-hook mechanism the shell's
		 * own renderers and the official reasoning-translation body use on slots.
		 * Shallow-compares so an unchanged sync never notifies (uSES contract:
		 * stable identity between changes).
		 */
		function createGuardState() {
			let current = { language: THINKING_LANGUAGE_DEFAULT, systemLocale: "", violations: 0, guardEnabled: true, guardRatio: GUARD_TARGET_RATIO, guardMinLetters: GUARD_MIN_LETTERS };
			const listeners = new Set();
			return {
				getSnapshot: () => current,
				subscribe: (fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
				set: (patch) => {
					const next = { ...current };
					let changed = false;
					for (const key of Object.keys(patch)) {
						if (patch[key] !== current[key]) { next[key] = patch[key]; changed = true; }
					}
					if (!changed) return;
					current = next;
					for (const fn of [...listeners]) fn();
				}
			};
		}
		/** One string field out of a settings snapshot section, defensively. */
		function stringFieldOf(section, field) {
			const value = section !== null && typeof section === "object" ? section[field] : undefined;
			return typeof value === "string" ? value : undefined;
		}
		/** One finite-number field out of a settings snapshot section, defensively. */
		function numberFieldOf(section, field) {
			const value = section !== null && typeof section === "object" ? section[field] : undefined;
			return typeof value === "number" && Number.isFinite(value) ? value : undefined;
		}
		/** One boolean field out of a settings snapshot section, defensively. */
		function booleanFieldOf(section, field) {
			const value = section !== null && typeof section === "object" ? section[field] : undefined;
			return typeof value === "boolean" ? value : undefined;
		}
		/**
		 * The reasoning guard body: blocks expanded reasoning the resolved
		 * target language does not match, with a reveal escape hatch. Compliant
		 * (or inactive) reasoning renders through the shell's own content
		 * factory, exactly as the default body does.
		 * @param props - display-ready reasoning, the guard store, the UI locale, and the locale face.
		 * @returns the content factory output or the guard notice.
		 */
		function ThinkingLanguageGuardBody(props) {
			const { text, running, renderFactorySlot, t } = props;
			// Fail-safe: a missing hook source means the guard stays inactive
			// (content renders) rather than crashing or guessing a target.
			const state = typeof props.useGuardState === "function" ? props.useGuardState((value) => value) : null;
			// The UI locale rides in as a plain injected observable (not a hook):
			// reading its snapshot at render time is enough — a locale change only
			// matters for the next disclosure expansion.
			const uiLocale = props.uiLocale !== null && typeof props.uiLocale === "object" && typeof props.uiLocale.getSnapshot === "function" ? props.uiLocale.getSnapshot()?.active : undefined;
			const translate = typeof t === "function" ? t : (key) => key;
			const [revealed, setRevealed] = useState(false);
			const target = state !== null && state.guardEnabled !== false && state.language !== THINKING_LANGUAGE_OFF ? resolveGuardTarget(state.language, uiLocale, state.systemLocale) : undefined;
			const verdict = state !== null && target !== undefined ? guardVerdict(text, target, { minLetters: state.guardMinLetters, targetRatio: state.guardRatio }) : { compliant: true };
			if (verdict.compliant || revealed) return renderFactorySlot("conversation.chat.reasoning.content", { text, running });
			const targetLabel = (FALLBACK_LANGUAGES.find((entry) => entry.id === target) ?? {}).label ?? target;
			return element(
				"div",
				{ className: "dshtl_guard", "data-guard-blocked": "" },
				element("div", { className: "dshtl_guardText" }, translate("guard.blocked")),
				element("div", { className: "dshtl_guardText" }, translate("guard.target") + targetLabel),
				element(
					"button",
					{ type: "button", className: "dshtl_selector", onClick: () => setRevealed(true) },
					translate("guard.showOriginal")
				)
			);
		}
		//#endregion
		/**
		 * Normalize a settings transport's describe face to the bare document
		 * {@link findNamespaceSchema} walks: dsh 0.2.x hands back its describe
		 * mirror (a store), earlier generations the document itself.
		 * @param described - the transport's describe face.
		 * @returns the document, or undefined when there is nothing to read.
		 */
		function describeView(described) {
			if (described === null || described === undefined) return undefined;
			if (typeof described.getSnapshot === "function") {
				const snapshot = described.getSnapshot();
				return snapshot !== null && typeof snapshot === "object" ? snapshot.view : undefined;
			}
			return described;
		}
		/**
		 * Find one namespace's serialized schema in whatever shape a settings
		 * transport's describe face returns (a bare array on some builds, a
		 * `{ namespaces }` object on others).
		 * @param described - the described document.
		 * @param ns - the namespace to find.
		 * @returns the serialized schema, or undefined.
		 */
		function findNamespaceSchema(described, ns) {
			const views = Array.isArray(described) ? described : described !== null && typeof described === "object" ? described.namespaces : undefined;
			if (!Array.isArray(views)) return undefined;
			for (const view of views) {
				if (view !== null && typeof view === "object" && view.ns === ns && view.schema !== null && typeof view.schema === "object") return view.schema;
			}
			return undefined;
		}
		/**
		 * Extract an enum field's values and labels from a schemastery JSON tree.
		 *
		 * The tree is a `refs` dictionary keyed by numeric uid; a union lists its
		 * member uids in `list`, and those members are `const` nodes whose `value`
		 * is the entry and whose `meta.description` is the label the host attached.
		 * Anything unexpected yields an empty result rather than throwing.
		 * @param schema - the serialized namespace schema.
		 * @param field - the object field name holding the enum.
		 * @returns the ordered `{ id, label }` entries.
		 */
		function readEnumField(schema, field) {
			const refs = schema.refs;
			if (refs === null || typeof refs !== "object") return [];
			const root = refs[String(schema.uid)];
			const fieldUid = root !== null && typeof root === "object" && root.dict !== null && typeof root.dict === "object" ? root.dict[field] : undefined;
			const union = refs[String(fieldUid)];
			if (union === null || typeof union !== "object" || !Array.isArray(union.list)) return [];
			const entries = [];
			for (const uid of union.list) {
				const member = refs[String(uid)];
				if (member === null || typeof member !== "object" || typeof member.value !== "string") continue;
				const meta = member.meta;
				const label = meta !== null && typeof meta === "object" && typeof meta.description === "string" ? meta.description : undefined;
				entries.push(label === undefined ? { id: member.value } : { id: member.value, label });
			}
			return entries;
		}
		/**
		 * Build the picker catalog: the host schema when it is readable, the
		 * built-in fallback otherwise. `auto` is always present and always first.
		 * @param described - the describe() result, or undefined when unavailable.
		 * @param ns - the settings namespace to read.
		 * @returns the ordered picker entries.
		 */
		function readCatalog(described, ns) {
			const schema = described === undefined ? undefined : findNamespaceSchema(described, ns);
			const entries = schema === undefined ? [] : readEnumField(schema, "language");
			const values = entries.length > 0 ? entries : FALLBACK_LANGUAGES;
			const seen = new Set();
			const options = [{ id: THINKING_LANGUAGE_DEFAULT }];
			seen.add(THINKING_LANGUAGE_DEFAULT);
			for (const entry of values) {
				if (seen.has(entry.id)) continue;
				seen.add(entry.id);
				options.push(entry);
			}
			return options;
		}
		//#endregion
		//#region dsh-thinking-language/locales.js
		/** `settings.thinking-language` dictionaries (the settings page's copy). */
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = {
			"title": "思考语言",
			"hint": "选择模型思考过程使用的语言，新会话生效。",
			"lang.auto": "跟随系统",
			"lang.off": "关闭",
			"guard.blocked": "这段思考未使用目标语言，已被思考语言守卫阻止显示。",
			"guard.target": "目标语言：",
			"guard.showOriginal": "仍要查看原文",
			"guard.violations": "累计检测到 {count} 步思考未用目标语言",
			"guard.title": "语言守卫",
			"guard.hint": "展开思考时阻止并计数未用目标语言的思考，并在下一步提醒模型必须使用目标语言。关闭后不再拦截、计数与纠正，提示词注入不受影响。",
			"guard.stateOn": "已开启",
			"guard.stateOff": "已关闭",
			"guard.thresholds": "守卫阈值",
			"guard.thresholdsHint": "目标语系占比达到「占比」即放行；少于「最少字母」的短思考不拦截。代码技术内容多的思考建议调低占比。",
			"guard.ratioLabel": "目标语系占比",
			"guard.minLabel": "最少字母",
			"guard.reset": "恢复默认"
		};
		/** English dictionary. */
		const en = {
			"title": "Thinking language",
			"hint": "Language used for the model's reasoning/thinking process. Applies to new sessions.",
			"lang.auto": "Follow the system (auto)",
			"lang.off": "Off",
			"guard.blocked": "This reasoning did not use the target language and was blocked by the thinking-language guard.",
			"guard.target": "Target: ",
			"guard.showOriginal": "Show original anyway",
			"guard.violations": "{count} reasoning steps so far did not use the target language",
			"guard.title": "Reasoning guard",
			"guard.hint": "Blocks and counts expanded thinking that does not use the target language and nudges the model to correct it on the next step. Turning it off stops blocking, counting and correcting; the prompt injection is unaffected.",
			"guard.stateOn": "On",
			"guard.stateOff": "Off",
			"guard.thresholds": "Guard thresholds",
			"guard.thresholdsHint": "A sample passes when its target-script share reaches the ratio; short samples below the letter minimum are never blocked. For code-heavy thinking, lower the ratio.",
			"guard.ratioLabel": "Target-script ratio",
			"guard.minLabel": "Min. letters",
			"guard.reset": "Reset defaults"
		};
		/** Russian dictionary. */
		const ru = {
			"title": "Язык размышлений",
			"hint": "Язык для процесса рассуждений модели. Применяется к новым сессиям.",
			"lang.auto": "Следовать за системой (авто)",
			"lang.off": "Отключено",
			"guard.blocked": "Это размышление не использовало целевой язык и было заблокировано плагином языка размышлений.",
			"guard.target": "Целевой язык: ",
			"guard.showOriginal": "Всё равно показать оригинал",
			"guard.violations": "Накоплено: {count} шагов размышлений не на целевом языке",
			"guard.title": "Фильтр языка размышлений",
			"guard.hint": "Блокирует и учитывает развёрнутые размышления не на целевом языке и просит модель исправить язык на следующем шаге. При отключении блокировка, учёт и исправление прекращаются; внедрение в промпт не затрагивается.",
			"guard.stateOn": "Включено",
			"guard.stateOff": "Выключено",
			"guard.thresholds": "Пороги фильтра",
			"guard.thresholdsHint": "Образец проходит, когда доля целевого письма достигает порога; короткие образцы ниже минимума символов не блокируются. Для текста с кодом понизьте порог доли.",
			"guard.ratioLabel": "Доля целевого письма",
			"guard.minLabel": "Мин. символов",
			"guard.reset": "Сбросить"
		};
		/** French dictionary. */
		const fr = {
			"title": "Langue de réflexion",
			"hint": "Langue utilisée pour le raisonnement du modèle. S'applique aux nouvelles sessions.",
			"lang.auto": "Suivre le système (auto)",
			"lang.off": "Désactivé",
			"guard.blocked": "Ce raisonnement n'utilisait pas la langue cible et a été bloqué par le garde de langue de réflexion.",
			"guard.target": "Langue cible : ",
			"guard.showOriginal": "Afficher quand même l'original",
			"guard.violations": "{count} étapes de raisonnement n'ont pas utilisé la langue cible",
			"guard.title": "Garde de langue de réflexion",
			"guard.hint": "Bloque et compte les raisonnements dépliés n'utilisant pas la langue cible et invite le modèle à corriger la langue à l'étape suivante. La désactivation arrête blocage, comptage et correction ; l'injection d'instructions reste inchangée.",
			"guard.stateOn": "Activé",
			"guard.stateOff": "Désactivé",
			"guard.thresholds": "Seuils du garde",
			"guard.thresholdsHint": "Un extrait passe lorsque la part de l'écriture cible atteint le seuil ; les extraits courts sous le minimum de lettres ne sont jamais bloqués. Pour un contenu riche en code, abaissez le seuil de part.",
			"guard.ratioLabel": "Part de l'écriture cible",
			"guard.minLabel": "Lettres min.",
			"guard.reset": "Réinitialiser"
		};
		/** German dictionary. */
		const de = {
			"title": "Denksprache",
			"hint": "Sprache für den Denkprozess des Modells. Gilt für neue Sitzungen.",
			"lang.auto": "Dem System folgen (auto)",
			"lang.off": "Aus",
			"guard.blocked": "Dieser Denkschritt nutzte nicht die Zielesprache und wurde vom Guard für Denksprache blockiert.",
			"guard.target": "Zielsprache: ",
			"guard.showOriginal": "Original trotzdem anzeigen",
			"guard.violations": "{count} Denkschritte nutzten bisher nicht die Zielesprache",
			"guard.title": "Guard für Denksprache",
			"guard.hint": "Blockiert und zählt ausgeklappte Denkschritte, die die Zielesprache nicht nutzen, und bittet das Modell, die Sprache im nächsten Schritt zu korrigieren. Beim Ausschalten entfallen Blockierung, Zählung und Korrektur; die Prompt-Injection bleibt unberührt.",
			"guard.stateOn": "Ein",
			"guard.stateOff": "Aus",
			"guard.thresholds": "Schwellenwerte",
			"guard.thresholdsHint": "Ein Beispiel besteht, wenn der Anteil der Zielschrift den Schwellenwert erreicht; kurze Beispiele unter der Mindestanzahl werden nie blockiert. Für codeintensiven Inhalt den Anteilswert senken.",
			"guard.ratioLabel": "Anteil der Zielschrift",
			"guard.minLabel": "Min. Buchstaben",
			"guard.reset": "Zurücksetzen"
		};
		/** Spanish dictionary. */
		const es = {
			"title": "Idioma de razonamiento",
			"hint": "Idioma para el proceso de razonamiento del modelo. Se aplica a sesiones nuevas.",
			"lang.auto": "Seguir al sistema (auto)",
			"lang.off": "Desactivado",
			"guard.blocked": "Este razonamiento no usó el idioma objetivo y fue bloqueado por el guardián de idioma de razonamiento.",
			"guard.target": "Idioma objetivo: ",
			"guard.showOriginal": "Mostrar el original de todos modos",
			"guard.violations": "{count} pasos de razonamiento no usaron el idioma objetivo",
			"guard.title": "Guardián de idioma de razonamiento",
			"guard.hint": "Bloquea y cuenta los razonamientos desplegados que no usan el idioma objetivo y pide al modelo corregirlo en el siguiente paso. Desactivarlo detiene el bloqueo, el conteo y la corrección; la inyección de instrucciones no se ve afectada.",
			"guard.stateOn": "Activado",
			"guard.stateOff": "Desactivado",
			"guard.thresholds": "Umbrales del guardián",
			"guard.thresholdsHint": "Una muestra pasa cuando su proporción de escritura objetivo alcanza el umbral; las muestras cortas bajo el mínimo de letras nunca se bloquean. Para contenido con mucho código, reduzca la proporción.",
			"guard.ratioLabel": "Proporción de escritura objetivo",
			"guard.minLabel": "Mín. letras",
			"guard.reset": "Restaurar"
		};
		/** Japanese dictionary. */
		const ja = {
			"title": "思考言語",
			"hint": "モデルの思考プロセスで使う言語。新しいセッションに適用されます。",
			"lang.auto": "システムに従う（自動）",
			"lang.off": "オフ",
			"guard.blocked": "この思考は目標言語を使っていないため、思考言語ガードで表示をブロックしました。",
			"guard.target": "目標言語：",
			"guard.showOriginal": "元の文章を表示",
			"guard.violations": "目標言語以外の思考ステップが累計 {count} 件",
			"guard.title": "思考言語ガード",
			"guard.hint": "展開された思考のうち目標言語を使っていないものをブロックしてカウントし、次のステップでモデルに言語の訂正を促します。オフにするとブロック・カウント・訂正を停止し、プロンプト注入は影響を受けません。",
			"guard.stateOn": "オン",
			"guard.stateOff": "オフ",
			"guard.thresholds": "ガード閾値",
			"guard.thresholdsHint": "目標文字の比率が閾値に達すれば通過；最小文字数未満の短い思考はブロックされません。コードが多い内容では比率を下げてください。",
			"guard.ratioLabel": "目標文字比率",
			"guard.minLabel": "最小文字数",
			"guard.reset": "既定に戻す"
		};
		/** Arabic dictionary. */
		const ar = {
			"title": "لغة التفكير",
			"hint": "اللغة المستخدمة في عملية تفكير النموذج. تُطبَّق على الجلسات الجديدة.",
			"lang.auto": "اتّباع النظام (تلقائي)",
			"lang.off": "معطّل",
			"guard.blocked": "لم يستخدم هذا التفكير اللغة المستهدفة وتم حظر عرضه بواسطة حارس لغة التفكير.",
			"guard.target": "اللغة المستهدفة: ",
			"guard.showOriginal": "عرض الأصل على أي حال",
			"guard.violations": "{count} من خطوات التفكير لم تستخدم اللغة المستهدفة",
			"guard.title": "حارس لغة التفكير",
			"guard.hint": "يحجب ويعرض خطوات التفكير الموسّعة التي لا تستخدم اللغة المستهدفة، ويطلب من النموذج تصحيح اللغة في الخطوة التالية. إيقافه يوقف الحجب والعد والتصحيح؛ حقن التعليمات لا يتأثر.",
			"guard.stateOn": "مفعّل",
			"guard.stateOff": "غير مفعّل",
			"guard.thresholds": "عتبات الحارس",
			"guard.thresholdsHint": "تنجو العينة عندما تبلغ حصة خط اللغة المستهدفة العتبة؛ العينات القصيرة تحت الحد الأدنى من الأحرف لا تُحجب أبدًا. لمحتوى غني بالشفرة، اخفض حصة العتبة.",
			"guard.ratioLabel": "حصة خط المستهدف",
			"guard.minLabel": "أدنى أحرف",
			"guard.reset": "استعادة الافتراضي"
		};
		/** Portuguese dictionary. */
		const pt = {
			"title": "Idioma do raciocínio",
			"hint": "Idioma usado no processo de raciocínio do modelo. Aplica-se a novas sessões.",
			"lang.auto": "Seguir o sistema (automático)",
			"lang.off": "Desativado",
			"guard.blocked": "Este raciocínio não usou o idioma alvo e foi bloqueado pelo guardião de idioma de raciocínio.",
			"guard.target": "Idioma alvo: ",
			"guard.showOriginal": "Mostrar o original mesmo assim",
			"guard.violations": "{count} passos de raciocínio não usaram o idioma alvo",
			"guard.title": "Guardião de idioma de raciocínio",
			"guard.hint": "Bloqueia e conta os raciocínios expandidos que não usam o idioma alvo e pede ao modelo corrigi-lo no passo seguinte. Desativá-lo interrompe o bloqueio, a contagem e a correção; a injeção de instruções não é afetada.",
			"guard.stateOn": "Ativado",
			"guard.stateOff": "Desativado",
			"guard.thresholds": "Limiares do guardião",
			"guard.thresholdsHint": "Uma amostra passa quando a proporção da escrita alvo atinge o limiar; amostras curtas abaixo do mínimo de letras nunca são bloqueadas. Para conteúdo com muito código, reduza a proporção.",
			"guard.ratioLabel": "Proporção da escrita alvo",
			"guard.minLabel": "Mín. letras",
			"guard.reset": "Redefinir"
		};
		//#endregion
		//#region dsh-thinking-language/settings-store.js
		/**
		 * Picker page store: a mirror of the settings scope snapshot. The
		 * apply-world scope listener is the only writer; the page reads it through
		 * props.useStore.
		 */
		/**
		 * Minimal `defineStore` shim, inlined so the bundle does not depend on a
		 * version-specific platform seed word:
		 * - DSH 0.2.9+ exposes `@deepseek-ai/dsh-client-store`
		 * - DSH 0.2.7 exposes `@deepseek-ai/dsh-client-runtime/client`
		 * - DSH <= 0.2.6 exposes neither as a require-able platform module
		 *
		 * Resolving the platform store would trade that portability for very
		 * little: the shim below is the whole contract the slot system needs.
		 *
		 * It satisfies the ui-slots / ui-renderer store-handle contract:
		 * `{ spec, create(scopeKey) -> { actions, getSnapshot, subscribe, store } }`.
		 * `update` keeps the snapshot reference stable when a mutator leaves the
		 * draft unchanged (mirrors immer's `produce`), so the page's revision guard
		 * can drop stale duplicates without re-rendering.
		 */
		function defineStore(decl) {
			return {
				spec: decl,
				create() {
					let state = decl.init();
					const listeners = /* @__PURE__ */ new Set();
					const notify = () => {
						for (const fn of [...listeners]) {
							try {
								fn();
							} catch {}
						}
					};
					const store = {
						getSnapshot: () => state,
						subscribe(fn) {
							listeners.add(fn);
							return () => {
								listeners.delete(fn);
							};
						},
						update(mutator) {
							const draft = { ...state };
							mutator(draft);
							const keys = Object.keys(state);
							if (keys.length === Object.keys(draft).length && keys.every((key) => state[key] === draft[key])) return;
							state = draft;
							notify();
						},
						set(next) {
							state = next;
							notify();
						}
					};
					const actions = {};
					for (const key of Object.keys(decl.actions)) {
						const mutate = decl.actions[key];
						actions[key] = (...params) => {
							store.update((draft) => {
								mutate(draft, ...params);
							});
						};
					}
					return {
						actions,
						getSnapshot: () => store.getSnapshot(),
						subscribe: (fn) => store.subscribe(fn),
						store,
						clearPersisted: () => {}
					};
				}
			};
		}
		/**
		 * Declares the page's state and write surface.
		 * @returns the store handle.
		 */
		function createThinkingLanguageStore() {
			return defineStore({
				init: () => ({
					language: THINKING_LANGUAGE_DEFAULT,
					revision: -1,
					catalog: [{ id: THINKING_LANGUAGE_DEFAULT }],
					violations: 0,
					guardEnabled: true,
					guardRatio: GUARD_TARGET_RATIO,
					guardMinLetters: GUARD_MIN_LETTERS
				}),
				actions: { sync: (d, language, catalog, revision, violations, guardEnabled, guardRatio, guardMinLetters) => {
					if (revision <= d.revision && d.catalog.length > 1) return;
					d.language = language;
					d.catalog = catalog;
					d.revision = revision;
					if (typeof violations === "number" && Number.isFinite(violations)) d.violations = violations;
					if (typeof guardEnabled === "boolean") d.guardEnabled = guardEnabled;
					if (typeof guardRatio === "number" && Number.isFinite(guardRatio)) d.guardRatio = guardRatio;
					if (typeof guardMinLetters === "number" && Number.isFinite(guardMinLetters)) d.guardMinLetters = guardMinLetters;
				} }
			});
		}
		//#endregion
		//#region dsh-thinking-language/page.js
		/**
		 * The dropdown chevron, taken from the shell's icon set.
		 *
		 * The built-in Language row renders `IconChevronDownOutlineRegular` and
		 * styles it `flex:none`; using the same icon keeps the pill identical in
		 * both themes and at every zoom level.
		 * @returns the chevron element.
		 */
		function chevronIcon() {
			return element(primitives.IconChevronDownOutlineRegular, { className: "dshtl_chevron" });
		}
		/**
		 * The language selector: the pill the built-in Language row uses, with
		 * the shell's `Menu` anchored to it.
		 *
		 * This mirrors `LanguageRow` in `dsh-client-locale`: the button is the
		 * menu anchor, `align: "end"` drops the popup under the pill's right
		 * edge, and `portal: true` keeps it above the settings panel's scroll
		 * container. Closing on select keeps the row's write path unchanged.
		 * @param props - the locale face, the resolved selection and its catalog.
		 * @returns the menu element.
		 */
		function ThinkingLanguagePicker({ t, language, catalog, onSelect }) {
			const translate = typeof t === "function" ? t : (key) => key;
			const autoLabel = translate("lang.auto");
			const offLabel = translate("lang.off");
			const items = catalog.map((entry) => ({ id: entry.id, label: entry.label !== undefined ? entry.label : entry.id === THINKING_LANGUAGE_OFF ? offLabel : autoLabel }));
			const activeLabel = items.find((item) => item.id === language)?.label ?? language;
			const [open, setOpen] = useState(false);
			return element(
				primitives.Menu,
				{
					open,
					onClose: () => setOpen(false),
					items,
					selectedId: language,
					onSelect: (id) => {
						onSelect(id);
						setOpen(false);
					},
					align: "end",
					portal: true,
					anchor: element(
						"button",
						{
							type: "button",
							className: "dshtl_selector",
							"aria-haspopup": "menu",
							"aria-expanded": open,
							onClick: () => setOpen((value) => !value)
						},
						activeLabel,
						chevronIcon()
					)
				}
			);
		}
		/**
		 * The dedicated "Thinking language" settings page (settings → 思考语言),
		 * registered into the `settings.section` slot: its own nav entry, its own
		 * page, no cell borrowed from the General section. The page is a single
		 * row — title and explanation on the left, the selector on the right.
		 * @param props - composed slot props (the locale face, the transport's
		 * inject face, and the page's store hook).
		 * @returns the page element tree.
		 */
		function ThinkingLanguageSection({ t, setLanguage, setGuardEnabled, setGuardRatio, setGuardMinLetters, resetGuardThresholds, useStore }) {
			const language = useStore((s) => s.language);
			const catalog = useStore((s) => s.catalog);
			const violations = useStore((s) => s.violations ?? 0);
			const guardEnabled = useStore((s) => s.guardEnabled !== false);
			const guardRatio = useStore((s) => s.guardRatio ?? GUARD_TARGET_RATIO);
			const guardMinLetters = useStore((s) => s.guardMinLetters ?? GUARD_MIN_LETTERS);
			// `t` only exists while a locale face is installed; the renderer treats a
			// declared locale namespace without that face as a fatal assembly error,
			// so an older/leaner harness falls back to the raw keys instead of
			// taking the whole Settings panel down.
			const translate = typeof t === "function" ? t : (key) => key;
			return element(
				"div",
				{ className: "dshtl_page" },
				element(
					"div",
					{ className: "dshtl_row" },
					element(
						"div",
						{ className: "dshtl_rowText" },
						element("div", { className: "dshtl_title" }, translate("title")),
						element("div", { className: "dshtl_desc" }, translate("hint")),
						violations > 0 ? element("div", { className: "dshtl_guardStat" }, translate("guard.violations", { count: violations })) : null
					),
					element(ThinkingLanguagePicker, { t, language, catalog, onSelect: setLanguage })
				),
				element(
					"div",
					{ className: "dshtl_row" },
					element(
						"div",
						{ className: "dshtl_rowText" },
						element("div", { className: "dshtl_title" }, translate("guard.title")),
						element("div", { className: "dshtl_desc" }, translate("guard.hint"))
					),
					element(
						"button",
						{
							type: "button",
							className: "dshtl_selector",
							"aria-pressed": guardEnabled ? "true" : "false",
							onClick: () => setGuardEnabled(!guardEnabled)
						},
						translate(guardEnabled ? "guard.stateOn" : "guard.stateOff")
					)
				),
				element(
					"div",
					{ className: "dshtl_row" },
					element(
						"div",
						{ className: "dshtl_rowText" },
						element("div", { className: "dshtl_title" }, translate("guard.thresholds")),
						element("div", { className: "dshtl_desc" }, translate("guard.thresholdsHint"))
					),
					element(
						"div",
						{ className: "dshtl_thresholdControls" },
						element(
							"label",
							{ className: "dshtl_thresholdField" },
							element("span", { className: "dshtl_thresholdLabel" }, translate("guard.ratioLabel")),
							element("input", {
								key: "ratio-" + guardRatio,
								type: "number",
								className: "dshtl_thresholdInput",
								min: "0",
								max: "1",
								step: "0.05",
								defaultValue: guardRatio,
								onBlur: (event) => {
									const value = Number(event.target.value);
									if (Number.isFinite(value)) setGuardRatio(Math.min(1, Math.max(0, value)));
								},
								onKeyDown: (event) => { if (event.key === "Enter") event.target.blur(); }
							})
						),
						element(
							"label",
							{ className: "dshtl_thresholdField" },
							element("span", { className: "dshtl_thresholdLabel" }, translate("guard.minLabel")),
							element("input", {
								key: "min-" + guardMinLetters,
								type: "number",
								className: "dshtl_thresholdInput",
								min: "10",
								max: "500",
								step: "5",
								defaultValue: guardMinLetters,
								onBlur: (event) => {
									const value = Number(event.target.value);
									if (Number.isFinite(value)) setGuardMinLetters(Math.min(500, Math.max(10, Math.round(value))));
								},
								onKeyDown: (event) => { if (event.key === "Enter") event.target.blur(); }
							})
						),
						element(
							"button",
							{ type: "button", className: "dshtl_selector", onClick: () => resetGuardThresholds() },
							translate("guard.reset")
						)
					)
				)
			);
		}
		//#endregion
		//#region dsh-thinking-language/index.js
		/** Dictionary namespace owned by this feature's settings page. */
		const SETTINGS_NS = "settings.thinking-language";
		/** Settings namespace owned by the host entry. */
		const THINKING_NS = "thinking-language";
		/** Field carrying the selected language id. */
		const THINKING_LANGUAGE_FIELD = "language";
		/** Field carrying the guard's cumulative violation count. */
		const VIOLATIONS_FIELD = "violations";
		/** Field toggling the reasoning guard (display blocking + violation counting). */
		const GUARD_ENABLED_FIELD = "guardEnabled";
		/** Fields carrying the guard's tunable detection thresholds. */
		const GUARD_RATIO_FIELD = "guardRatio";
		const GUARD_MIN_LETTERS_FIELD = "guardMinLetters";
		/**
		 * Field the browser reports its locale through.
		 *
		 * The Host assembles prompts and on DSHM cannot observe the renderer's
		 * locale: the tag lives in `navigator.languages` (or the native
		 * `__DSH_LOCALE__` bridge feeding the UI) and never leaves the page.
		 * Writing it into the namespace gives the host-side resolver the candidate
		 * it is missing for `auto`; the host schema marks the field volatile, so
		 * the write applies live.
		 */
		const SYSTEM_LOCALE_FIELD = "systemLocale";
		/**
		 * The page's only hard requirement.
		 *
		 * `slots` is the one service every harness with a Settings panel provides.
		 * The other services the page needs — the `locale` dictionaries and one of
		 * the two settings transport generations — are acquired through their own
		 * `ctx.inject` branches below, which WAIT for them instead of testing once
		 * — so a harness that lacks one loses a single feature rather than the
		 * whole bundle. `locale` in particular must be waited for: `slots` arrives
		 * before the transport, so this plugin's apply runs before the locale
		 * plugin is up, and a one-shot `ctx.get("locale")` check would skip the
		 * dictionary registration forever (the page would then render raw keys).
		 */
		const inject = ["slots"];
		/**
		 * Read one settings section defensively: the write path is remote — and
		 * absent entirely on a host that does not expose the namespace — so every
		 * read goes through a plain-object + string guard.
		 * @param snapshot - a scope snapshot.
		 * @returns the selected language id, or undefined.
		 */
		function languageOf(snapshot) {
			const section = snapshot !== null && typeof snapshot === "object" ? snapshot.value : undefined;
			if (section === null || typeof section !== "object" || Array.isArray(section)) return undefined;
			const language = section[THINKING_LANGUAGE_FIELD];
			return typeof language === "string" && language !== "" ? language : undefined;
		}
		/**
		 * The page requires the settings transport, but NOT as a bundle-level
		 * requirement: `ctx.inject` starts the registration branch whenever the
		 * service appears, and a harness that never provides it loses only this
		 * page. {@link reportPageAvailability} makes that degradation visible in
		 * the log once the boot has settled, instead of leaving a silently missing
		 * page.
		 *
		 * The transport is named differently per generation — `configForms` on dsh
		 * 0.2.x, `settingsScope` before it — so both branches are installed and the
		 * first one to be served mounts the page. A harness serves one generation,
		 * never both, which is why the mounting is latched here.
		 */
		const PAGE_AVAILABILITY_DELAY_MS = 5000;
		/** Set once a transport has mounted the page, so the other branch stands down. */
		let pageMounted = false;
		/**
		 * Client plugin body: register the page dictionaries and the "Thinking
		 * language" settings page, mirroring the settings transport.
		 * @param ctx - browser plugin context.
		 */
		function apply(ctx) {
			// The dictionaries are registered on a branch that WAITS for `locale`.
			// This plugin only requires `slots`, so apply runs before the locale
			// plugin is up; checking `ctx.get("locale")` here instead would find
			// nothing and never register, leaving the page to render its raw keys.
			ctx.inject(["locale"], (localeCtx) => {
				localeCtx.effect(
					() =>
						localeCtx.locale.register(SETTINGS_NS, {
							zh,
							en,
							ru,
							fr,
							de,
							es,
							ar,
							pt,
							ja
						}),
					"thinking-language: page dictionaries"
				);
			});
			reportPageAvailability(ctx);
			// The page declares `locale: SETTINGS_NS`, and the slot renderer treats a
			// declared namespace without an installed locale face as a fatal
			// assembly error — so the page waits for `locale` too, and its branch
			// starts only when the dictionaries above can exist.
			//
			// dsh 0.2.x publishes the transport as `configForms`, an entry per
			// Host-served namespace, and serves only namespaces the Host composed:
			// `whileServed` keeps the page in step with that.
			ctx.inject(["configForms", "locale"], (pageCtx) => {
				mountPage(pageCtx, () => ({
					form: pageCtx.configForms.get(THINKING_NS),
					described: describeView(pageCtx.configForms.describe()),
					watch: (register) => pageCtx.effect(() => pageCtx.configForms.whileServed([THINKING_NS], register), "thinking-language: settings page")
				}));
			});
			// `auto` needs this page's locale, and the Host cannot observe one on its
			// own. Report it as soon as the transport serves the namespace (and again
			// on every re-serve, e.g. after a Host reload); a value that has not
			// changed is not rewritten, so a boot that changes nothing leaves the
			// settings document untouched.
			ctx.inject(["configForms"], (formCtx) => {
				formCtx.effect(() => formCtx.configForms.whileServed([THINKING_NS], () => {
					void reportSystemLocale(formCtx);
				}), "thinking-language: reported system locale");
				// Real-time `auto`: re-check the device language on a timer and
				// whenever the page becomes visible again, so a system-language
				// change reaches the Host without an app restart — the next prompt
				// assembly then resolves `auto` to the new language. The report
				// deduplicates on both the last-reported tag and the stored value,
				// so a changeless re-check writes nothing.
				formCtx.effect(() => {
					const recheck = () => { void reportSystemLocale(formCtx); };
					const timer = typeof setInterval === "function" ? setInterval(recheck, LOCALE_RECHECK_MS) : null;
					if (timer !== null && typeof timer.unref === "function") timer.unref();
					let onVisible;
					if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
						onVisible = () => { if (document.visibilityState === "visible") recheck(); };
						document.addEventListener("visibilitychange", onVisible);
					}
					return () => {
						if (timer !== null) clearInterval(timer);
						if (onVisible !== undefined && typeof document !== "undefined" && typeof document.removeEventListener === "function") document.removeEventListener("visibilitychange", onVisible);
					};
				}, "thinking-language: system-language recheck");
			});
			// Reasoning guard: take over the expanded reasoning body and block
			// samples the resolved target language does not match. The body slot
			// is single-owner: the official reasoning-translation plugin cannot
			// render alongside this — keep exactly one of them enabled.
			let guardMounted = false;
			ctx.inject(["slots", "configForms", "locale"], (guardCtx) => {
				guardCtx.effect(() => guardCtx.configForms.whileServed([THINKING_NS], () => {
					if (guardMounted) return;
					const form = guardCtx.configForms.get(THINKING_NS);
					if (form === undefined || form === null || typeof form.getSnapshot !== "function") return;
					guardMounted = true;
					// The guard's state travels as a standard hook source — no store
					// seat, so nothing depends on when (or whether) the slot system
					// creates store handles; the official reasoning-translation body
					// uses this same mechanism on this very slot.
					const guardState = createGuardState();
					const syncGuard = () => {
						const snapshot = form.getSnapshot();
						guardState.set({
							language: languageOf(snapshot) ?? THINKING_LANGUAGE_DEFAULT,
							systemLocale: stringFieldOf(snapshot?.value, SYSTEM_LOCALE_FIELD) ?? "",
							violations: numberFieldOf(snapshot?.value, VIOLATIONS_FIELD) ?? 0,
							guardEnabled: booleanFieldOf(snapshot?.value, GUARD_ENABLED_FIELD) ?? true,
							guardRatio: numberFieldOf(snapshot?.value, GUARD_RATIO_FIELD) ?? GUARD_TARGET_RATIO,
							guardMinLetters: numberFieldOf(snapshot?.value, GUARD_MIN_LETTERS_FIELD) ?? GUARD_MIN_LETTERS
						});
					};
					syncGuard();
					guardCtx.effect(() => form.subscribe(syncGuard), "thinking-language: guard state sync");
					guardCtx.slots.inject("conversation.chat.reasoning.body", () =>
						guardCtx.slots.register({
							name: "conversation.chat.reasoning.body",
							locale: SETTINGS_NS,
							inject: () => ({ hooks: { guardState }, uiLocale: guardCtx.locale })
						}, ThinkingLanguageGuardBody)
					);
				}), "thinking-language: reasoning guard");
			});
			// dsh 0.1.x published the same form face as `settingsScope`. Injecting
			// only this name on a 0.2.x harness left the branch waiting forever for
			// a service that no longer exists: nothing registered, nothing failed,
			// and the page was simply absent from an otherwise healthy panel.
			ctx.inject(["settingsScope", "locale"], (pageCtx) => {
				mountPage(pageCtx, () => ({
					form: pageCtx.settingsScope.bind({ namespace: THINKING_NS }),
					described: typeof pageCtx.settingsScope.describe === "function" ? describeQuietly(pageCtx.settingsScope) : undefined,
					watch: (register) => register()
				}));
			});
		}
		/**
		 * Mount the "Thinking language" settings page through whichever settings
		 * transport answered.
		 *
		 * `transport()` resolves that generation's form face (getSnapshot /
		 * subscribe / set / unset), its describe face, and a `watch` that registers
		 * the page while the Host serves its namespace. It runs at most once, since
		 * a harness serves exactly one transport generation.
		 * @param ctx - browser plugin context of the winning branch.
		 * @param transport - resolves the transport's faces on demand.
		 */
		function mountPage(ctx, transport) {
			if (pageMounted) return;
			let resolved;
			try {
				resolved = transport();
			} catch (error) {
				log(ctx, `the settings transport rejected the ${THINKING_NS} namespace`, error);
				return;
			}
			pageMounted = true;
			const form = resolved.form;
			const store = createThinkingLanguageStore();
			// The catalog is derived from the HOST-registered schema, so the picker
			// can never drift from the languages the host understands. A harness
			// whose describe() is unavailable falls back to the bundled copy.
			const catalog = readCatalog(resolved.described, THINKING_NS);
			let bound;
			const sync = () => {
				if (bound === undefined) return;
				const snapshot = form.getSnapshot();
				bound.sync(languageOf(snapshot) ?? THINKING_LANGUAGE_DEFAULT, catalog, typeof snapshot?.revision === "number" ? snapshot.revision : 0, numberFieldOf(snapshot?.value, VIOLATIONS_FIELD), booleanFieldOf(snapshot?.value, GUARD_ENABLED_FIELD), numberFieldOf(snapshot?.value, GUARD_RATIO_FIELD), numberFieldOf(snapshot?.value, GUARD_MIN_LETTERS_FIELD));
			};
			ctx.effect(() => form.subscribe(sync), "thinking-language: settings scope adoption");
			const injected = (actions) => {
				bound = actions;
				sync();
				return {
					setLanguage: (language) => {
						const write = language === THINKING_LANGUAGE_DEFAULT ? () => form.unset(THINKING_LANGUAGE_FIELD) : () => form.set(THINKING_LANGUAGE_FIELD, language);
						writeQuietly(ctx, write);
					},
					setGuardEnabled: (enabled) => {
						// Storing the schema default (true) as an unset keeps the
						// settings document clean, mirroring `setLanguage`.
						const write = enabled ? () => form.unset(GUARD_ENABLED_FIELD) : () => form.set(GUARD_ENABLED_FIELD, false);
						writeQuietly(ctx, write);
					},
					setGuardRatio: (value) => {
						writeQuietly(ctx, () => form.set(GUARD_RATIO_FIELD, value));
					},
					setGuardMinLetters: (value) => {
						writeQuietly(ctx, () => form.set(GUARD_MIN_LETTERS_FIELD, value));
					},
					resetGuardThresholds: () => {
						writeQuietly(ctx, () => { form.unset(GUARD_RATIO_FIELD); form.unset(GUARD_MIN_LETTERS_FIELD); });
					}
				};
			};
			// The nav label is projected by the shell on every render, and a thunk is
			// re-read there — so it follows a locale switch without re-registering.
			// This branch waited for the locale face, so it is the one place that can
			// bind the dictionary; without it the label stays the English title.
			const locale = ctx.get("locale");
			const label = locale !== undefined && typeof locale.bind === "function" ? locale.bind(SETTINGS_NS) : undefined;
			resolved.watch(() =>
				ctx.slots.inject("settings.section", () =>
					ctx.slots.register(
						{
							name: "settings.section",
							id: THINKING_NS,
							order: 25,
							label: () => (label === undefined ? "Thinking language" : label("title")),
							store,
							locale: SETTINGS_NS,
							inject: injected
						},
						ThinkingLanguageSection
					)
				)
			);
		}
		/** describe() is a best-effort read: an older or remote scope may not answer it. */
		function describeQuietly(settingsScope) {
			try {
				return settingsScope.describe();
			} catch {
				return undefined;
			}
		}
		/** A BCP 47-ish tag: language, optional 4-letter script, optional region. */
		const LOCALE_TAG = /^[a-z]{2,3}(?:-[a-z]{4})?(?:-[a-z]{2}|\d{3})?$/i;
		/**
		 * The tag last handed to the transport in this page.
		 *
		 * A serve can re-fire before the write round-trips and updates the
		 * snapshot, and a second write of the same value would race the first by
		 * revision; this makes the report idempotent within one page's lifetime.
		 */
		let lastReportedTag;
		/** How long to wait for the shell's locale bridge before using the WebView's. */
		const NATIVE_LOCALE_TIMEOUT_MS = 1000;
		/**
		 * Re-check interval for the reported system language. A device-language
		 * change usually surfaces through `visibilitychange` (the system settings
		 * app takes the foreground), so the timer is only a backstop.
		 */
		const LOCALE_RECHECK_MS = 60000;
		/**
		 * The native system-language list, when the shell exposes one.
		 *
		 * DSHM injects `__DSH_LOCALE__` for the locale plugin: `read()` resolves
		 * to `{ languages, preference }`, where `languages` is the device's own
		 * ordered list. It outranks the WebView's `navigator.languages`, which
		 * follows the shell's own configuration rather than the device.
		 *
		 * The read is not cached: the language can change while the page stays
		 * open, so every re-check asks the shell again.
		 * @returns the reported language tags, or an empty list.
		 */
		function nativeLocaleTags() {
			return readNativeLocaleTags();
		}
		/** One `__DSH_LOCALE__.read()` call, never rejecting and never hanging. */
		async function readNativeLocaleTags() {
			const bridge = typeof globalThis === "undefined" ? undefined : globalThis.__DSH_LOCALE__;
			if (bridge === undefined || bridge === null || typeof bridge.read !== "function") return [];
			try {
				const value = await Promise.race([bridge.read(), delayedUndefined(NATIVE_LOCALE_TIMEOUT_MS)]);
				if (value === null || typeof value !== "object" || !Array.isArray(value.languages)) return [];
				return value.languages.filter((tag) => typeof tag === "string");
			} catch {
				return [];
			}
		}
		/** Resolve to undefined after `ms`, bounding an unresponsive native read. */
		function delayedUndefined(ms) {
			if (typeof setTimeout !== "function") return Promise.resolve(undefined);
			return new Promise((resolve) => {
				const timer = setTimeout(() => resolve(undefined), ms);
				if (timer !== null && typeof timer === "object" && typeof timer.unref === "function") timer.unref();
			});
		}
		/** The WebView's own language list, most preferred first. */
		function browserLocaleTags() {
			if (typeof navigator === "undefined" || navigator === null) return [];
			const ordered = Array.isArray(navigator.languages) ? navigator.languages : [];
			return [...ordered, navigator.language];
		}
		/**
		 * The system locale tag to report to the Host.
		 *
		 * The device's own list wins (see {@link nativeLocaleTags}), the WebView's
		 * list follows it, and only well-formed tags are reported: the Host
		 * matches the tag against its catalog chain, so an unparsable entry would
		 * resolve to nothing there.
		 * @returns the first usable tag, or undefined outside a browser.
		 */
		async function detectedLocaleTag() {
			for (const tag of [...(await nativeLocaleTags()), ...browserLocaleTags()]) {
				if (typeof tag !== "string") continue;
				const normalized = tag.trim().replace(/_/g, "-");
				if (LOCALE_TAG.test(normalized)) return normalized;
			}
			return undefined;
		}
		/** The locale already stored in one settings snapshot, when it holds one. */
		function reportedLocaleOf(form) {
			try {
				const snapshot = form.getSnapshot();
				const section = snapshot !== null && typeof snapshot === "object" ? snapshot.value : undefined;
				if (section === null || typeof section !== "object" || Array.isArray(section)) return undefined;
				const stored = section[SYSTEM_LOCALE_FIELD];
				return typeof stored === "string" ? stored : undefined;
			} catch {
				return undefined;
			}
		}
		/**
		 * Hand the system locale to the Host so `auto` can follow it.
		 *
		 * The device's own language list is preferred and the WebView's is the
		 * fallback, so the Host receives the closest available reading of "the
		 * current system language". Runs on every namespace serve, on the
		 * re-check timer, and on page visibility, and writes only on a change,
		 * so the settings document is not rewritten on each boot. A
		 * transport that cannot serve the namespace, or a Host that refuses the
		 * write, degrades to the previous behaviour rather than failing the page.
		 * Never rejects.
		 * @param ctx - browser plugin context with `configForms` injected.
		 */
		async function reportSystemLocale(ctx) {
			let tag;
			try {
				tag = await detectedLocaleTag();
			} catch {
				return;
			}
			if (tag === undefined) return;
			let form;
			try {
				form = ctx.configForms.get(THINKING_NS);
			} catch (error) {
				log(ctx, "the settings transport refused the thinking-language namespace", error);
				return;
			}
			if (form === undefined || form === null || typeof form.set !== "function") return;
			if (lastReportedTag === tag) return;
			if (reportedLocaleOf(form) === tag) {
				lastReportedTag = tag;
				return;
			}
			lastReportedTag = tag;
			writeQuietly(ctx, () => form.set(SYSTEM_LOCALE_FIELD, tag));
		}
		/**
		 * Warn once when the page never became available, so a harness missing the
		 * services it waits for is diagnosed instead of silently showing no picker.
		 * Those services usually arrive within the same boot, so the check is
		 * deferred rather than run at apply time.
		 * @param ctx - browser plugin context (for its logger).
		 */
		function reportPageAvailability(ctx) {
			if (typeof setTimeout !== "function") return;
			const timer = setTimeout(() => {
				if (pageMounted) return;
				const transports = ["configForms", "settingsScope"].filter((service) => ctx.get(service) !== undefined);
				if (transports.length === 0) {
					log(ctx, "neither the configForms nor the settingsScope service is available; the settings page is disabled");
					return;
				}
				const missing = ["locale"].filter((service) => ctx.get(service) === undefined);
				if (missing.length > 0) {
					log(ctx, `the ${missing.join(" and ")} service is unavailable; the settings page is disabled`);
					return;
				}
				log(ctx, `the settings page did not mount on ${transports.join("/")}; the Host may not serve the ${THINKING_NS} namespace`);
			}, PAGE_AVAILABILITY_DELAY_MS);
			if (timer !== null && typeof timer === "object" && typeof timer.unref === "function") timer.unref();
		}
		/**
		 * Start a durable write without letting a rejection escape into the page's
		 * click handler; the settings scope's own snapshot refresh is what makes
		 * the new value visible (or absent, when the Host refuses it).
		 */
		function writeQuietly(ctx, write) {
			try {
				const pending = write();
				if (pending !== undefined && typeof pending.then === "function") pending.then(undefined, (error) => log(ctx, "settings write failed", error));
			} catch (error) {
				log(ctx, "settings write failed", error);
			}
		}
		/** Report one degradation through the harness logger when it has one. */
		function log(ctx, message, error) {
			const logger = ctx.get("logger");
			const line = `thinking-language: ${message}`;
			if (logger !== undefined && typeof logger.warn === "function") logger.warn(line, error);
			else if (error !== undefined) console.warn(line, error);
			else console.warn(line);
		}
		//#endregion
		exports.SETTINGS_NS = SETTINGS_NS;
		exports.THINKING_LANGUAGE_DEFAULT = THINKING_LANGUAGE_DEFAULT;
		exports.THINKING_LANGUAGE_OFF = THINKING_LANGUAGE_OFF;
		exports.apply = apply;
		exports.inject = inject;
		exports.findNamespaceSchema = findNamespaceSchema;
		exports.readCatalog = readCatalog;
		exports.readEnumField = readEnumField;
		return module.exports;
	}
});
