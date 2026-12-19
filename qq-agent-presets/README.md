# qq-agent-presets

> 更新记录见 [CHANGELOG.md](CHANGELOG.md)；许可与版权见 [LICENSE](LICENSE)。

qq-bridge 的 **DSH agent preset bundle**。它把 `qq-chat`（一代）和 `qq-chat-v2`（二代仿真）两个 QQ 聊天 agent preset 装进 DSH profile，并带上两代预设共用的工具面守卫、六分区控制面板，以及主人私聊可用的受限电脑操作。

## 一句话

QQ 小号接入 DeepSeek Harness：安装 `qq-chat` / `qq-chat-v2` 两代 QQ 聊天 agent preset，并提供六分区控制面板（概览、聊天、小窝、内容、电脑、设置）。电脑分区与主人私聊工具支持看屏幕、截图、列桌面、预览并整理桌面、撤销整理和打开常用文件夹；所有本地操作只对主人私聊开放，先预览、可撤销，不调用模型。

## 一、包含什么

```text
qq-bridge（桥接进程）
   └─ session/create 时指定 preset: qq-chat-v2
        └─ DSH 按本 bundle 的 patch 装出一个 preset
             ├─ persona          ← 仿真提示词（怎么干活）
             ├─ tool-web / -ask-user / -todo
             ├─ qq-tool-restrict ← 本包：把工具面锁到白名单
             └─ compaction
```

- 两个 preset：`qq-chat` 保留给人设/兼容；`qq-chat-v2` 是 QQ 仿真主路径。
- 一个 host 半 `index.js`：路由、QQ 桥接、状态、PC 操作。
- 一个浏览器半 `client.js`：`qq-panel` 整页面板，六块分区。
- `pc-operator.mjs`：主人私聊专属的电脑观察与桌面整理工具。

本包**不额外装运行时库**：host 和 client 只用 `node:*` 与宿主注入的 `react`；`mode.js` 复用 DSH 自带的 `@deepseek-ai/schemastery`，已在 `dependencies` 里声明。

## 二、模型基座

默认模型是 **`workbuddy/deepseek-v4.1-flash`**（DeepSeek-V4.1-Flash-1017 快照）：

- 1M 上下文；原生多模态 `supportsImages: true`；完整 Agent / 工具调用。
- 思考档 `low / high / max`，默认 `high`。
- 缓存命中单价 `x0.11`，约为旗舰 `x0.29` 的三分之一。QQ 高频对话优先性价比。

换模型有两个入口：面板概览的「升级到 DeepSeek-V4.1-Flash」按钮（只在目录里确实有该模型且当前不是它时出现），或直接在 DSH 的 preset 设置里改。换模型不需要改代码。

## 三、快速安装

1. 确认 DSH 版本 `>= 0.2.2-rc.5`。
2. 把本目录放进 DSH profile 的 `node_modules/qq-agent-presets`（或 junction）。
3. 在 profile 的 `package.json` 依赖里加 `"qq-agent-presets": "file:<本目录>"`。
4. 重启 DSH，打开面板；`/qq-panel/api/status` 能看到桥接状态即成功。

桥接进程的环境变量：

| 变量 | 用途 |
| --- | --- |
| `QQ_BRIDGE_HOME` | 状态与日志目录；本发行版默认 `D:\qq-bridge` |
| `QQ_PANEL_TOKEN` | 面板写操作令牌；不设时由 host 生成并随快照下发 |

## 四、六分区面板

面板挂在 `/qq-panel`，纯 React，无构建步骤。分区按「人来干什么」划分：

| 分区 | 看什么 / 做什么 |
| --- | --- |
| 概览 | 桥接在线、模型、上下文、今日/近 30 天用量、每日 token 账本、最近事件、一键升级模型 |
| 聊天 | 账号与会话、聊天记录、实时消息 |
| 小窝 | 小窝与路径、相册、白饭账本、主动说话对象 |
| 内容 | 表情与语音、人格、日记与经历 |
| 电脑 | 看屏幕、预览并整理桌面、截图、打开文件夹 |
| 设置 | 运行模式、账号控制台 |

所有写操作走 `POST /qq-panel/api/*`，要求 DSH 同源鉴权；GET 读接口同源放行。面板不要求用户手填令牌。

小窝的三个抽屉（相册、账本、资料）可以分别换位置：面板「小窝」里每行一个输入框和「换位置」按钮。实现上不直接改 bridge 协议，而是保留 `<home>/album|ledger|files` 这三个名字，用 Windows directory junction 指向用户指定的真实目录；桥接、MCP 和账本代码都不需要知道路径已经变了。交换前会复制并逐文件校验，旧目录改名备份，失败回滚；目标必须是绝对路径、可写、不能和当前抽屉互相嵌套。

## 五、PC 操作（只对主人私聊）

PC 工具的执行期权限只给**主人私聊**。`qq-tool-restrict` 先按会话把工具面锁死；`pc-operator` 再用 `qq-self-key` 解析可信身份，要求 `private:<主人QQ>` 且 key 验签通过。群聊、普通用户私聊、伪造 key 都调不动这组工具。

面板里的「电脑操作」只保留三步：**看一眼屏幕 → 预览桌面 → 确认整理**，需要时再「撤销这次整理」。桌面/文档路径改用 Windows Known Folder 解析，OneDrive 或用户把桌面重定向到其他盘时也能打开。

| 工具 | 作用 | 安全设计 |
| --- | --- | --- |
| `pc_look` | 像人一样先看再答：前台窗口、鼠标位置、桌面概况 + 屏幕/当前窗口截图 | 只读；截图写 `state/screenshots/`；只在主人私聊 |
| `pc_senses` | 看屏幕尺寸、桌面文件数、常用目录、电量/内存和前台概况 | 只读电脑 |
| `pc_desktop_list` | 列桌面文件/文件夹 | 只读 |
| `pc_desktop_organize` | 按扩展名/类型生成整理计划；`confirm:"整理桌面"` 才移动 | 默认 dry-run；移动前写撤销日志；返回 `undoToken` |
| `pc_desktop_undo` | 用 `undoToken` 把文件放回原位置 | 只认 24 小时内记录；原位置有同名文件则跳过，不覆盖 |
| `pc_open_folder` | 打开白名单目录 | 只允许 Desktop/Documents/Downloads/DSH home |
| `pc_screenshot` | 截当前主屏 | 只写 `state/screenshots/`，不执行命令 |

约束：

- 路径只允许白名单根目录及其子目录；解析后对目标与根都做 `realpath`，防止 junction/symlink 跳出。
- 模型字符串不进入 shell；`pc_senses`/`pc_screenshot` 只跑内置固定 PowerShell 脚本，`pc_open_folder` 只拉起系统文件管理器。不读文件内容、不碰注册表/服务/浏览器。
- 整理计划只移动顶层文件，不递归、不覆盖同名文件、不删除；移动前写撤销日志，可用 `pc_desktop_undo` 逆序放回。
- 结果里不返回文件内容，只返回路径、类型、大小、时间。

## 六、文件

| 文件 | 干什么 |
| --- | --- |
| `package.json` | bundle 清单、版本、patch 入口、files 白名单 |
| `index.js` | host 半：路由、QQ 桥接、工具、PC 操作 |
| `client.js` | 浏览器半：`qq-panel` 六分区 |
| `home-paths.mjs` | 小窝 album/ledger/files 的 junction 迁移、校验与回滚 |
| `spend-ledger.mjs` | 每日 token/花费聚合账本（宿主每 30 分钟自动记账，只存数字，不存对话） |
| `pc-operator.mjs` | 主人私聊的 PC 工具与 `/pc/*` 路由 |
| `qq-tool-restrict.mjs` | 按会话锁工具面；主人放行 PC 工具 |
| `qq-self-key.mjs` | 从 DSH sessionId 恢复可信身份，防跨会话伪造 |
| `presets/` | `qq-chat`、`qq-chat-v2` 两个 agent preset |
| `locale/` | `zh.json` / `en.json` |
| `scripts/` | 运维脚本与 DSH 兼容自检 |

## 七、开发与验证

```powershell
node --check index.js
node --check client.js
node --check pc-operator.mjs
node --check home-paths.mjs
node --check spend-ledger.mjs
node tool-contract.test.mjs
node scripts/check-dsh-compat.mjs
```

> 注：面板路由的端到端测试需要重启 DSH，让 host 重新加载 bundle。

## 八、排障

| 现象 | 先看 |
| --- | --- |
| 面板 404 | DSH 是否真的加载了本 bundle；路由统一在 `/qq-panel/api/*` |
| 小窝换位置失败 | 目标是否绝对路径、可写、与当前目录互不嵌套；目标里是否有同名不同内容的文件 |
| PC 工具不出现 | 是否主人私聊；`qq-self-key` 是否验签通过；群聊永远调不动 |
| 整理计划不移动 | 是否显式传了 `confirm:"整理桌面"`；目标是否同名/越界 |
| 模型升级按钮不出现 | 模型目录里是否真有 `workbuddy/deepseek-v4.1-flash` |

## 九、DSH 兼容

- 兼容层集中在 `dsh-compat.mjs`：版本解析、预发布比较、`routeAuthFor`。
- `engines.dsh` 已放宽到 `>=0.2.2-rc.5 <1.0.0-0`：0.x 的 DSH 更新会自动放行；关键 API 缺失时插件降级（面板/PC 工具可能缺一块），QQ preset 不受影响。升级后可访问 `/qq-panel/api/compat` 看版本与能力。
- 兼容矩阵与升级步骤见 [DSH-COMPAT.md](DSH-COMPAT.md)。
- 升级 DSH 后先跑自检：

```powershell
# 普通 Node / npm 安装
node scripts/check-dsh-compat.mjs

# Desktop（app.asar 里的 DSH）
$env:ELECTRON_RUN_AS_NODE = '1'
& "$env:DSH_NODE_EXECUTABLE" scripts/check-dsh-compat.mjs
```

输出 `0 failed` 才继续；`WARN` 项按 [DSH-COMPAT.md](DSH-COMPAT.md) 人工确认。

## 十、版本

当前 `4.4.0`：在 4.0.2 基础上补齐小窝能力（存图复用、备份/导出、files 管理、账本统计、日记故事落盘、AI 出图），面板全面紧凑化，并对 DSH 0.x 更新做了兼容兜底：`engines.dsh` 放宽到 `<1.0.0-0`，`tools`/`ctx.effect`/`webServer.register` 缺失时只降级对应能力，不会让插件整体装载失败。历史版本见 [CHANGELOG.md](CHANGELOG.md)。
