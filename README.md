<div align="center">

🌐 **简体中文** | [English](README.en.md)

</div>

# dsh-thinking-language

一个 DeepSeek Harness 插件，用于切换智能体**思考过程（推理 / 链式思考）的语言**。
支持中文（简/繁）、英文、俄语、法语、德语、西班牙语、阿拉伯语、葡萄牙语、日语，
也可选择「跟随系统（自动）」——让思考语言跟随系统语言，或「关闭」——完全不注入
思考语言指令。

## 功能

- **独立设置页** — 设置 → **思考语言** 是一个独立页面，页内只有一行：左侧标题与说明，
  右侧一个选择列表（选择 pill + 下拉菜单），与内置「语言」「权限预设」行同款。
- **原生下拉框与主题** — 下拉弹层直接使用 Harness 的 `Menu` 原语（与内置「语言」行
  同一个组件），选中态、键盘操作、弹层配色以及浅色 / 深色主题切换都由 shell 提供；
  pill 则复用内置行的 `--dsw-alias-*` token，不需要插件自己维护颜色。
- **系统提示词注入** — 选择语言后，插件会向系统提示词注入一条指令，要求模型用该语言
  书写内部推理过程。指令把该要求标为**最高优先级**，要求从第一个推理 token 起就用所选语言，
  覆盖分析、计划、工具调用理由、结果解读、错误处理与自我检查——即使工具结果、代码、日志或网页
  是其他语言；禁止先用其他语言思考再翻译；代码、标识符、路径、命令、URL、报错原文和技术术语
  保留原文。指令末尾还会附一句用目标语言书写的强化句。选择「跟随系统（自动）」时，插件按下面的顺序确定语言：
  设置 → 通用 → 语言里**明确选过**的界面语言 → 浏览器/设备上报的系统语言
  （DSHM 的 `__DSH_LOCALE__` 原生桥优先，回退 `navigator.languages`；即
  `systemLocale` 字段）→ 宿主探测的操作系统区域（宿主 `Intl` 与
  `LC_ALL` / `LC_MESSAGES` / `LANG` / `LANGUAGE` 环境变量）→ 英文。
  系统语言不是只在启动时读一次：客户端每分钟重读一次原生桥、并在页面回到前台时
  立即重读，因此**运行期间更改系统语言也无需重启**，下一次模型调用即按新语言解析「自动」。
  指令在每次组装提示词时求值，并且**每次模型调用前**都会追加一条动态提醒
  （`app:thinking-language-reminder`），因此新会话立即生效，旧会话也会从下一步起收到提醒。
  提醒刻意保持**一行短句**（`[Thinking language] <母语短句>`）：内容与系统提示重复没有收益，
  短提醒反而更醒目；同时把每轮的提示词开销压到与上游原版相当
  （zh-CN 约 612 字符 / 约 189 token 每轮）。
  两个提示注册都显式设置 `interpolate: false`，指令文本不会被宿主当成 `{{变量}}` 模板解析。
- **「关闭」选项** — 选择列表末尾的「关闭」让插件完全不注入思考语言指令：系统提示词
  小节与每步提醒均为空，等同于在插件内部停用该功能（插件本身保持启用，设置页随时
  可切回）。`off` 不是目录语言，永远不会被系统语言解析命中。
- **思考语言守卫（实验性）** — 展开思考时按语系占比检测原文：与目标语言明显不符时
  阻止显示，提供「仍要查看原文」按钮；合规思考照常显示。宿主同时统计违规步数
  （设置页显示累计计数）。检测到违规后，该会话下一次模型调用的提醒会切换为纠正
  文案，要求模型必须使用目标语言；恢复合规后自动切回。检测阈值可在设置页「守卫阈值」行调整（目标语系占比与最少字母数，含恢复默认按钮）——代码技术内容多的思考调低占比即可放宽。守卫可在设置页单独开关
  （「语言守卫」行）：关闭后只保留提示词注入，不再拦截、计数与纠正。注意：守卫占用 `conversation.chat.reasoning.body` 单一槽位，
  与官方「推理内容机器翻译」插件互斥，只建议启用其一；守卫只作用于显示层，生成层
  无法拦截模型输出。

设置存储于标准用户设置文档的 `thinking-language` 命名空间，重启后仍保留。

> 注意：该设置只影响模型的内部思考/链式思考，**不会改变**给用户的最终回答语言。
> 这些约束仍是提示词层面的软约束，不能保证模型 100% 遵守；模型偶尔仍可能用其他语言书写思考。

### 已知限制（参考同类插件的实测）

- 提示词层面做不到 100% 纯中文：代码、标识符、路径、命令、报错原文、URL 与技术术语会保留原文，
  思维链中夹有英文术语属于正常现象。
- 同类插件（如 yingjian666/dsh-zh-thinking）的实测表明，把「必须」改成「务必」「严禁」并不会
  明显提高模型服从率。因此本插件只把每条约束说一次（系统提示里英文一句 + 母语强化句，
  每步提醒一行母语短句），不再用重复措辞堆强度——重复只会多花 token，不会提高服从率。
  即便如此，模型是否遵守仍不在插件的控制范围内。
- 在长会话、思考档位较高（`reasoningEffort: high` / `max`）时，强制某种语言思考可能让模型已有的
  复读或空完成问题更容易以该语言的短句形式出现（同类插件统计，非本插件特有）。遇到时建议降低
  思考档位或开新会话；本插件不参与生成，无法修复模型侧的问题。

## 支持的语言

`auto`（跟随系统） · `zh-CN` 简体中文 · `zh-TW` 繁體中文 · `en` English ·
`ru` Русский · `fr` Français · `de` Deutsch · `es` Español · `ar` العربية ·
`pt` Português · `ja` 日本語 · `off`（关闭）

「自动」按语言标签逐级匹配：精确 id → 地区变体 → 语言代码。因此 `en-US` → 英文、
`ja` → 日语、`de-AT` → 德语；中文按**字体/地区**判定：`zh`、`zh-Hans`、`zh-CN` → 简体，
`zh-Hant`、`zh-TW`、`zh-HK`、`zh-MO` → 繁体。标签后的扩展子标签（如
`zh-CN-u-nu-hanidec`）与 POSIX 修饰（`de_DE.UTF-8@euro`）会被忽略；`C` / `POSIX`
视为「未指定」。无法识别的语言才回退到英文（与界面语言插件的兜底一致）。`off` 不参与任何语言匹配，只在用户显式选择时生效。

## 安装

插件要装进**你实际在用的那个 Harness 主目录**（用 `DSH_HOME` / `DSH_PROFILE` 确认）。

**命令行（从 GitHub 安装，推荐）：**

```bash
dsh plugin --profile web add github:yinghan-123/dsh-thinking-language
```

> 本仓库是 [上游 qingmomo233/dsh-thinking-language](https://github.com/qingmomo233/dsh-thinking-language)
> 的适配分支。上游 2.0.1 的版本声明 `>=0.2.2-rc.1 <0.3.0-0` 在 DSH 0.3.0 上会被判定不兼容
> 而整包跳过；本仓库 2.1.0 起同时接受 0.2.x 与 0.3.x，2.7.0 起追加 DSH 0.4.0 线
> （`>=0.2.2-rc.1 <0.3.0-0 || ^0.3.0-rc.2 || ^0.4.0-rc.1`），补齐了 DSHM 的系统语言上报链路，
> 并强化了思考语言提示。

也可装本地源码目录：`dsh plugin --profile web add <插件目录>`（pnpm 在配置目录下解析，
请给出插件目录本身）。

**桌面版：** 用应用内的插件市场安装，只接受 `github:owner/repo[#sha]`。
桌面版主目录由应用自己管理，`dsh --profile …` 会被拒绝
（`profile "desktop" is managed exclusively by the Electron application`）。

装完**必须重启 Harness**（桌面版完全退出后重新打开）。客户端模块图是在渲染页面时
写进 `index.html` 的，只刷新页面不会把新插件送进已经打开的页面。

> **不显示时先看日志里有没有 `skipping profile bundle`：**
> 包名残留旧名（v1.1 起由 `dsh-plugin-thinking-language` 改为 `dsh-thinking-language`）
> 会被整包跳过，先 `dsh plugin --profile web remove dsh-plugin-thinking-language` 再装；
> `engines.dsh` 与当前运行的 DSH 版本不匹配同样会被跳过，日志会写
> `is incompatible with dsh …`。2.1.0 版起 `engines.dsh` 为
> `>=0.2.2-rc.1 <0.3.0-0 || ^0.3.0-rc.2`，同时覆盖 0.2.x 与 0.3.x；
> 2.7.0 版起追加 `|| ^0.4.0-rc.1`，覆盖 DSH 0.4.0 线；
> 更早的 2.0.5/2.0.6 只接受 `^0.3.0-rc.2`，在 0.2.3 上会被跳过。

### 关于设置暴露补丁（仅带旧 apiproxy 的版本需要）

DSH 0.2.3-alpha.3 及更新版本由 `dsh-api-settings-controller` 通过
`settings.describe()` 暴露**全部**已注册的设置命名空间，实测核心树中没有
`WEB_SETTINGS_NAMESPACES` 之类的白名单，因此 **0.2.3-alpha.3 与 0.3.x 无需任何补丁**。

只有在仍携带 `dsh-host-apiproxy` 并且硬编码了 `WEB_SETTINGS_NAMESPACES` 的更早
0.2.x 构建上，才需要把 `thinking-language` 加入白名单，否则设置页能显示但无法保存
（浏览器收到 `settings-not-exposed`）。脚本会先**检测**白名单是否存在：

```bash
node scripts/patch-apiproxy.mjs          # 预演：只检测并报告，不修改任何文件
node scripts/patch-apiproxy.mjs --write  # 确认需要后再写入（会先备份 .dsh-thinking-language.bak）
```

## 使用方法

1. 打开**设置**（齿轮图标）→ 左侧导航中的**思考语言**。
2. 在该页选择语言（选择「跟随系统（自动）」即使用系统界面语言；选择「关闭」则不注入任何思考语言指令）。
3. 开启**新会话**——其思考过程将使用所选语言书写。

## 兼容性

2.7.0 版支持 **DSH 0.2.x、0.3.x 与 0.4.0**，通过 `package.json` 的
`engines.dsh`（`>=0.2.2-rc.1 <0.3.0-0 || ^0.3.0-rc.2 || ^0.4.0-rc.1`）声明；源码取自上游 2.0.1。
宿主与客户端接口已逐项对照 **DSH 0.2.3-alpha.3**（含 DSHM `0.2.3-alpha.3+dshm.28`）
与 **DSH 0.4.0-rc.1**（含 DSHM `0.4.0-rc.1+dshm.53`）核心树核对：
`systemPrompt.section/context`（支持 `interpolate: false`）、
`settings.describe()` 的 volatile 表单暴露与 `configure({auto:false}, fiber)`、
客户端 `configForms.get/describe/whileServed`、`settings.section` 槽
（0.4.0 为 section 组件新增 owner `close`，属增量参数）、
`locale.register/bind` 与 `primitives.Menu`/`IconChevronDownOutlineRegular` 均与当前用法一致——
0.4.0 上只需放宽版本声明，运行时 JS 无改动。
插件图标通过 `exports["./icon"]` 暴露，插件管理器的标题/说明来自 `exports` 出来的
`locale/{en,zh}.json`，因此**未启用**该插件时也能正确显示。

插件在以下方向做过兼容性处理，缺少某个服务或依赖时**降级**而不是整体失效：

| 场景 | 行为 |
| --- | --- |
| Harness 没有 `systemPrompt` | 设置命名空间仍可用 |
| Harness 不支持该设置通道（没有 `settings` 服务 / 拒绝注册） | 记录一次警告，提示词功能照常 |
| Harness 无设置通道（`configForms` / `settingsScope`） | 跳过设置页并在启动后记录一次警告 |
| Harness 未提供 `locale` 服务 | 设置页使用内置文案（`lang.auto` 等）而非崩溃 |
| `describe()` 不可用或 schema 结构不同 | 选择列表回退到内置语言表 |
| 设置文档被手工改坏（非对象、非字符串） | 视为 `auto`，不抛错，也不覆盖用户数据 |
| 系统语言标签无法识别 | 回退英文（与界面语言插件兜底一致） |
| 系统界面语言未显式设置过 | 读取操作系统区域，不再一律回退英文 |

宿主端与浏览器端共享同一份语言目录：设置页的候选项由**宿主注册的 schema** 推导
（每个枚举值附带 `简体中文` 形式的母语名标签，与原来的显示一致），浏览器端只保留一份
兜底副本，`smoke-test.mjs` 会在两者不一致时失败。

## 实现结构

| 部分 | 文件 | 作用 |
| --- | --- | --- |
| 纯逻辑核心 | `lib/languages.js` | 语言目录、系统语言标签匹配、指令与提醒文案（无 cordis / 无浏览器依赖，可直接单测） |
| 服务端入口 | `lib/index.js` | 注册 `thinking-language` 设置命名空间与 `app:thinking-language` 系统提示词小节（顺序 85） |
| 浏览器端 | `lib/client.js` | 向 `settings.section` 槽注册独立的「思考语言」设置页；通过客户端设置作用域读写同一命名空间 |
| 插件元数据 | `locale/en.json`、`locale/zh.json` | 插件管理器的标题与说明（未启用插件时也会读取） |
| 插件图标 | `dshlatking.png` | 351×351 方图，经 `exports["./icon"]` 暴露 |
| Bundle 补丁 | `cordis.patch.yml` | 把插件行插入组合后的配置树 |
| 测试 | `smoke-test.mjs` | 宿主注册、语言匹配矩阵、读写句柄兼容、浏览器 bundle 漂移与降级路径、UI 文案锁定 |

```bash
pnpm install   # 安装测试依赖（@deepseek-ai/cordis、@deepseek-ai/schemastery）
npm test       # smoke-test.mjs + cordis-check.mjs
```

两端共享 `thinking-language` 命名空间，任一处修改都会同步到另一处。
