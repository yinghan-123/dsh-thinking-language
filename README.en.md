<div align="center">

[**简体中文**](README.md) | 🌐 English

</div>

# dsh-thinking-language

A DeepSeek Harness plugin that lets you switch the language of the agent's
**thinking/reasoning process** (chain-of-thought). Supports Chinese (Simplified
and Traditional), English, Russian, French, German, Spanish, Arabic, Portuguese
and Japanese, "auto" to follow the system locale, or "off" to switch the
feature off without injecting any instruction.

## What it does

- **A settings page of its own** — Settings → **Thinking language** is a page
  with a single row: the title and its hint on the left, one selector pill
  (dropdown menu) on the right — the same shape as the built-in Language /
  Permission rows.
- **Native dropdown and theming** — the popup is the shell's own `Menu`
  primitive (the same component the built-in Language row opens), so the
  selected state, keyboard handling, popup colours and the light/dark theme all
  come from the shell; the pill reuses the built-in row's `--dsw-alias-*`
  tokens and owns no colour of its own.
- **Prompt injection** — when a language is selected the plugin injects a
  system-prompt instruction telling the model to write its internal reasoning
  in that language. The instruction marks the requirement as **highest
  priority**, asks for the chosen language from the very first reasoning token,
  and covers analysis, planning, tool-call rationale, result interpretation,
  error handling and self-checks — even when tool results, code, logs or web
  content are in another language; thinking first in another language and
  translating afterwards is forbidden; code, identifiers, file paths,
  commands, URLs, error messages and technical terms keep their original form.
  A reinforcement sentence written in the target language is appended.
  With *Follow the system (auto)* the plugin resolves the
  language in this order: the UI language **explicitly chosen** in
  Settings → General → Language, then the system locale reported by the
  browser/device (the DSHM `__DSH_LOCALE__` native bridge first, falling back
  to `navigator.languages`; the `systemLocale` field), then the host-detected
  operating-system locale (host `Intl` plus the `LC_ALL` / `LC_MESSAGES` /
`LANG` / `LANGUAGE` environment variables), then English. The reported locale
is re-read on a timer (once a minute) and whenever the page becomes visible
again, so a system-language change during runtime takes effect on the next
model call — no app restart needed. The instruction is evaluated per prompt assembly,
  and a dynamic reminder (`app:thinking-language-reminder`) is appended before
  **every model call**, so new sessions apply it immediately and existing
  sessions receive it from their next step. The reminder is deliberately a
  **single short line** (`[Thinking language] <native short sentence>`):
  repeating the system prompt there buys nothing, a short nudge is more
  noticeable, and it keeps the per-round cost on par with the upstream build
  (about 612 characters / ~189 tokens per round for zh-CN). Both registrations set
  `interpolate: false`, so the instruction text is never parsed as a
  `{{variable}}` prompt template.
- **An off option** — the last entry of the picker, *Off*, injects no
  thinking-language instruction at all: the system-prompt section and the
  per-step reminder are both empty, which switches the feature off inside the
  plugin without disabling the plugin itself. `off` is not a catalog language
  and never matches a system locale.
- **A reasoning guard (experimental)** — when a thinking sample is expanded, a
  script-family ratio check blocks it from display when the resolved target
  language clearly does not match, with a "Show original anyway" escape hatch;
  compliant samples render as usual. The Host counts every non-compliant
  reasoning step (shown on the settings page), and after a detection the
  session's next-step reminder switches to a corrective line demanding the
  target language until the model complies again. The detection thresholds
  are adjustable on the settings page (the *Guard thresholds* row:
  target-script ratio and minimum letters, with a reset button) — lower the
  ratio for code-heavy thinking. The guard has its own toggle on the settings
  page (the *Reasoning guard* row): turning it off
  keeps only the prompt injection, with no blocking, counting, or correcting.
  Note: the guard takes the single-owner `conversation.chat.reasoning.body` slot and is
  therefore mutually exclusive with the official reasoning-translation plugin
  — keep exactly one enabled. The guard only acts on display; generation-level
  interception is not available.

The setting is stored in the standard user-settings document under the
`thinking-language` namespace, so it survives restarts.

> The final answer to the user is **not** affected: the setting only targets
> the model's internal thinking/chain-of-thought.
> These constraints remain a prompt-level nudge: compliance is not guaranteed,
> and the model may occasionally still think in another language.

### Known limits (measurements from comparable plugins)

- Prompt-level control cannot make reasoning 100% pure: code, identifiers,
  paths, commands, error messages, URLs and technical terms keep their
  original form, so English terms inside a Chinese (or other target-language)
  reasoning trace are expected.
- Measurements from comparable plugins (e.g. yingjian666/dsh-zh-thinking) show
  that replacing "must" with stronger words does not measurably raise compliance.
  This plugin therefore states each constraint exactly once (one English
  sentence plus a native-language reinforcement in the system prompt, one
  native-language short line in the per-step reminder) instead of stacking
  repeated wording — repetition only costs tokens, it does not raise
  compliance. Compliance is still outside the plugin's control.
- In long sessions at a high reasoning effort (`high` / `max`), forcing a
  thinking language may make existing repetition or empty-completion issues
  appear more often in that language's short phrases (statistics from a
  comparable plugin; not specific to this one). Lower the reasoning effort or
  start a new session if that happens; this plugin does not participate in
  generation and cannot fix model-side issues.

## Supported languages

`auto` (follow the system) · `zh-CN` 简体中文 · `zh-TW` 繁體中文 · `en` English ·
`ru` Русский · `fr` Français · `de` Deutsch · `es` Español · `ar` العربية ·
`pt` Português · `ja` 日本語 · `off` (off)

*Auto* matches the language tag hierarchically: exact id, then region
variant, then language code. So `en-US` → English, `ja` → Japanese, `de-AT` →
German, and Chinese is decided by **script/region**: `zh`, `zh-Hans`, `zh-CN`
mean Simplified while `zh-Hant`, `zh-TW`, `zh-HK`, `zh-MO` mean Traditional.
Extension subtags (`zh-CN-u-nu-hanidec`) and POSIX modifiers
(`de_DE.UTF-8@euro`) are ignored, and `C` / `POSIX` count as "unset". Only an
unrecognised locale falls back to English (matching the shell locale plugin's
own fallback). `off` never participates in locale matching; it only takes
effect when the user picks it explicitly.

## Install

Install into **the Harness home you actually run** — check `DSH_HOME` /
`DSH_PROFILE`, since the desktop app and the CLI do not share one by default
(adjust the profile name too if you use e.g. `desktop`):

**From GitHub (recommended):**

```bash
dsh plugin --profile web add github:yinghan-123/dsh-thinking-language
```

> This repository is an adaptation fork of
> [upstream qingmomo233/dsh-thinking-language](https://github.com/qingmomo233/dsh-thinking-language).
> Upstream 2.0.1 declares `engines.dsh` as `>=0.2.2-rc.1 <0.3.0-0`, so it is
> skipped as incompatible on DSH 0.3.0; since 2.1.0 this fork accepts both
> 0.2.x and 0.3.x, and since 2.7.0 the DSH 0.4.0 line as well
> (`>=0.2.2-rc.1 <0.3.0-0 || ^0.3.0-rc.2 || ^0.4.0-rc.1`), adds the DSHM
> system-locale reporting path and strengthens the thinking-language prompt.

**Or from a local source checkout** (replace `<plugin-dir>` with your own local
path; pnpm resolves it inside the profile directory, so point it at the plugin
directory itself):

```bash
dsh plugin --profile web add <plugin-dir>
```

Then **restart the Harness** (fully quit and relaunch the desktop app). The
client module graph is written into `index.html` when the page is rendered, so a
page refresh does not deliver a newly added plugin to an already-open page.

The desktop app **owns** its home: `dsh --profile …` against it is refused with
`profile "desktop" is managed exclusively by the Electron application`, so
install from the app's own plugin market instead (it accepts only a
`github:owner/repo[#sha]` spec).

> **If it installs but does not show, look for `skipping profile bundle` in the
> log.** A leftover entry under the old package name (renamed from
> `dsh-plugin-thinking-language` to `dsh-thinking-language` in v1.1) is skipped —
> `dsh plugin --profile web remove dsh-plugin-thinking-language` first. An
> `engines.dsh` mismatch against the running dsh version is skipped too; the log
  > says `is incompatible with dsh …`. Since 2.1.0 `engines.dsh` is
> `>=0.2.2-rc.1 <0.3.0-0 || ^0.3.0-rc.2`, covering both 0.2.x and 0.3.x;
> since 2.7.0 it also accepts `|| ^0.4.0-rc.1`, covering the DSH 0.4.0 line;
> the earlier 2.0.5/2.0.6 builds only accepted `^0.3.0-rc.2` and are skipped
> on 0.2.3.

### About the settings-exposure patch (only builds with the old apiproxy)

DSH 0.2.3-alpha.3 and newer expose **every** registered settings namespace
through `settings.describe()` in `dsh-api-settings-controller`; the inspected
core tree contains no `WEB_SETTINGS_NAMESPACES` allowlist, so **0.2.3-alpha.3
and 0.3.x need no patch at all**.

Only earlier 0.2.x builds that still ship `dsh-host-apiproxy` with a hard-coded
`WEB_SETTINGS_NAMESPACES` allowlist need `thinking-language` added there;
otherwise a plugin-owned namespace registers host-side but the browser gets
`settings-not-exposed`, so the row renders but never persists. The script
detects the allowlist before touching anything:

```bash
node scripts/patch-apiproxy.mjs          # dry run: detect and report only
node scripts/patch-apiproxy.mjs --write  # apply (writes a .dsh-thinking-language.bak backup first)
```

## Usage

1. Open **Settings** (gear icon) → **Thinking language** in the left nav.
2. Pick a language on that page (or choose *Follow the system (auto)* to use
   the system UI locale, or *Off* to inject no thinking-language instruction).
3. Start a **new session** — its thinking process is written in the selected
   language.

## Compatibility

The 2.7.0 fork supports **DSH 0.2.x, 0.3.x and 0.4.0**, declared through
`package.json`'s `engines.dsh`
(`>=0.2.2-rc.1 <0.3.0-0 || ^0.3.0-rc.2 || ^0.4.0-rc.1`). Its
source is upstream 2.0.1. The host and client interfaces were checked against
the **DSH 0.2.3-alpha.3** core tree (including DSHM `0.2.3-alpha.3+dshm.28`) and
the **DSH 0.4.0-rc.1** core tree (including DSHM `0.4.0-rc.1+dshm.53`):
`systemPrompt.section/context` (with `interpolate: false`),
`settings.describe()` volatile exposure and `configure({auto:false}, fiber)`,
client `configForms.get/describe/whileServed`, the `settings.section` slot,
`locale.register/bind` and `primitives.Menu`/`IconChevronDownOutlineRegular`
all match the current usage (0.4.0 adds an owner-provided `close` prop to
section components, which is additive) — on 0.4.0 only the version declaration
needed widening; the runtime JS is unchanged.
The icon is exposed through
`exports["./icon"]`, and the plugin-manager title/description come from the
exported `locale/{en,zh}.json`, so both render even while the plugin is
**disabled**.

The plugin degrades instead of failing when a service or dependency is absent:

| Situation | Behaviour |
| --- | --- |
| Harness without `systemPrompt` | the settings namespace keeps working |
| Harness without this settings channel (no `settings` service / registration refused) | one warning, the prompt surfaces keep working |
| Harness without a settings transport (`configForms` / `settingsScope`) | the page is skipped and reported once after boot |
| Harness without the `locale` service | the page uses its built-in copy instead of crashing |
| `describe()` unavailable or a different schema shape | the picker falls back to the bundled catalog |
| Hand-edited/corrupt settings section | treated as `auto`; nothing is thrown and user data is never rewritten |
| Unrecognised system language tag | falls back to English (matching the shell locale plugin) |
| No UI language was ever chosen explicitly | the OS locale is detected instead of defaulting to English |

Both halves share one catalog: the picker's entries are derived from the
**host-registered settings schema** (each enum value carries its endonym, e.g.
`简体中文` — exactly what the picker showed before), the browser keeps only a
fallback copy, and `smoke-test.mjs` fails when the two drift apart.

## How it works

| Part | File | Role |
| --- | --- | --- |
| Pure core | `lib/languages.js` | catalog, system-locale tag matching, instruction/reminder copy (no cordis, no browser globals — directly unit-testable) |
| Host entry | `lib/index.js` | registers the `thinking-language` settings namespace and the `app:thinking-language` system-prompt section (order 85) |
| Browser bundle | `lib/client.js` | registers a dedicated **Thinking language** page into the `settings.section` slot and reads/writes the same namespace through the client settings scope |
| Plugin metadata | `locale/en.json`, `locale/zh.json` | plugin-manager title and description (read even while the plugin is disabled) |
| Plugin icon | `dshlatking.png` | 351×351 square, exposed through `exports["./icon"]` |
| Bundle patch | `cordis.patch.yml` | inserts the plugin row into the composed profile tree |
| Tests | `smoke-test.mjs` | host registration, locale matrix, settings-handle shapes, browser-bundle drift and degradation paths, frozen UI copy |

```bash
pnpm install   # installs the test dependencies (@deepseek-ai/cordis, @deepseek-ai/schemastery)
npm test       # smoke-test.mjs + cordis-check.mjs
```
