# Changelog

## 2.7.0

### Added

- **兼容 DSH 0.4.0。** `engines.dsh` 与 `dsh.compatibility.dsh` 追加
  `^0.4.0-rc.1`，在原有 0.2.x / 0.3.x 之外覆盖 DSH 0.4.0 线（`dshReleases`
  标记 `0.4.0-rc.1` 兼容）。运行时 JS 零改动：已对照 **0.4.0-rc.1**
  （DSHM `0.4.0-rc.1+dshm.53`）核心树逐项复核插件使用的全部接口——
  `systemPrompt.section/context`（含 `interpolate: false`）、
  `settings.configure({auto:false}, fiber)` 与 `volatileForm`、客户端
  `configForms.get/describe/whileServed`、`settings.section` 槽（0.4.0 为
  section 组件新增 owner `close`，属增量参数）、`locale.register/bind`、
  `primitives.Menu` 与 `IconChevronDownOutlineRegular`——均与现有用法一致，
  属版本声明过期而非接口变更。

### Fixed

- **修复两处 2.6.0 遗留的测试失修（仅测试代码，运行时 JS 不变）。**
  `smoke-test.mjs` 的宿主假 ctx 缺少 `on()`，2.5.0 引入的守卫观察器
  （`observeCtx.on("agent/assistant-stream", …, { global: true })`）在自测里
  直接抛 TypeError；现以共享的 `withEventBus` 假件补齐全部四个测试上下文，并
  断言订阅发生。守卫漂移检查里 `eval(GUARD_SCRIPTS 捕获)` 把对象字面量按语句
  解析而报语法错，现按表达式求值（加括号）。`smoke-test.mjs` 与
  `cordis-check.mjs` 的「settings 页恰好注册一个 slot」断言未计入 2.3.0 起合法
  注册的 `conversation.chat.reasoning.body` 守卫 slot（实测 pages=1 of 2）；现
  只统计 `settings.section` 注册，并按槽名（而非序号）选取页面条目断言其属性。

## 2.6.0

### Added

- **守卫阈值可调。** 设置页「思考语言」新增「守卫阈值」行：目标语系占比（0–1，默认
  0.3）与最少字母数（10–500，默认 40）两个输入框，失焦或回车即写入；另有「恢复默认」
  按钮（unset 两字段回到 schema 默认）。设置命名空间新增 volatile 字段 `guardRatio`
  与 `guardMinLetters`；客户端显示守卫与宿主观察器共用同一组阈值（smoke-test 新增
  双端判定一致性断言，含自定义阈值与非法值回退）。代码技术内容多的思考块容易被
  默认阈值判为违规——调低占比即可放宽。

## 2.5.0

### Added

- **违规纠正提醒。** 宿主观察器检测到某会话最新定稿的 reasoning 块未用目标语言时，
  把该会话标记为待纠正；其下一次模型调用的每步提醒切换为纠正文案（"你刚才的思考
  没有使用X。从下一个字起，必须全程使用X思考……"，10 种语言各自本地化，仍带
  `[Thinking language]` 前缀）。模型恢复合规（出现新的合规 reasoning 块）后自动
  切回普通短提醒。纠正状态按会话 id 独立跟踪（主会话与子代理互不影响），并跟随
  「语言守卫」开关：守卫关闭时不检测、不计数、也不纠正。

## 2.4.0

### Added

- **语言守卫可单独关闭。** 设置页「思考语言」新增「语言守卫」开关行：关闭后守卫停止
  拦截显示与违规计数，提示词注入与每步提醒不受影响。设置命名空间新增 volatile 字段
  `guardEnabled`（默认 true，既有设置文档不受影响）；宿主观察器在守卫关闭时直接跳过
  检测。开关状态与语言选择一样存于用户设置文档，重启后保留。

## 2.3.2

### Fixed

- **守卫状态改走标准 hook 源，不再依赖 store 席位句柄。** 2.3.1 修好了注册崩溃，但
  守卫组件仍依赖 `store` 注册选项创建的句柄绑定 `useStore`，其创建时机与 inject
  回调时序在真实渲染管线中不可靠——与"宿主侧计数正常、显示层未拦截"的现象吻合。
  现改为官方推理翻译正文在同一槽位上使用的 `hooks` 标准源机制（shell 自身的
  turn-tail 渲染器亦用此机制）：守卫自持一个 getSnapshot/subscribe observable，
  由设置作用域订阅驱动，经 `inject` 面以 `useGuardState` hook 注入；组件在 hook
  缺失时失效安全（照常渲染内容，绝不崩溃或误拦）。

## 2.3.1

### Fixed

- **守卫注册崩溃（2.3.0 引入）。** 守卫分支误把 `defineStore` 的声明对象当作已创建
  的 store 句柄，在 `whileServed` 回调里立即调用 `store.actions.sync`——`actions`
  只存在于 `create()` 的返回值上，首次同步即抛 TypeError，其后的槽注册代码未执行，
  守卫从未挂载（设置页是独立分支，不受影响）。改为经由 `store` 注册选项交给槽系统
  创建句柄，在 `inject(actions)` 回调中绑定 actions 后完成首次同步；组件改读
  `useStore`，UI 语言以普通注入 observable 传入。

## 2.3.0

### Added

- **思考语言守卫（显示层，实验性）。** 客户端注册 `conversation.chat.reasoning.body`，
  展开思考时按语系占比检测原文：与目标语言明显不符（样本 ≥ 40 个字母且目标语系占比
  < 30%）时阻止显示，给出守卫提示与「仍要查看原文」按钮；合规、样本过短或选择「关闭」
  时照常经 `conversation.chat.reasoning.content` 渲染。「自动」的目标语言在浏览器侧按
  界面语言 → 已上报的 `systemLocale` → 英文 解析（宿主的 Intl/环境变量候选在浏览器
  不可见，DSHM 路径下两者一致）。
- **宿主侧违规检测与计数。** 宿主以 global 订阅观察 `agent/assistant-stream` 中每个已
  定稿的 reasoning 块，用与客户端相同的检测表判定违规；违规时经 `settings.update` 把
  计数合并写入设置命名空间新增的 volatile 字段 `violations`（默认 0），并记一条 warn
  日志。设置页「思考语言」显示累计违规步数。
- 生成层无法拦截模型输出（agent-loop 没有内容校验钩子）：守卫只作用于显示与统计。

### Changed

- **与官方「推理内容机器翻译」互斥。** `conversation.chat.reasoning.body` 为 single 槽，
  守卫与翻译插件的正文组件不能同时渲染（先注册者生效）。需要使用时只能二选一。
- 设置 schema 新增 volatile 字段 `violations`；客户端设置页镜像该字段并显示统计。
- 检测为语系级启发式：代码、术语按设计保留原文不会被误杀；拉丁语系内部
  （en/fr/de/es/pt）与简繁中文（同属 han）不做区分。

## 2.2.1

### Changed

- **「自动」改为实时跟随系统语言，无需重启应用。** 客户端不再只在页面启动时上报一次
  系统语言：改为每分钟定时重读 `__DSH_LOCALE__` 原生桥（去掉单次读取缓存）并在页面
  回到前台（`visibilitychange`）时立即重读，语言有变化才重写 `systemLocale` 字段；
  宿主侧去掉探测结果的进程级缓存，每次组装提示词重新探测。系统语言改变后，下一次
  模型调用即按新语言解析「自动」，指令与提醒都在当次调用生效。

## 2.2.0

### Added

- **设置页新增「关闭」选项（`off`）。** 选择列表末尾新增「关闭」（Off / Отключено /
  Désactivé / Aus / Desactivado / オフ / معطّل / Desativado，随界面语言本地化）：
  选中后插件不再注入任何思考语言指令——系统提示词小节与每步提醒均为空字符串，
  等同于在插件内部停用该功能，无需到插件管理器停用整个插件。`off` 不是目录语言，
  永远不会被系统语言解析命中；宿主解析器原样透传该值，指令与提醒构造器对其返回
  空字符串（与未知 id 的既有降级路径一致）。
- **`smoke-test.mjs` 覆盖 `off`。** 新增 off 的指令/提醒为空断言与 schema 末位
  off 无标签断言；九种 `lang.off` 文案进入冻结文案清单；目录一致性断言按
  `[auto, …语言, off]` 更新。类型声明同步导出 `THINKING_LANGUAGE_OFF`。

## 2.1.0

### Changed

- **同时支持 DSH 0.2.x 与 0.3.x。** `engines.dsh` 与 `dsh.compatibility.dsh`
  由单一 `^0.3.0-rc.2` 放宽为 `>=0.2.2-rc.1 <0.3.0-0 || ^0.3.0-rc.2`，
  `dshReleases` 补上 `0.2.3-alpha.3`。已对照 DSH 0.2.3-alpha.3 核心树核对：
  `systemPrompt.section/context`（`interpolate: false`）、`settings.describe()`
  volatile 表单暴露与 `configure({auto:false}, fiber)`、客户端
  `configForms.get/describe/whileServed`、`settings.section` 槽、
  `locale.register/bind`、`primitives.Menu` 均与当前用法一致；0.2.3-alpha.3
  核心树中没有 `WEB_SETTINGS_NAMESPACES` 白名单，设置命名空间通过
  `dsh-api-settings-controller` 的 `settings.describe()` 全量暴露，无需补丁。
- **客户端依赖补齐 `@deepseek-ai/dsh-client-ui-primitives`。** 客户端 bundle
  顶层直接 `require` 该模块，把它加入 `dsh.client.inject` 以保证模块行先到达。
- **依赖升到 `@deepseek-ai/schemastery ^3.18.4`**（首个带 `.volatile()` 装饰器的
  版本），并重新生成 `pnpm-lock.yaml`（原锁文件已过期，`pnpm install
  --frozen-lockfile` 会失败）。
- 文档同步：README 的安装命令改为 `github:yinghan-123/dsh-thinking-language`，
  兼容性与设置暴露补丁说明按 0.2.3-alpha.3 的实测结果改写。

### Fixed

- **修正与 2.0.5 文案不符的测试断言。** 短提醒 `[Thinking language] <母语短句>`
  不再包含语言自称（「Русский」），`smoke-test.mjs` 与 `cordis-check.mjs` 中相应
  断言改为检查俄语目标语言短语。
- **对齐类型声明与运行时导出。** `ThinkingLanguage` 补上 `directive`/`short`；
  `lib/types/index.d.ts` 移除运行时未导出的 `LOCALE_SETTINGS_NAMESPACE`/
  `LOCALE_PREFERENCE_FIELD`；客户端声明中未导出的内部常量改为非导出，避免
  ESM 导入时链接失败。

## 2.0.6-dsh0.3.1

### Fixed

- **修正 fork 的仓库元数据与安装说明仍指向上游。** `package.json` 的
  `repository` / `homepage` 原为 `qingmomo233/dsh-thinking-language`，
  中英文 README 的安装命令也仍写上游地址——照着 README 装会装到上游 2.0.1，
  而它因 `engines.dsh` 为 `>=0.2.2-rc.1 <0.3.0-0` 在 DSH 0.3.0 上会被整包跳过。
  现在元数据指向本仓库，安装命令改为
  `github:yinghan-123/dsh-thinking-language#compat-0.3.0`，并在 README 注明
  本分支与上游的差异。

## 2.0.5-dsh0.3.1

### Changed

- **精简提示词，消除重复。** 2.0.4 的强化把「最高优先级 / 从第一个推理 token 起 /
   禁止先英文思考再翻译」说了两遍——system prompt section 与每步 reminder 各一遍，
   且两段内部还有同义重复句。实测 zh-CN 下每轮要带 1984 字符（约 569 token），
   是上游原版（612 字符）的 3.2 倍，而同类插件的实测显示单纯加强措辞对模型服从率
   的提升有限，性价比不划算。本次改为：
  - system prompt section 保留全部有效约束，但每条只说一次（英文一句 + 母语强化句）；
  - 每步 reminder 改成一行短提醒（`[Thinking language] <母语短句>`），提醒越短越醒目，
    不再重复 section 的内容；
  - 语言目录新增 `short` 字段承载短提醒（10 种语言各一句母语短句）。
  同样的 zh-CN 下降到约 624 字符（约 199 token/轮），比 2.0.4 减少约 65%，
  约束一条未减。

## 2.0.4-dsh0.3.1

### Changed

- **参照同类插件继续强化提示词。** 系统提示与每步提醒现在把思考语言要求标为
  「最高优先级 / highest priority」，要求**从第一个推理 token 起**就使用所选语言，
  并明确「禁止先用其他语言思考再翻译」；允许保留原文的范围补充了 URL 与报错原文。
  各语言的 `directive` 强化句改为完整的母语要求句（如简体中文：「语言要求（强制，最高优先级）：
  从第一个字起，内部思考必须全程使用简体中文，禁止先英文思考再翻译……」）。
- 注册 system prompt section 与动态 context 时显式设置 `interpolate: false`，
  避免自然语言指令被宿主当作 `{{变量}}` 模板解析（参考同类插件的防御做法）。
- README 补充同类插件的实测结论与已知限制（提示词约束无法保证 100% 纯中文、
  提高措辞强度收益有限、高思考档位下的复读风险）。

## 2.0.3-dsh0.3.1

### Changed

- **强化思考语言提示。** `thinkingInstruction` 与每步 `thinkingReminder` 现在明确要求：
  推理的每一句（计划、工具调用理由、结果解读、错误处理与自我检查）都必须用所选语言书写；
  即使用户消息、工具输出、代码、日志或网页是其他语言也一样；代码、标识符、文件路径、命令与
  技术术语可保留原文，其余推理句子不得混用其他语言；发现切换语言要立即改回。
  两种提示最后都会附一句用目标语言书写的强化句（语言目录新增 `directive` 字段）。
  注意这仍是提示词层面的软约束，不能保证模型 100% 遵守。

## 2.0.2-dsh0.3.1

### Fixed

- **`auto`（跟随系统）在 DSHM 上真正使用设备系统语言。** Host 进程的
  `Intl`/环境变量不一定反映设备系统语言，而浏览器侧才拿得到真实值。本次把
  `systemLocale` 链路补回并适配到上游 2.0.1 的代码：客户端启动时优先读取
  DSHM 注入的 `__DSH_LOCALE__`（回退 `navigator.languages`），把首个合法
  locale 写入 volatile 字段 `systemLocale`；Host 侧 `apply()` 读取该 live
  reference，并在 `auto` 解析时按「已存 UI 语言偏好 → 客户端上报的
  systemLocale → Host 自身探测 → 英文」的顺序匹配。配置 schema 现在同时
  声明 `language` 与 `systemLocale` 两个 volatile 字段。

## 2.0.2-dsh0.3.0

### Changed

- **适配 DSH 0.3.0-rc.2。** 源码沿用上游 2.0.1，仅更新版本声明：
  `engines.dsh` 与 `dsh.compatibility.dsh` 由 `>=0.2.2-rc.1 <0.3.0-0`
  改为 `^0.3.0-rc.2`，`dshReleases` 标记 `0.3.0-rc.2` 兼容。
- 已对照 0.3.0-rc.2 的升级指南与运行中的包源码核对插件实际使用的接口：
  `settings` 服务（导出 `Config` 的 volatile 字段、`settings.configure`）、
  `systemPrompt.section/context`、客户端 `configForms`、`settings.section`
  槽位（含 `store` / `label` thunk / `locale` / `inject`）均仍存在；
  React 19、客户端包 `/client` 写法（浏览器端仍兼容包根 require）与
  `useTheme` 标准 prop 变更不影响本插件（它只用 `createElement`/`useState`）。

## 2.0.1

下拉选择框改为 **DeepSeek Harness 原生控件**，并完成浅色 / 深色主题适配。

### 变更

- **选择器改用 Harness 的 `Menu` 原语。** 设置页现在与内置「设置 → 通用 → 语言」行
  完全一致：`button.dshtl_selector`（左侧当前语言 + 右侧 `IconChevronDownOutlineRegular`）
  作为锚点，点击后由 `@deepseek-ai/dsh-client-ui-primitives` 的 `Menu` 渲染弹层
  （`align: "end"`、`portal: true`、选中态与键盘/焦点行为均由 shell 提供），
  不再使用原生 `<select>`。
- **浅色 / 深色主题跟随。** pill 使用与 `LanguageRow` 相同的 token：
  `--dsw-alias-bg-module-platform`（底色）、`--dsw-alias-label-primary`（文字）、
  `--dsw-alias-interactive-bg-hover`（hover）、`--dsw-radius-md`（圆角）；
  弹层配色、阴影与选中勾选由 shell 的 `Menu` 负责，因此切换主题时无需任何插件代码。
- **修正 2.0.0 的判断。** 0.2.2 并未移除 `@deepseek-ai/dsh-client-ui-primitives`：
  宿主自带的 `dsh-client-locale`、`dsh-client-ui-settings-general` 等客户端包都
  直接 require 它（由 web shell 提供）。本轮恢复对它的使用，控件规格直接对照
  `dsh-client-locale/lib/client.js` 的 `LanguageRow` 与它的 `LanguageRow.module.css`。

### 修复

- 选择器 pill 的尺寸与内置行对齐：高度 36px、`gap: 12px`、`padding: 0 14px`、
  圆角 `--dsw-radius-md`（原实现为 18px 圆角和自绘 SVG，看起来略偏圆、图标偏小）。

### 测试

- `smoke-test.mjs` 的 client 部分改为断言 `primitives.Menu` 的锚点、`selectedId`、
  `align` / `portal`、chevron 图标来源，以及 pill 的 token 规格；
  `cordis-check.mjs` 的 client stub 同步提供 primitives。两套测试均通过。

## 2.0.0

适配 **DSH 0.2.2-rc.1**（不再兼容 0.1.x），并修复「跟随系统」在中文系统上误判为英文的问题。

### 破坏性变更

- **仅支持 DSH 0.2.2-rc.1 及同系列版本。** `package.json` 新增
  `engines.dsh: ">=0.2.2-rc.1 <0.3.0-0"`；Harness 的兼容性校验在存在该字段时只读它，
  不再看 `peerDependencies`，因此旧版 DSH（含 0.1.x、0.2.0）会跳过本插件并在日志中写
  `is incompatible with dsh …`。
- **移除 `@deepseek-ai/dsh-client-ui-primitives` 依赖。** 该包在 0.2.2 已不存在；
  设置页改为插件自带的原生 `<select>` 与内联 chevron SVG，外观（pill、间距、hover、
  焦点环）与原先一致，不再 require 任何 Harness 客户端包。

### 修复

- **「跟随系统（自动）」在中文系统上回退英文。** 之前只读取设置文档里的
  `locale.preference`，而该字段**只有用户显式在「设置 → 通用 → 语言」里选过**才存在，
  于是候选列表里只剩 `undefined` 与 `"en"`，中文系统也落到英文。现在按序解析：
  已存储的界面语言偏好 → 调用方提供的系统语言 → **宿主检测到的操作系统区域**
  （`Intl.DateTimeFormat().resolvedOptions().locale`，再叠加
  `LC_ALL` / `LC_MESSAGES` / `LANG` / `LANGUAGE`）→ 英文。
  `zh`、`zh-Hans`、`zh-CN` 映射简体中文，`zh-Hant`、`zh-TW`、`zh-HK`、`zh-MO` 映射
  繁体中文；`C` / `POSIX`、未知标签才回退英文。
- 语言标签匹配更健壮：忽略扩展子标签（`zh-CN-u-nu-hanidec`）、POSIX 修饰
  （`de_DE.UTF-8@euro`）与大小写/下划线差异；`normalizeLocale` 统一清洗。
- 同一轮提示词组装的 section 与 reminder 现在**只读取一次**语言偏好
  （`resolveLanguagePreference`），避免两次求值之间设置变动造成指令与提醒语言不一致。

### 新增

- **插件图标 `dshlatking.png`。** 351×351 方图（142 KB，低于 Harness 的 256 KiB 上限），
  通过 `exports["./icon"]` 暴露，插件管理与设置界面都会显示。
- **`locale/en.json`、`locale/zh.json`。** 提供插件管理器的标题与说明；
  这两个文件在插件**未启用**时也会被读取，因此不再依赖 `package.json` 的 name 兜底。
- `exports` 增加 `./locale/*.json` 与 `./icon`；`files` 补上 `dshlatking.png` 与
  `locale/`，保证从 git 安装时资源不丢。

### 变更

- `lib/client.js`：去掉对 primitives 的探测与回退分支，选择器改由插件自己的
  `span.dshtl_select > select.dshtl_selector + svg.dshtl_chevron` 组成；
  写入逻辑（`auto` → `unset`，其余 → `set`）与 `thinking-language` 命名空间保持不变。
- `lib/index.js`：宿主侧缓存一次系统语言检测结果（`detectedSystemLocales`），
  提示词 section（order 85）与 reminder（order 1000）仍是函数式 `text`，
  每次组装提示词时求值。
- 测试同步更新：固定 `Intl` 与清空 `LC_*`/`LANG`，新增系统语言探测、中文端到端
  注入、清单元数据（`engines.dsh`、`exports["./icon"]`、图标尺寸与体积、locale 文件）
  等断言；`smoke-test.mjs` 与 `cordis-check.mjs` 全部通过。

## 1.5.2

### Changed

- **The page is one row.** The title and its hint now sit on the left of the
  selector instead of stacked above it, so 设置 → 思考语言 reads exactly like the
  built-in Language / Permission rows (`.dshtl_row` / `.dshtl_rowText` /
  `.dshtl_title` / `.dshtl_desc` replace the page-wide heading, intro and field
  rules). Pure client change: refresh the window to pick up the new bundle.

## 1.5.1

### Fixed

- **The settings page really appears on every install now.** DSH 0.2.x serves a
  settings namespace only when the plugin's exported `Config` declares a
  volatile field (`volatileForm()`), and applies a write in place only when the
  running config holds a
  [cosmokit](https://www.npmjs.com/package/@deepseek-ai/cosmokit) reference
  (`volatileEntries()` / `updateVolatile()`). Both used to depend on the
  installed schemastery having the `.volatile()` decorator (3.18.4), so a
  profile whose lockfile had pinned an older 3.18.x got neither: the namespace
  was never served, `settings/describe` never listed it, and the page stayed
  invisible with no error anywhere. The field is now marked volatile directly
  and resolved into a reference built on cosmokit's shared `Symbol.for`
  protocol, so any 3.18.x schemastery works; a schemastery that does have the
  decorator keeps its own reference, which passes through untouched. The
  dependency range stays `^3.18.1` on purpose — nothing to fetch, nothing to
  fail.
- Covered by two new smoke-test checks plus a decorator-less schema scenario
  (the decorator is hidden for one import, reproducing the old install), and
  verified against the actual 3.18.2 copy that a stale profile lockfile had
  installed: `volatileForm(Config)` is served, `isVolatilePath()` allows the
  field, `plainConfig()` unwraps it for the UI, and the Loader's in-place
  update reaches the prompt surfaces.

## 1.5.0

### Changed

- **The picker is a settings page of its own.** Settings → **思考语言 / Thinking
  language** (a `settings.section` entry, order 25) replaces the row that used
  to sit under Settings → General. The shell renders a section cell with no
  label of its own, so the page draws its own heading, hint and selector — the
  same pill the built-in Language / Permission rows use. The nav label is bound
  through the entry's `locale` face (the existing `title` key), and the entry
  keeps the same store, `inject` write face and namespace, so nothing about the
  read/write path changed.
- The plugin's general-section footprint is gone: no `settings.general.item`
  registration, no row markup, and the CSS block is renamed
  `dsh-thinking-language/page.css` (`dshtl_page` / `dshtl_heading` /
  `dshtl_intro` / `dshtl_field` / `dshtl_selector` / `dshtl_chevron`).

  Both suites cover the new surface: the section registration and its
  dictionary-bound label, the page's own heading/intro/selector tree, the
  active-language label inside the pill, and the deferred "no settings
  transport" warning.

## 1.4.3

### Fixed

- **The settings row is served on dsh 0.2.x at last.** 1.4.2 fixed the browser
  transport, but the row still could not appear, because the *host* half never
  made `thinking-language` a settings namespace: 0.2.x dropped
  `settings.register(ns, schema)` (the call threw, was logged, and was
  swallowed), and it derives the served namespace list from the profile's
  plugin entries instead — keyed by the entry id, with the schema taken from
  the plugin's own exported `Config`, and **only for entries that declare a
  volatile field** (`volatileForm()`). An unmarked schema is a namespace the
  Settings UI can neither list nor write, which is exactly why the row stayed
  invisible however correct the client was.

  The field is now marked `.volatile()` (feature-detected, so a harness whose
  schemastery predates the decorator keeps the 0.1.x `register()` path), and
  `apply` declares the instance's page policy through
  `settings.configure({ auto: false }, ctx.fiber)` the way the built-in locale
  plugin does — the namespace draws its own row instead of an auto-generated
  page.

  The preference read follows the same split: the registered namespace scope on
  0.1.x, and this plugin's own resolved config on 0.2.x, where a volatile field
  is a `createVolatile()` reference the owning runtime updates in place — so a
  language switch still needs no restart. `auto` resolves the system locale
  through `settings.describe()` on 0.2.x, which no longer exposes `get(ns)`.

  Covered by new checks in both suites: the schema's volatile marker, a live
  field reference, a plain config section, a `describe()` projection, and a
  0.2.x `apply` that must claim the row policy once, for its own fiber, while
  the instruction follows the live reference.

## 1.4.2

### Fixed

- **The settings row now appears on dsh 0.2.x.** The 1.4.1 chevron fix was real
  but unreachable: the row was still waiting for the `settingsScope` service,
  which dsh 0.2.x renamed to `configForms` (a scan of the shipped core finds the
  old name in 104 files of the 0.1.x runtime and in **none** of the 0.2.0-rc.2
  tree). A `ctx.inject` branch waiting for a service that no longer exists never
  runs and never fails, so nothing registered, nothing was logged as an error,
  and the setting was simply absent from an otherwise healthy Settings panel.

  The plugin now installs a branch per transport generation and mounts the row
  through whichever one the harness serves: `configForms` on 0.2.x, where the
  form is fetched per namespace and the row is registered while
  `whileServed([...])` reports the Host serving it; the legacy `settingsScope`
  (form bound per namespace) before that. A harness serves exactly one
  generation, so the mount is latched and the row can never register twice. The
  availability warning after boot now distinguishes "no transport at all", "no
  `locale`", and "transport present but the row never mounted".

  Both suites cover the split: `smoke-test.mjs` exercises every generation with
  a hand-built schema (proving the catalog is read through the `configForms`
  describe *mirror*, not the fallback table), and `cordis-check.mjs` boots the
  real container against `configForms` to keep the late-`locale` guard.

## 1.4.1

### Fixed

- **The settings row disappeared on dsh 0.2.x — the real cause of "installed but
  not showing".** The row asked the primitives package for
  `IconChevronDownOutline14`. dsh 0.1.x named its icons by size, dsh 0.2.x names
  them by weight, so on 0.2.x that lookup was `undefined` and the row rendered
  `undefined` as a component. React then throws *while rendering* ("Element type
  is invalid… expected a string or a class/function but got: undefined"), the
  slot renderer drops the row, and the setting vanishes from an otherwise
  perfectly healthy Settings panel — no plugin error, no failed fiber, nothing
  in the UI to point at it.

  The chevron is now resolved through the names the shipped packages actually
  use, newest first (`IconChevronDownOutlineRegular` → `IconChevronDownOutline`
  → `IconChevronDownOutline14`), and an absent icon degrades to no icon instead
  of a failed row. `smoke-test.mjs` now fails when the bundle names a primitives
  export outside that tolerated set, so the next rename cannot repeat this.

## 1.4.0

### Removed

- **The `/thinking-language` chat command.** The Settings → General row is the
  only surface now: the command duplicated it and was rarely used. Gone with it
  are its pure helpers (`describeLanguage`, `usageLine`, `parseCommandArgument`)
  from `lib/languages.js`, the host's `commands` injection branch, the exported
  type declarations, and both suites' command coverage.

### Changed

- The host entry no longer acquires the `commands` service, so one less
  degradation path is needed. Reads and writes still go through the same
  `thinking-language` namespace, and the stored value is untouched.
- **The catalog is down to ten entries**: `zh-CN`, `zh-TW`, `en`, `ru`, `fr`,
  `de`, `es`, `ar`, `pt`, `ja` (plus `auto`). Italian, Korean, Hindi, Turkish,
  Vietnamese, Thai, Polish, Ukrainian, Dutch, Swedish, Indonesian and Czech are
  gone from the picker and the settings schema. A session that stored one of the
  removed ids keeps the value verbatim (the plugin never rewrites user data) and
  simply produces no thinking instruction, exactly like any other unknown id.
- The row's own dictionaries now match that set: Arabic and Portuguese were
  added, Korean removed.

## 1.3.0

Desktop-app (dsh 0.2.0-rc.2) alignment. No settings migration: the
`thinking-language` namespace, its `language` field, the plugin name and the
`/thinking-language` command are unchanged.

### Fixed

- **The settings row could be dropped silently.** The browser half aborted its
  whole `apply` — logging "the platform UI primitives module is unavailable;
  the settings row is disabled" — whenever `@deepseek-ai/dsh-client-ui-primitives`
  was absent from the harness's static module table. A missing row is
  indistinguishable from "the plugin is not installed". The row is now always
  registered: when the primitives module (or just its `Menu`) is unavailable it
  falls back to a native `<select>` built from the React seat the slot renderer
  already owns, so the preference stays reachable on every harness generation.

### Changed

- `dsh.client` now follows the shape the shipped client plugins actually use:
  `inject` names the **package rows** whose services the row waits for
  (`@deepseek-ai/dsh-client-locale` for `locale`,
  `@deepseek-ai/dsh-client-ui-settings` for `settingsScope`,
  `@deepseek-ai/dsh-client-ui-settings-general` for the
  `settings.general.item` slot) so the module graph orders them before this
  row.
- Dropped the non-standard `dsh.client.external` array (`react` and
  `@deepseek-ai/dsh-client-ui-primitives` are platform **seed words**, not
  graph rows, so the array could never add an edge) and the `immediately: true`
  bootstrap-tier flag, which is reserved for bundles that must activate before
  the shell's own providers (this row consumes them instead).
- Added `dsh.compatibility` (`dsh` range plus a per-release `dshReleases`
  table) so the desktop app's and the CLI's compatibility gates can accept the
  release instead of skipping the bundle.
- `exports` now publishes `./cordis.patch.yml`, matching `dsh-base` and the
  other published bundles.
- The `@deepseek-ai/dsh-client-ui-primitives` peer range is bounded
  (`>=0.1.0-rc.5 <0.3.0-0`) so a future 0.3.x generation is not silently
  claimed as compatible.

## 1.2.0

Compatibility-focused refactor. No settings migration is required: the
`thinking-language` namespace, its `language` field, its stored values, the
plugin name (`thinking-language`), and the `/thinking-language` command all
keep working exactly as before.

### Fixed

- **The settings row rendered its raw keys (`title`, `hint`, `lang.auto`).**
  A regression introduced while making the browser half's service set optional:
  the dictionaries were registered behind a one-shot `ctx.get("locale")` check
  while the plugin only requires `slots`. `slots` becomes available before
  `settingsScope`, so apply could run while the locale plugin was still
  starting, the check found nothing, and the registration was skipped for the
  whole session — the renderer's `t` seat then fell back to the key itself. The
  dictionaries now register on a `ctx.inject(["locale"])` branch that **waits**
  for the service, and the row waits for it as well (the slot renderer treats a
  declared `locale` namespace with no installed locale face as a fatal assembly
  error). `cordis-check.mjs` reproduces the late-locale boot and fails if the
  registration stops waiting.
- **"Follow the system (auto)" only knew about English.** Every locale except
  `en` — including `zh-TW`, `ja`, `ko`, and `de` — resolved to Simplified
  Chinese. The locale tag is now matched hierarchically over the whole catalog
  (exact id → region → language), with the Chinese entries decided by
  script/region (`zh`/`zh-Hans`/`zh-CN` → Simplified,
  `zh-Hant`/`zh-TW`/`zh-HK`/`zh-MO` → Traditional), and an unrecognised locale
  falls back to English, matching the shell locale plugin's own fallback.
- **The schema default was applied on every write.** Selecting "auto" now
  clears the stored field (leaving the schema default in charge) instead of
  writing the literal `"auto"`.
- **The `auto` command reply is byte-identical.** `describeLanguage` still
  answers `auto (follow the system)`.
- **No user-visible copy changed.** The row's hint and the usage step still
  describe the system-prompt instruction, which is evaluated per prompt assembly
  and therefore applies to new sessions. A separately registered prompt context
  additionally restates the choice on every model call, but the copy was left
  untouched rather than "corrected" — see *Unchanged* below.

### Compatibility

- **Host**: each service is acquired through its own `ctx.inject` branch, so a
  harness without `commands` (or without `systemPrompt`) keeps the other
  surfaces. A refused `settings.register()` is logged once and the plugin keeps
  working through the settings service.
- **Reads** accept both handle shapes (`settings.get(ns)` and the namespace
  scope `settings.register()` returns) and treat any refusal as "absent"
  instead of throwing; a malformed stored section degrades to `auto`.
- **Browser bundle**: hard-requires only `slots`. The platform UI primitives
  module and React are resolved through a tolerant `require` helper, so a
  bundle never dies at materialization on a missing seed word; without
  `settingsScope` the row is skipped and reported once after boot; without
  `locale` the row uses its own copy.
- **No React peer dependency**: elements are built with the platform
  `React.createElement` when available, so `react/jsx-runtime` is no longer
  required by the bundle.
- **The picker can no longer drift from the host catalog**: the settings schema
  carries a label per enum value (the endonym, e.g. `简体中文`) and the row
  derives its entries from `settingsScope.describe()`, with a bundled fallback
  and a test that fails on drift. The rendered labels are byte-for-byte what
  the hard-coded table used to show.
- `settings.register()` failures, `describe()` failures, refused writes, and a
  missing settings transport are now reported through the harness logger.
- `scripts/patch-apiproxy.mjs` is a **dry run by default** (`--write` to
  apply), backs the file up before editing, and reports "exposure is automatic"
  on harnesses that no longer carry the `WEB_SETTINGS_NAMESPACES` allowlist
  (DSH ≥ 0.2.6).

### Added

- `lib/languages.js`: the pure core (catalog, locale matching, instruction and
  reminder copy, command parsing) — no cordis and no browser globals, so it is
  directly unit-testable.
- Command arguments accept unique prefixes (`/thinking-language japan`).
- `smoke-test.mjs` now covers the locale matrix, both settings-handle shapes, a
  refused registration, the client bundle's degradation paths, and host/client
  catalog drift.

### Changed

- `lib/types/*.d.ts` describe the full exported surface.
- The package declares `npm test`, and `@deepseek-ai/cordis` is a devDependency,
  so a fresh `pnpm install` is enough to run the checks.
- The READMEs no longer embed a machine-specific absolute path in the local
  install example; they use a `<plugin-dir>` placeholder instead.

### Unchanged (deliberately)

- Every user-visible string: the row's title/hint and the `lang.auto` label in
  all eight dictionaries, and the endonym shown for each entry in the dropdown.
  This release only touches compatibility, robustness, and the `auto` locale
  mapping.

## 1.1.0

- Renamed the package from `dsh-plugin-thinking-language` to
  `dsh-thinking-language`.
- Made the browser bundle independent of `@deepseek-ai/dsh-client-store` by
  inlining the small `defineStore` shim it needs.

## 1.0.0

- First release: settings row, system-prompt instruction, per-step reminder,
  and the `/thinking-language` command.
