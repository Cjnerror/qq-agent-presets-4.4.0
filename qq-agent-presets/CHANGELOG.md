# 更新记录（Changelog）

本文件记录 `qq-agent-presets` 插件的版本演进与每次改动的动机。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [SemVer](https://semver.org/lang/zh-CN/)。

> 许可：PolyForm Noncommercial License 1.0.0（见 [LICENSE](LICENSE)）。本插件随 `qq-bridge` 主仓库分发，属同一许可。

---

## [4.4.0] — 2026-12-19

### 兼容性加固（面向后续 DSH 更新）

- `engines.dsh` 从 `<0.4.0-0` 放宽到 `<1.0.0-0`：0.x 的小版本更新不会再因版本范围被拒绝装载。
- `tools` 不再设为必需注入：改用 `ctx.get('tools')` 软获取；缺失时跳过 `pc_*` 工具，面板与 QQ preset 继续工作。
- `ctx.effect` 加降级垫片：缺失/签名变化时直接执行，不抛错。
- `webServer.register` 缺失时跳过面板路由并写日志，不再让整个插件装载失败。
- 客户端模块加载器兼容多个挂载点（`__ModuleLoader__` / `__DSH_MODULE_LOADER__` / `moduleLoader` / `DSH.moduleLoader`）；都找不到时只告警、不抛错。
- `state/qq-panel.log` 记录 DSH 版本与关键 API 能力，方便升级后排查。
- 更新 `DSH-COMPAT.md` 矩阵与升级流程；`tool-contract.test.mjs` 增加兼容面断言。

## [4.3.1] — 2026-12-19

- 全面压缩面板：分区/卡片/行列间距、字号、按钮与输入框尺寸都调小，按钮改为小按钮。
- 去掉账本日历，只保留一行汇总；去掉表情库/权限/聊天档案里的文件路径与配置字段名。
- 固定路径（小窝位置）改为只显示位置，改动入口收成一个小「改」按钮。
- 插件备注、package 描述、中英文描述改成简短版本。

## [4.3.0] — 2026-12-18

- 经历列表改为与日记一致的折叠行：日期不换行、主题完整显示、右侧明确「展开 / 收起」，点开看全文。
- 修复日期被挤成两行（`2026-1 1-28`）与标题被省略号截断的问题。

## [4.2.9] — 2026-12-18

- 日记列表默认只显示「日期 + 主题」，正文完全收起；点一下展开，再点收起（原来只是折 2 行，看起来没收起）。
- 情绪/可公开标签移到展开区，收起态更干净；标题在收起态单行省略，展开可换行。
- 经历列表同样改为默认收起、点击展开；行高略收紧。

## [4.2.8] — 2026-12-18

- **相册不刷新**：智能体在 QQ 那边删/加图后，面板要重开才更新。现在停在「小窝」tab 时每 20 秒自动刷新相册与账本，切进来立即刷一次；相册/账本也各加了「刷新」按钮。
- 缩略图按「文件名 + 修改时间」重建：同名图片被替换后也会显示新图，不再缓存旧图。

## [4.2.7] — 2026-12-18

- 账本去掉「直接编辑 JSON」入口，只保留统计、本月日历、条目列表（可删）与快速「记一笔」。
- 清理因此不再使用的账本/换位置遗留代码。

## [4.2.6] — 2026-12-18

### 精简小窝界面

- 去掉相册 / 账本 / 抽屉资料三个「换位置」路径行与重复的统计块，只保留一个「小窝位置」输入；路径输入**不再预填当前值**（只作占位提示），由管理员自己指定。
- 备份 + 文件管理合并进「备份与文件」折叠区，默认收起。
- 账本不再默认摊开原始 JSON：改为「条目列表 + 快速记一笔 + 删除单条」，JSON 编辑器收进「高级」折叠区。
- 缩短小窝、相册、账本、自动存图等说明文字。

## [4.2.5] — 2026-12-18

### 修复

- **文生图 404（根因）**：通义万相/千问图像的 `compatible-mode/v1/images/generations` 实际不存在（404）。桥接改为按服务商走正确接口：DashScope 走原生 `/api/v1/services/aigc/...`（同步 multimodal → 异步 image-generation → 异步 text2image 逐级兜底）；其它服务商仍走 OpenAI 兼容 `/images/generations`。
- 出图错误不再被 500 脱敏成「操作失败」，改回 502 并保留真实原因（HTTP 状态 + 响应片段）。
- 自动选模型优先挑 `qwen-image-3.0` 等真正可出图的模型。

### 改进

- **账号掌控次数可改**：面板「设置 → 运行模式 → 账号掌控」新增「每小时 / 每天」输入（0~1000，0=禁止）与「保存次数」，立即生效、不用重启。
- 精简界面：去掉重复的「手动重启」行、重启脚本路径、备份存储路径；缩短账号掌控、AI 出图、备份等说明文字。

## [4.2.4] — 2026-12-18

### 新增/改进

- **AI 出图配置更省事**：输入 API Key 后（失焦自动触发，或点「自动识别接口与模型」）会依次探测常见服务商的 `/models`，自动填好接口地址、识别服务商、拉取模型列表并选一个最像出图的模型；模型框改为可下拉选择、也可手填任意模型名。
- 新增「拉取模型列表」按钮（用当前地址+密钥再拉一次），识别结果带服务商徽标。
- 新增桥接端点 `POST /api/socialV2/home/imagegen/models` 与 `/imagegen/detect`（均仅主人可用）。
- **「重启 QQ 桥接」按钮移入概览**：放在「生命与看护」标题区右上角，一眼可见；设置里的重复按钮已移除。

## [4.2.3] — 2026-12-18

> 依据测试报告修复：相册转表情 / AI 出图被误拒「该会话不可用」；同步 qq_get_prompt 的工具清单。

### 修复

- `qq-self-key.mjs`：会话守卫默认「凡 QQ 工具必须带 key」，只放行了 `qq_home_` 前缀。`qq_album_to_sticker`、`qq_generate_image` 这类只带 token、不带 key 的工具因此被拒成「该会话不可用」。已加入 keyless 名单。
- `bridge.js`：`qq_get_prompt` 的 `enabledTools` 更新为实际可用的全部小窝工具（含 mkdir/rename/move/search/tidy/album_*/save_image/sticker/generate/ledger_stats/backup）。
- 面板：设置「运行模式」新增「重启 QQ 桥接」按钮；手动重启改为 `start-whale.ps1 -Restart -NoDsh`（真正先停再起，原来只 `-NoDsh` 时桥接在跑会被跳过、代码改动不生效）；掉线看护里的按钮也改名为「重启桥接」。

> 说明：测试报告里「日记未落盘」经复核为误报——`D:\QQ小窝\files\journal\2026-12-18.md` 实际已生成并有内容。

## [4.2.2] — 2026-12-18

> 补齐可选功能：自动存主人图（默认关）、根目录散落文件一键归拢、单文件上限放宽到 4MB（可调）。

### 新增

- **自动存主人图**：小窝里加开关（默认关）。开启后，主人本人私聊里发的图片会自动存进相册；只认主人本人，群友/别人转发的不存；异步落盘不阻塞聊天。
- **根目录归拢**：小窝文件区新增「根目录散落 N 个 → 收进 files/root」按钮；只移动根目录下的散落文件，不动 album/ledger/files/home.json。另提供 `qq_home_tidy` 工具。
- **单文件上限**：默认从 1MB 放宽到 **4MB**，面板可调 1~8192KB；`qq_home_read` 说明同步更新。

## [4.2.1] — 2026-12-18

> 缺陷修复 + 「AI 出图」可视化配置（预设服务商、地址/模型/尺寸/密钥、测试连接、启用开关，保存即生效）。

### 修复

- **安全**：`/api/socialV2/home/generate-image`、`/imagegen`（保存）、`/imagegen/test` 以前没有主人校验，任意会话都能花主人额度、改写配置、甚至把主人密钥发到任意地址。现在这些写/测试端点都要求主人会话令牌。
- 文件搜索在「只按文件名」时会无谓读取每个文件正文（可能读到二进制、变慢）——现在只在勾选“搜正文”时读。
- 整窝备份在内存里拼 zip，没有体积上限——新增 256MB 上限，超了给可读错误而不是 OOM。
- 文件列表里点 `.zip` 备份会按文本打开并报“文件太大”——改为直接下载；目录不再显示删除按钮。
- 同一毫秒内连续备份会重名互相覆盖——文件名带毫秒并自动去重。
- 出图配置保存时若 `config.json` 没有 `socialV2` 会抛错——已加防御。

### 新增

- 设置分区新增「AI 出图」：服务商预设（OpenAI / 硅基流动 / 智谱 / 通义万相 / 自定义）、接口地址、模型、尺寸下拉、密钥（掩码显示、留空不改）、启用开关、保存（立即生效无需重启）、测试连接（请求 `/models`，不产生出图费用）、重新读取。

## [4.2.0] — 2026-12-18

> 小窝能力补齐：整窝备份/导出、files 管理增强、账本统计与删改、日记故事落盘；面板「小窝」新增备份与定期备份界面。

### 改动

- `qq-home-lib.js`（桥接侧）：新增纯 JS zip 打包 `createBackupZip`（存 `files/backups/`，打包时排除自身）；files 新增 `mkdir` / `renameFile` / `moveFile` / `searchFiles`；账本新增 `ledgerStats`（日/周/月/总计）。
- `bridge.js`：`POST /home/file` 支持 mkdir/rename/move；新增 `GET /home/search`、`GET /home/ledger/stats`、`POST /home/backup`；日记/故事写入后自动落盘到 `files/journal/<日期>.md` 与 `files/stories.md`。
- `mcp-snowluma-safe.js`：新增 `qq_home_mkdir` / `qq_home_rename` / `qq_home_move` / `qq_home_search` / `qq_home_ledger_stats` / `qq_home_ledger_delete` / `qq_home_backup`。
- 面板 `index.js`：新增 `/qq-panel/api/home/backup`（列表/创建）、`/home/backup/auto`（定期备份开关）、`/home/backup/download`（zip 下载）；宿主每 30 分钟检查一次是否到期，开启后每天最多备份一次并按保留份数清理。
- 面板 `client.js`：小窝分区新增「立即备份 / 定期备份 / 备份文件下载」；文件区新增「新建文件夹 / 改名 / 移动」；账本区新增「今天·本周·本月·总计」统计与本月日历热力。
- `bridge.js` + MCP：新增 `POST /api/socialV2/home/generate-image` 与 `qq_generate_image`（OpenAI 兼容文生图，配置 `socialV2.imageGen` 后可用；未配置会明确报错），出图自动存进相册。

## [4.1.1] — 2026-12-16

> 在 4.1.0 的基础上继续降耗：面板在后台时彻底停止轮询、桥接查询加缓存、账本写盘限频、面板长时间无人时后台同步自动降频。

### 改动

- `client.js`：新增 `panelVisible`；页签在后台时不挂 overview 轮询定时器（彻底零请求），切回前台立即刷新。
- `index.js`：`overview` 的模型 / 24h 用量曲线 / 累计用量改为 `cachedBridgeGet`，按档位缓存（低 120s / 正常 30s / 满载 10s），切档清空。
- `index.js`：`spend-ledger.mjs` 的最短写盘间隔设为 30 秒，避免每次 overview 刷新都 fsync + 备份复制。
- `index.js`：记录最后一次面板请求时刻，超过 10 分钟没人用面板时档案后台同步降到 1/5 频次（下次打开面板时 `syncArchive(true)` 补齐）。
- `index.js`：低消耗档更激进：电源缓存 10 分钟、QQ 探活缓存 2 分钟、档案同步 10 分钟。

## [4.1.0] — 2026-12-16

> 新增「运行功耗」三档（低消耗 / 正常消耗 / 满载消耗），并给最贵的两处探活加短缓存，专门压内存与 CPU 空转；只调后台频率、不关任何服务，面板一打开立即恢复即时响应。

### 改动

- `index.js`：新增 `POWER_MODES`（low/normal/full）与 `qq-panel-power-mode.json` 持久化；`GET/POST /qq-panel/api/power-mode` 读写档位。切档时同步把看护 `probeMs` 限制到 30 / 5 / 1 分钟并重建探活循环。
- `index.js`：`powerSnapshot` 缓存 TTL 随档位变化（5 分钟 / 1 分钟 / 10 秒）；新增 `qqClientSnapshot`，把 `tasklist` 探活按档位缓存（60 / 15 / 5 秒），避免 overview 每刷一次就起一次子进程。
- `index.js`：档案仓后台同步间隔随档位调整（5 分钟 / 1 分钟 / 30 秒），并抽出 `scheduleArchive()` 以便切档即时重排。
- `client.js`：面板「合盖保活」下方新增「运行功耗」三档选择器；overview 轮询间隔按档位变为 60 / 15 / 5 秒（拉起中仍 3 秒），页签重新可见或窗口获得焦点时立即补刷；本地目录自动扫描间隔按档位 60 / 12 / 8 秒。
- `package.json` / `locale`：版本升到 4.1.0，描述补充运行功耗三档。

### 验证

- `node --check index.js`、`node --check client.js` 通过。
- 档位只影响后台探活与缓存：所有业务接口（发消息、标已读、看护手动重启等）仍即时响应，不会因低消耗档「无反应」。

## [4.0.2] — 2026-12-15

> 适配 DSH `0.3.0-rc.2`：逐项核对 WebServer auth、tools restrict/guard、preset mount、提示词变量与工具名兼容面，兼容检查 0 failed / 0 warned / 20 checked；插件行与 preset 行均 active。同步更正插件清单、中文/英文 locale 描述和 DSH 兼容矩阵。

### 改动

- `package.json`：版本升到 `4.0.2`；`displayName` 和 `description` 改为当前实际能力（qq-chat / qq-chat-v2 两代聊天 preset、六分区面板、主人私聊电脑操作、5 分钟默认探活）。
- `locale/zh.json`、`locale/en.json`：同步更新标题与描述，移除过时的桌宠相关表述。
- `DSH-COMPAT.md`：当前运行时改为 `0.3.0-rc.2`，记录 4.0.2 实测结论。
- 无需修改 `dsh-compat.mjs` 的业务分支：`engines.dsh = >=0.2.2-rc.5 <0.4.0-0` 已接受 `0.3.0-rc.2`。

### 验证

- `node --check`：`index.js`、`client.js`、`pc-operator.mjs`、`dsh-compat.mjs`、`qq-tool-restrict.mjs`、`qq-self-key.mjs`、`mode.js`、`home-paths.mjs`、`spend-ledger.mjs` 全部通过。
- `scripts/check-dsh-compat.mjs`：0 failed / 0 warned / 20 checked（DSH `0.3.0-rc.2`）。
- `tool-contract.test.mjs` 通过；`test-panel-editors.mjs` 全部通过。

## [4.0.1] — 2026-12-14

> 看护探活间隔从原来的 5–60 秒级改为默认 5 分钟、可选 1–60 分钟，减少 `probePort` / `tasklist` 频繁空转带来的电脑资源消耗。

### 改动

- `index.js`：`createWatchdog` 的 `probeMs` 默认值改为 `300000`（5 分钟），允许范围改为 `60000`–`3600000`（1–60 分钟）；`/watchdog` 参数校验同步放宽。
- `client.js`：探活间隔下拉改为 1 / 2 / 5 / 10 / 30 / 60 分钟，默认显示 5 分钟。
- `qq-panel-watchdog.json`：当前运行配置的 `probeMs` 同步改为 `300000`。

### 验证

- `node --check index.js`、`node --check client.js` 通过。

## [4.0.0] — 2026-12-14

> 按用户要求完整移除桌面宠物功能块：Electron helper、Live2D/WebM 素材、宠物状态与感知、`pet_*` 工具、桌宠面板页全部删除；`dsh-pet` 插件依赖、配置目录、Electron 运行时与相关状态文件一并清除。QQ 预设、六分区面板和主人私聊 PC 操作保持可用。

### 移除

- 删除 `pet/`（含 main/preload/渲染层、Live2D 模型与 vendor、WebM 动作、表情包）、`pet-perception.mjs`、`pet-perception.test.mjs`、`symbiosis.mjs`。
- `index.js` 删除 `createSymbiosis` / `createPetManager` / `createPetPerception`、`sessionEventWork` 工作状态映射、`/pet/*` 与 `/symbiosis` 路由、`/pet/preview`、`autoStart` 和桌宠生命周期收尾。
- `client.js` 删除桌宠状态页、桌宠动作/缩放/散步控件与全部 `pet` API 调用；原「桌宠」一级页改为「电脑」，只保留电脑操作。
- `pc-operator.mjs` 删除 `pet_control`、`pet_perception`、`pc_pet_sense`、`pc_notify`，以及桌宠动作队列、共生事件和 desktopJob 推送；保留 `pc_senses`、`pc_look`、`pc_desktop_*`、`pc_open_folder`、`pc_screenshot`。
- `dsh-compat.mjs` 删除 `/symbiosis` token 选择器与 `/pet/*` anonymous 规则，面板路由统一走 DSH 默认鉴权。
- 删除 `dsh-pet` 0.4.14 依赖、profile 中的 dsh-pet 条目、`$DSH_HOME/dsh-pet` 配置、`$DSH_HOME/electron` 运行时和全部 `qq-pet*` / `symbiosis*` 状态文件。
- 删除桌宠专用测试脚本 `test-pet-single-instance.mjs`、`test-pet-window-mode.mjs`、`test-symbiosis-mood.mjs`。

### 保留

- `qq-chat` / `qq-chat-v2` 两个 agent preset、`qq-tool-restrict`、`qq-self-key`。
- 六分区面板：概览、聊天、小窝、内容、电脑、设置。
- 主人私聊 PC 操作：看屏幕、截图、列桌面、预览并整理桌面、撤销、打开常用文件夹。

### 验证

- `node tool-contract.test.mjs` 通过（7 个 PC 工具）。
- 全部 `.js` / `.mjs` `node --check` 通过；`scripts/check-dsh-compat.mjs` 待 DSH 重启后复跑。

## [3.19.8] — 2026-12-14

> 撤回 dsh-pet 托管：桌面桌宠重新由 `qq-agent-presets` 自己的 Electron helper 独立运行，`dsh-pet` 插件停用并从 profile bundles 移除；面板恢复启停、大小、活跃度和散步控件。

### 改动

- `index.js` 恢复 `autoStart: true`，不再读 profile bundle 判断是否交给 dsh-pet；本包桌宠始终是桌面唯一引擎。
- `symbiosis.mjs` 移除 dsh-pet 进程发现和 `managedBy: 'dsh-pet'` 分支，`status()` / `start()` / `stop()` / `setScale()` 回到内置 helper 的单实例口径；`status().instances` 只上报 `primary`。
- `client.js` 移除「由 dsh-pet 托管」徽标和禁用逻辑，恢复桌宠页的启停、重启、身体大小、活跃度、散步控件。
- `pet-perception.mjs` 移除 `managedBy: 'dsh-pet'` 特判，恢复读取本包 `qq-pet-runtime.json`。
- `dsh-pet` 插件已停用并移出 profile bundles；其 `main-config.jsonc` 和 `pointer-target.js` 已从备份恢复，不再保留临时静默配置或命中带补丁。
- 版本升到 `3.19.8`，测试恢复单实例口径。

### 验证

- 3.19.8 代码层已恢复 `autoStart: true`，但当时运行中的 DSH host 仍是旧代码，需下次重启才加载；该功能已在 4.0.0 整体移除。
- `test-pet-window-mode.mjs` 14 passed；`test-pet-single-instance.mjs` 6 passed；`test-symbiosis-mood.mjs` 4 passed；`tool-contract.test.mjs` 通过；`check-dsh-compat.mjs` 0 failed / 0 warned / 20 checked。

## [3.19.7] — 2026-12-14

> 桌面桌宠改用已安装的 `dsh-pet` 插件引擎：不再重复拉起自带 Electron helper，只保留 QQ 面板/共生状态与 `pet_*` 工具；中文面板会把 dsh-pet 标成托管并禁用旧 helper 的启停/缩放按钮，避免两只桌宠抢窗口、抢点击。

### 改动

- `createPetManager()` 新增 dsh-pet 进程发现（`tasklist` 的窗口标题），状态里返回 `managedBy: 'dsh-pet'` / `engine: 'dsh-pet'`，`instances` 在托管时只上报 dsh-pet 一项。
- `start()` 在 dsh-pet 已运行时直接返回 `already`，不再拉起旧 helper；未运行时只提示去 DSH 插件页启用 dsh-pet。`stop()` / `setScale()` 在托管时明确拒绝，不再误杀或改 dsh-pet。
- `index.js` 在 `dsh-pet` bundle 已启用时把 `autoStart` 设为 `false`；显式 `QQ_PET_ENGINE=custom` 或停用 dsh-pet 时回到内置 Electron helper，保留回退路径。
- 面板桌宠页识别 `managedBy === 'dsh-pet'`：显示“由 dsh-pet 托管”，禁用启停/重启、身体大小、活跃度和散步控件，并提示去 dsh-pet 的设置/右键菜单操作。
- `pet-perception.mjs` 托管时不再读旧的 `qq-pet-runtime.json`，避免把已停止的自定义 helper 状态（IDLE/compact）误报成当前桌宠。
- dsh-pet 用户配置改为静默：`fixedEnabled: true`、`workStatusEnabled: false`、`notificationsEnabled: false`、`clickSoundEnabled: false`、`whisperImageEnabled: false`、`balanceEnabled: false`，并把 `position` 设为右上、`marginY: 300`，避开左侧负坐标和窗口顶边落到屏幕外；`voiceName` 修为 dsh-pet 要求的 `edge/...` 形式。
- 修复 dsh-pet 自带 runtime 在 125% DPI 下的点击命中错位：`runtime/electron-helper/pointer-target.js` 原按上边距+气泡余量推导命中区，实测角色可视区在窗口底部 `y≈422..547`，命中区却落在 `y≈331..442`；现在改为窗口底部安全带（横向 38%–82%、纵向底部 24%），实测角色中心点击可由穿透翻为可交互。原文件备份为 `pointer-target.js.bak-20261214-hit`。

### 验证

- dsh-pet 插件在 DSH 0.3.0-rc.1 下成功启用，helper 窗口 `dsh-pet 桌宠（桌面模式）` 位于 `1137,3 500×574`；`PrintWindow` 能读到完整角色画面，角色中心 `(1450,490)` 与周边 `(1400,450)/(1480,520)` 均可交互，窗口外 `(1450,600)` 保持穿透。
- 旧 `小鲸娘` helper 已通过 `/qq-panel/api/pet/action` 正常停止，当前桌面只剩 dsh-pet 一只。
- `test-pet-window-mode.mjs` 14 passed；`test-pet-single-instance.mjs` 新增托管断言后通过；`test-symbiosis-mood.mjs` 4 passed；`tool-contract.test.mjs` 通过；`check-dsh-compat.mjs` 0 failed / 0 warned / 20 checked。

## [3.19.6] — 2026-12-13

> 修复桌宠“鼠标点击定位偏移”：窗口已移动/缩放，但渲染层 geometryCache 仍是旧 bounds，导致宠物视觉画面与主进程命中矩形上下错开约 180px，点真实宠物变成穿透，点空白又可能拦截。

### 根因

- 主进程 `setWindowMode()` / `setBounds()` 已经把窗口从 `(0,438)` 移到 `(0,258)`，但渲染层 `geometryCache.bounds` 还是旧的 `y=438`。
- `restorePetScreen()` 在 `window.resize` 时直接用旧 `geometryCache` 计算 `petLocal`，于是 `petScreenY=438+179=617`；实际窗口在 `258`，视觉宠物实际落在约 `438`，主进程命中矩形却在 `617..777`。
- 结果是：点真实宠物上方区域被当成“窗口外”穿透；点 `617..777` 的空白反而让窗口变成可交互。用户看到的就是“点击定位完全不对”。

### 修复

- 新增 `actualWindowBounds()`：用渲染层真实 `window.screenX/screenY + innerWidth/innerHeight` 校正过期 bounds。
- `placePetScreen()` 发现 `geometryCache.bounds` 与真实窗口不一致时，先以真实窗口为准再计算 `petLocal`，并同步 `geometryCache`。
- `restorePetScreen()` 在窗口 resize 后重新 `getGeometry()`，按 `实际 bounds + 当前 petLocal` 放宠物，不再拿旧 bounds 硬算。
- 遥测新增 `petLocal`，`bounds` 改为真实窗口几何；主进程命中点改为 `bounds + petLocal`，不再单独相信可能过期的 `screen`。
- 新增点击定位回归断言：真实窗口 bounds 校正、resize 后重新取 geometry、遥测带 `petLocal`、主进程用 `bounds + petLocal`。

### 验证

- 重启后：窗口真实 `0,258 380×520`，运行时 bounds 同为 `0,258`，`screen=0,438`，视觉与命中一致。
- 光标在真实宠物中心 `(60,518)`：`WS_EX_TRANSPARENT=false`；旧错误点 `(60,698)`：`true`。
- 在 `(60,518)` 左键点击后，桌宠从 `SLEEP` 变 `IDLE`，日志出现 `共生动作：wake`，点击定位恢复。
- `test-pet-window-mode.mjs` 14 passed；其余桌宠/DSH 兼容测试保持通过。

## [3.19.5] — 2026-12-13

> DSH 0.3.0-rc.1 实机兼容性扫描：补 manifest 版本边界、0.3.0 新工具 deny、turn/end 事件形状；保持 0.2.2-rc.5 可回退。

### DSH 兼容

- **`engines.dsh`**：`package.json` 新增 `>=0.2.2-rc.5 <0.4.0-0`。DSH 的兼容检查使用 `includePrerelease: true`，该范围覆盖 0.2.2-rc.5、0.2.3-alpha.x、0.3.0-alpha/rc、0.3.x；0.4（含预发布）会主动拒绝并要求先升级插件，避免装到不兼容版本后静默崩溃。
- **0.3.0-rc.1 实机验证**：bundle、host row、client slot 均 active；`/symbiosis?token=` 与 `/pet/action` 在 0.3.0-rc.1 返回 200；`top` 工具面已包含新工具。当前运行的是 3.19.4 host 半，3.19.5 的新增 deny/事件映射需要一次 DSH 刷新后加载。
- **工具面补漏**：QQ 仿真会话 deny 新增 `apply_patch`（本地写文件）、`unlag_refresh`（热换插件代码，等价任意代码执行）、`user_terminal_list` / `user_terminal_read`（读用户侧终端）。
- **session/event 形状**：`turn/end` 在 0.3.0 是 `{ reason: { kind } }`，旧版是 `data.kind/status`；新增纯函数 `sessionEventWork()` 统一映射，并把 `tool/result.error` 标成失败，避免桌宠把失败回合报成“做完了”。
- **升级自检**：`check-dsh-compat.mjs` 新增 `engines-dsh` 检查；`tool-contract.test.mjs` 锁定新 deny 名、事件形状和清单范围。

### 验证

- `check-dsh-compat.mjs`：0 failed / 0 warned（0.3.0-rc.1，20 项）。
- `test-pet-window-mode.mjs` 13 passed、`test-pet-single-instance.mjs` 6 passed、`test-symbiosis-mood.mjs` 4 passed、`tool-contract.test.mjs` 通过。
- `test-preset-local-tools.mjs` 7 passed、`test-agent-preset-patches.mjs` 通过、`test-installed-preset-sync.mjs` 通过。
- 运行中的 0.3.0-rc.1：`/qq-panel/api/symbiosis?token=...` 200、`/qq-panel/api/pet/action` 200；桌宠 `runtimeState=IDLE`、`windowMode=compact`。

## [3.19.4] — 2026-12-13

> 移动、拖拽和被甩动期间禁止文字/表情气泡；只有桌宠静止时允许冒泡。

### 改动

- 新增 `petIsMoving()`：综合 `walking`、`drag.active`、`runtimeState`（`DRAG` / `FALL`）和 `pet.dataset.moving`，任意一项为真都视为移动中。
- `showBubble()` 在移动中直接 `hideBubble()` 并返回，不创建文字气泡，也不加载表情图。
- 新增 `hideBubble()`：移动开始时立即清掉正在显示的文字/表情气泡，不等原持续时间结束。
- `walkTo()`、`toss()`、拖拽进入 active 时都调用 `hideBubble()`；落地/停稳后才恢复允许冒泡。
- 静默模式保持：没有自动散步和主动冒泡；用户点击/拖拽/右键/QQ 指令仍会正常响应。

### 验证

- `test-pet-window-mode.mjs` 13 passed，包含移动期间 `showBubble` 拦截、散步/甩动/拖拽开始时收气泡的静态回归断言。
- 重启后 `runtimeState=IDLE`、`moving=false`、`windowMode=compact`、`bounds=1178,339 380×520`。

## [3.19.3] — 2026-12-13

> 桌面静默模式：桌宠只保留待机呼吸/眨眼，安静待在主屏幕；只有用户点击、拖拽、右键菜单或 QQ 指令时才响应。

### 改动

- 新增 `QUIET_PET = true` 静默策略：`normalizeAmbient()` 强制 `random=off`、`quiet=true`、`walkEnabled=false`。
- 关闭自动散步、随机空闲小动作、碎碎念、前台应用切换反应、系统状态主动气泡；保留待机 clip（呼吸/眨眼/睡眠）和所有用户主动交互。
- 启动不再恢复旧的“自动散步”偏好，改为 `setRoam(false)`；静默模式下不启动 `scheduleAmbient()`，`scheduleWhisper()` 直接返回。
- compact 窗保持 `380×520`，桌宠固定停在主屏幕的保存锚点，不主动跨屏移动；用户拖拽/点击/右键/QQ `stroll` 指令仍可让它响应。

### 验证

- 桌面空闲状态重启后 20 秒：`runtimeState=IDLE`、`windowMode=compact`、`moving=false`、`bounds=1178,339 380×520`，未发生自动散步。
- 空闲 CPU 约 1.0%。
- `test-pet-window-mode.mjs` 12 passed；其余回归保持通过。

## [3.19.2] — 2026-12-13

> 修复桌宠自动散步/启动 full 覆盖层/自动截屏把正在运行的全屏游戏和程序顶回桌面的问题；桌宠改为“桌面实体”行为，不再压在其他程序前面。

### 根因

- **自动散步没有判断前台程序**：`runIdle()` 只检查了睡眠/安静模式，没有检查 `screenActive`。用户打开游戏、视频、IDE 等前台程序后，桌宠仍按 45 秒基准自动 `wander()`；`walkTo()` 会临时切 `full`（1920×1030 的 always-on-top 覆盖层），全屏游戏/视频因此被顶回桌面。
- **启动直接切 full**：`initPetAnchor()` 启动时先 `ensureFullWindow()` 再放保存锚点，桌宠每次启动都有一个 5 秒左右的全屏置顶覆盖层，正好会打断刚启动的全屏程序。
- **窗口层级过于激进**：`screen-saver` 级别 + `setVisibleOnAllWorkspaces({ visibleOnFullScreen: true })` + `moveTop()`，让桌宠强行压在全屏程序之上。
- **自动截屏干扰**：`DEBUG = true` 使桌宠每次启动 5–12 秒后自动 `desktopCapturer` 截整屏并写 `pet-screen.png`，会与全屏游戏的图形捕获冲突。
- **前台切换不会停步**：即使 `screenActive` 后来变 true，正在进行的散步也不会被叫停。

### 修复

- `runIdle()` 在 `screenActive || screenQuiet` 时完全不自动散步；`applyScreenContext()` 收到前台程序/会议/锁屏时若正在 `walking`，立即 `stopWalk()`。
- `initPetAnchor()` 改为直接在主进程 `compact` 窗里按保存锚点定位，不再为了恢复位置启动 full 覆盖层。
- 窗口初始 `alwaysOnTop: false`，第一次前台探测确认不是全屏程序后再 `setAlwaysOnTop(true, 'floating')`；移除 `screen-saver`、`setVisibleOnAllWorkspaces(visibleOnFullScreen)` 和所有 `moveTop()`。
- 主进程新增全屏守卫：前台窗口矩形覆盖整个显示器或分类为 `game` 时，先缩回 compact 再 `win.hide()`；退出全屏/游戏后 `showInactive()` 恢复，并通知渲染层同步窗口模式。
- `readForegroundWindow()` 增加 `GetWindowRect` / `MonitorFromWindow` / `GetMonitorInfo` 全屏判定；前台采样从 12 秒缩短到 6 秒。
- `DEBUG` 默认改为 `process.env.QQ_PET_DEBUG === '1'`，生产环境不再自动 `desktopCapturer` 截屏或写调试截图。
- 降低后台探测/落盘开销：`backgroundThrottling` 改为 true（隐藏时 Chromium 主动节流），窗口隐藏时渲染层跳过遥测；运行时遥测最多 5 秒落盘一次；前台采样从 6 秒放宽到 10 秒，系统采样从 5 秒放宽到 10 秒，心跳从 9 秒放宽到 15 秒。
- compact 窗从 `680×900` 收到 `380×520`（右键菜单仍可滚动，pet 缩放到 1.8 时按实际尺寸扩展），减少透明窗合成面积；实测空闲 CPU 从约 6.8% 降到约 1.0%。
- 启动时等待第一次前台探测完成后再显示窗口，避免“先显示再隐藏”的瞬间干扰。

### 验证

- 在 VALORANT 全屏运行时重启桌宠：运行时 `runtimeState=IDLE`、`windowMode=compact`、`bounds=0,0 380×520`，窗口枚举 `小鲸娘 Visible=False`，桌宠完全隐藏，不再压在游戏上。
- 重新启用自动散步后，前台有程序时 `runIdle` 不会进入 `wander()`；切回桌面空闲后才恢复散步。
- `node --check pet/main.cjs`、`node --check pet/pet.js`、`node --check pet/preload.cjs` 通过。
- `test-pet-window-mode.mjs` 11 passed；其余桌宠/共生测试保持通过。

## [3.19.1] — 2026-12-13

> 修复 3.19.0 窗口模式生命周期引入的“桌宠变虚体、点击无反应、整块桌面被透明窗挡住”。

### 根因

- **睡眠快照反复取消 compact 定时器**：`applySnapshot()` 每 800ms 执行一次，旧实现每次在 `sleeping` 分支调用 `stopWalk()`，而 `stopWalk()` 每次都 `clearTimeout()` 再 `setTimeout(3000)`。compact 定时器永远等不到执行，窗口永久卡在 `full`（1920×1030 的 always-on-top 透明覆盖层）。
- **full 覆盖层会吃掉整屏点击**：窗口进入 full 后，如果 `interactive` 曾被 `openMenu` / 鼠标悬停置为 true，`setIgnoreMouseEvents(false)` 会让整块透明窗参与 Windows 命中测试，桌面上的点击都落到渲染层空白处，表现就是“点哪儿都没反应”。
- **回 compact 没有恢复穿透**：`switchWindowMode('compact')` 只改尺寸，没有把 `setIgnoreMouseEvents` 复位；680×900 的透明边距继续挡住桌面。
- **只靠渲染层 mousemove 恢复交互不可靠**：窗口处于 click-through 时，Electron 的 `forward: true` 只保证转发 move 消息，不能保证首次点击前一定命中；需要主进程用系统光标位置做真实矩形命中。

### 修复

- `scheduleCompactWindow()` 不再 `clearTimeout()` 重排；已有定时器时直接复用，快照轮询无法再把它无限推迟。
- `applySnapshot()` 的睡眠分支只在真的 `walking || runtimeState === 'WALK'` 时 `stopWalk()`，不再每 800ms 重置状态和定时器。
- 睡眠/右键菜单都不再阻止回 compact；full 只作为拖拽、甩动、散步的临时画布。
- 主进程新增 `syncMousePassthrough()`：120ms 轮询 `screen.getCursorScreenPoint()`，只有光标落在宠物真实矩形内才 `setIgnoreMouseEvents(false)`，其余时间整窗穿透；`pet:interactive` 的菜单/toast 强制交互作为 override。
- 切回 compact 时主进程立即同步一次命中，并清空 override；渲染层 `switchWindowMode('compact')` 同步 `setInteractive(false)`。
- 甩动开始前 `setInteractive(false)`，避免 full overlay 在抛掷期间抓住整屏点击。
- 文件魔法 toast 消失后恢复穿透，不再把 compact 窗锁成可交互。

### 验证

- 睡眠状态下重启，9 秒后运行时遥测：`runtimeState=SLEEP`、`windowMode=compact`、`inner=680×900`、`bounds=0,0 680×900`；Win32 `WS_EX_TRANSPARENT=true`，透明窗不再挡住桌面。
- `node --check pet/main.cjs`、`node --check pet/pet.js` 通过。
- `test-pet-window-mode.mjs` 8 passed、`test-pet-single-instance.mjs` 6 passed、`test-symbiosis-mood.mjs` 4 passed、`tool-contract.test.mjs` 通过。

## [3.19.0] — 2026-12-12

> 适配 DSH 0.2.3-alpha.x / 0.3.0-alpha.1 的 WebServer 鉴权与工具面变化，提升向后兼容。

### 兼容性

- **WebServer 路由鉴权**：0.2.3+ 起 `webServer.register()` 默认 `auth: 'required'`，而桌宠是独立 Electron 进程、没有 DSH 登录 Cookie。现在为宠物写路由（`/pet/action`、`/pet/drop*`）显式声明 `anonymous` 并在 handler 内继续校验 `symbiosis-token`；`GET /symbiosis?token=` 由 auth 选择器校验 query token；面板管理路由保持 `required`，继续走 DSH Cookie / Peer。
- **工具面**：补充 `cordis_inspect`（0.2.2-rc.3 起替代 `cordis_inspect_list/query`）、`enter_worktree` / `exit_worktree`（替代 `create_worktree`）、`schedule_view`，以及本机 `codebuddy_ask`（`dsh-connect-workbuddy` 的 CLI 路由，能读文件/跑 git/改代码）。旧名字保留，兼容仍在运行的 0.2.2-rc.5。
- **Node 下限**：`engines.node` 从 `>=22.12.0` 调整为 `>=24.9.0`，与 DSH 0.2.2+ 一致；0.3.0-alpha.1 的 `^24.22.3 || >=26.13.1` 由 DSH 自身保证。
- 不改动 `{{cwd}}` / `working_directory` 相关逻辑：当前 preset 只使用 `{{model}}`；`working_directory` 在 0.2.2-rc.3+ 已被上游移除，名单保留仅用于兼容 0.2.2-rc.5。

### 修复

- **甩动/散步范围被 compact 窗限制**：窗口一直停在 `compact`（680×900），但移动只改 `#petWrap` 的 CSS transform，`applyPetLocal` 会把宠物夹在窗口内；`switchWindowMode('full')` 虽然存在却没有任何调用点。现在补上窗口模式生命周期：启动先切 `full` 放回保存锚点，拖拽进入 active / 甩动 / 散步前切 `full`，空闲 5 秒后再回 `compact`。
- **切换窗口模式后按旧 innerWidth 夹取**：`setBounds()` 返回时渲染层不一定已拿到新尺寸；切换后先等一帧再 `placePetScreen(anchor)`，避免 compact↔full 瞬间把宠物夹错位置。
- `qq-pet-runtime.json` 增加 `windowMode` / `inner` / `bounds`，以后可直接从运行遥测判断范围问题是不是窗口模式造成的。

### 低功耗

- `symbiosis.json` 落盘改为合并写入：`save()` 只标脏并排一个约 1 秒的 `unref` 定时器，插件卸载时 `flush()` 补最后一次；HTTP 快照仍读内存，不牺牲面板/QQ 侧实时性。
- 面板的桌宠状态、目录自动扫描、overview 轮询在页面隐藏时跳过。
- 桌宠快照改为自适应：命令 pending 400ms、工作中 600ms、普通 800ms、用电池 1.4s、系统挂起 5s；resume 立即补一次，timer 全部 `unref()`。

### 有序性

- 新增 [dsh-compat.mjs](dsh-compat.mjs)：版本解析/预发布比较、`describeDshCompat`、`routeAuthFor` 集中在一层，`index.js` 不再散落 DSH 版本差异。
- 新增 [DSH-COMPAT.md](DSH-COMPAT.md)：兼容矩阵与「下次 DSH 升级固定动作」。
- 新增 [scripts/check-dsh-compat.mjs](scripts/check-dsh-compat.mjs) 与 `npm run check:dsh`：静态核对 WebServer auth、tools restrict/guard、preset scope、prompt 变量、工具名、working-directory 和路由 auth 规则。

### 验证

- `node --check index.js`、`node --check qq-tool-restrict.mjs`、`node --check symbiosis.mjs`、`node --check pc-operator.mjs`、`node --check mode.js`。
- `node tool-contract.test.mjs`。
- `node scripts/test-symbiosis-mood.mjs`、`node scripts/test-pet-single-instance.mjs`、`node scripts/test-pet-window-mode.mjs`。
- `node scripts/check-dsh-compat.mjs`（Desktop 用 `ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE"` 跑）。
- 在 DSH 0.2.2-rc.5 上，新增的 `auth` 字段会被旧 WebServer 忽略（`register()` 只读取 kind/path/handler）；DSH 插件管理器已把 bundle 版本读为 `3.19.0`，但 host 半属于 `unmanaged-plugin`，返回 `restart-required`，需重启 DSH 或按一次刷新按钮才真正加载。0.3.0-alpha.1 的 auth 路由行为按 WebServer 源码静态核对。

## [3.18.7] — 2026-12-10

> 修复 `pc_look` / `pc_screenshot` 把裸 base64 图片塞进工具结果，导致 QQ 私聊会话永久报 `attachmentId` 错误、智能体不再回复。

### 根因

- 两个工具的 `render()` 返回了 `{ type: 'image', data: '<base64>', mediaType: 'image/png' }`；
- DSH 的 image ContentBlock 只接受附件服务签发的 `{ type: 'image', attachment: { attachmentId, ... } }`；
- 裸图片块被原样写进会话日志后，下一轮组装模型请求会读取 `version.attachment.attachmentId`；
  `attachment` 不存在，于是每一轮都抛 `Cannot read properties of undefined (reading 'attachmentId')`，
  该会话从此完全无响应。

### 修复

- 截图先通过宿主 `attachments.saveImage()` 入附件库，`render()` 只返回合法的 durable `attachment` 引用；
- 没有附件服务或保存失败时退回纯文字摘要，绝不再返回裸 base64 image block；
- `baseTool` 增加最后一道硬闸：任何缺少 `attachmentId` 的 image block 自动退化为文字提示，避免同类问题再污染会话；
- 同步适用于 `pc_look` 和 `pc_screenshot`，并补了 `tool-contract.test.mjs` 回归检查。

### 验证

- `node --check pc-operator.mjs`、`node --check index.js` 通过。
- `node tool-contract.test.mjs` 通过；断言两个截图工具只产出带 `attachmentId` 的 image block，且无 `data` 字段。
- 需要重置已被污染的旧会话；重置后下一轮消息会开新上下文。

## [3.18.6] — 2026-12-10

> 让桌宠感知前台窗口，按当前在做什么做少量、贴合场景的个性化反应。

### 新增

- `pet/main.cjs` 每 12 秒用固定 PowerShell 脚本读取前台窗口的进程名/标题，并在本地归类为：写代码、敲命令、浏览网页、开会、看视频、打游戏、写东西、画图、学习、聊天、整理文件等。
- 原始窗口标题只留在桌宠本地；发给宿主的心跳只带 `app / category / label / durationSec` 摘要，不把标题写进 `symbiosis.json`，也不上传 QQ。
- 桌宠 renderer 在上下文切换时只做一次反应（45 秒冷却）：一句对应台词 + 一个轻量图标；不在每 5 秒的系统采样里重复冒泡。
- `开会` 上下文自动进入安静模式，跳过随机碎碎念/ambient 气泡；连续写代码/学习/画图等 30 分钟会提醒起身伸懒腰，45 分钟冷却。
- 该能力复用现有「感知」档位：`off` 时连前台窗口采样也停止；`quiet` 时只保留动作，不冒泡。
- `qq-pet-runtime.json` 增加脱敏的 `desktop` 摘要，`pet_perception` 可读回桌宠当前看到的屏幕类别。

### 验证

- 前台游戏窗口：归类 `game`，桌宠冒「打游戏加油…」并显示 ★ 小图标，约 12 秒采样一次，不重复刷屏。
- `node --check pet/main.cjs`、`node --check pet/pet.js` 通过。

## [3.18.5] — 2026-12-10

> 修复文件魔法完成 toast 的「打开 / 改位置 / 撤销」点了没反应。

### 根因

- toast 的 CSS 在 `.file-toast.show` 上恢复了 `pointer-events:auto`，但主进程的点击穿透开关由渲染层 `document.mousemove` 控制；
- 旧命中判断只认 `#pet, #menu`，鼠标从桌宠移到 toast 上时被判定为“空白”，立即执行 `setInteractive(false)`，窗口重新变成 `setIgnoreMouseEvents(true)`；
- 于是按钮的 `click` 被 OS 窗口穿透吞掉，页面内的 `addEventListener('click')` 根本没收到事件，表现就是三个按钮全无反应。

### 修复

- 命中区扩展为 `#pet, #menu, #fileToast`：鼠标进入 toast/按钮时窗口保持可交互，离开后才恢复穿透。
- 保留 toast 的 `pointer-events:auto` 和按钮 click 处理不变。

### 验证

- `node --check pet/pet.js` 通过。
- 重启桌宠 helper 后，打开 / 改位置 / 撤销 三个按钮应分别调用 `pet:drop-open` 与 `pet:drop-undo`。

## [3.18.4] — 2026-12-10

> 修复 QQ 端完全看不到桌宠感知/控制工具的问题；顺带修复花费账本定时器。

### 根因

- `index.js` 只声明了 `inject = ['webServer']`，没有注入 `tools`。
- 但 host 在 `apply()` 里用 `ctx.tools.register(tool)` 注册 11 个工具；Cordis 对未注入的服务属性直接抛错：
  `cannot get property "tools" without inject`。
- 因此 `pc_senses`、`pc_look`、`pc_desktop_*`、`pc_pet_sense`、`pet_perception`、`pet_control` 全部没有进入模型工具清单；QQ 端自然「跟电脑沾边的一个都没进来」，桌宠区块也是空的。

### 修复

- `export const inject = ['webServer', 'tools']`，让 host 能访问工具注册服务。
- 花费账本 `record()` 是同步函数，原代码按 Promise 调 `.catch()`，每次装载都报 `spendLedger.record(...).catch is not a function`；改为同步 try/catch，30 分钟定时器真正生效。

### 验证

- `node --check index.js` 通过。
- 重启/重载插件后 `qq-panel.log` 不再出现 11 条“注册工具失败”。
- 主人私聊应能看到 `pet_perception` / `pet_control` / `pc_*`；群聊和普通私聊仍被 `qq-tool-restrict` 拒绝。

## [3.18.3] — 2026-12-10

> 按 dsh-pet 的拖拽/抛掷物理重做手感，修复点击甩动卡顿。

### 根因

- 旧拖拽每个 pointermove 直接累加目标，`dragStep` 再直接把目标写给 `placePetScreen`，没有弹簧平滑；
- 旧松手只看最后一个 pointermove 的 `dx/dt`，容易因单帧抖动造成忽快忽慢；
- 旧抛掷是 860px/s² 重力、0.38/0.52 反弹、固定 `setTimeout(16)`，落地和反弹帧容易跳。

### 修复

- **跟手弹簧**：移植 dsh-pet 的过阻尼参数 `K=200 / C=30`；指针只更新目标，`dragStep` 每帧积分弹簧速度，再写位置，目标不会瞬移、不会与高频 pointermove 打架。
- **初速估算**：移植 dsh-pet 的 200ms 轨迹保留 / 150ms 估算窗口：
  - 端点速度 + 分段峰值 50/50 加权；
  - 末段仍在加速时最多 +60%；
  - 500px/s 死区，3600px/s 软上限；
  - 单次 pointermove 抖动不再决定甩出速度。
- **抛掷物理**：
  - 重力 1400px/s²；
  - 反弹恢复 0.78；
  - 地面摩擦 2.5/s；
  - 8px 位移拆子步，最多 8 步，避免高速跨过落地/反弹；
  - 跑在 `requestAnimationFrame` 上，用真实 dt 推进；
  - 落地保留原有 Q 弹压缩。
- 保留窗口安全区 CSS 平移；需要移窗时使用 `moveToFast` 单向 `ipcRenderer.send`（对应 dsh-pet 的 `setBounds` fire-and-forget），不在每帧等 `ipcRenderer.invoke` 回包。
- 拖拽目标改为「按下时的宠物位置 + 指针屏幕增量」的绝对锚点，不逐事件累加，避免窗口坐标/丢帧造成漂移。
- 增加调试回归块 `QQ_PET_DEBUG_DRAG`：CDP 模拟按下-移动-松手。

### 验证

- 模拟拖拽：状态 `DRAG → FALL → IDLE`，拖拽中弹簧位置连续，松手后进入抛掷并落地；
- 旧版本拖拽时窗口移动次数多；新版本大窗口下大部分帧 `windowMoves` 为 0；
- `node --check pet.js / main.cjs / symbiosis.mjs / pc-operator.mjs` 通过。
- 版本 `3.18.3`。

## [3.18.2] — 2026-12-10

> 修复走路卡帧，以及面板「摸摸/喂食/陪玩」等操作看起来没反应的问题。

### 卡帧根因与修复

- 旧 `placePetScreen` 每帧都 `window.pet.moveTo()` 移动整个 BrowserWindow：36px/s 时每秒 60 次跨 IPC + DWM 窗口移动，视频解码同时进行，必然抖动。
- 改为**窗口安全区 + CSS 平移**：
  - 宠物在窗口内部用 `#petWrap` 的 `translate3d` 连续移动；
  - 只有接近窗口安全区边缘（18px）时，才把窗口整体挪一次，同时反向调整 CSS 保持屏幕位置连续；
  - 透明窗从 `340×500` 扩到 `680×900`，单次窗口移动可覆盖更大范围。
- walk 循环从 `setTimeout(16)` 改为 `requestAnimationFrame + 34ms 隐藏兜底`，用真实 `dt` 推进速度，不再受计时器漂移影响。
- 移动期间气泡/菜单/toast 定位节流到 **90ms**，避免每帧读布局写样式。
- 冒烟实测：6.2 秒自动走路 `frames=828`、`windowMoves=1`（旧实现接近每帧一次窗口移动）。

### 操作无响应修复

- `applySnapshot` 新增 `state.action` 消费：面板的 `pat/feed/play/work` 现在会实际播放对应动作和道具，不再只改状态数字；补齐 `pat/feed/play/work/sleep/wake` 的事件标签，气泡不再因为标签缺失而静默。
- 面板提示 `/pc/notify` 在写事件之外再排一条真实 `bubble` 指令，避免被工作状态事件覆盖后“没反应”。
- 修复 `command_ack` 并发覆盖：accepted/done 两个独立 POST 可能乱序，导致状态永远停在 accepted；现在发送串行化，宿主也忽略迟到的 accepted。
- 快照轮询 `1.8s→0.8s`，面板动作和手机指令最多约 0.8 秒内到达。
- 保留本地菜单动作的 `lastUserActionAt` 去重，本地刚播过的动作不会被快照重复播放。

### 验证

- 自动走路 5.523 秒：`frames=318`（约 57.5fps）、`windowMoves=0`、结果 `true`；旧实现每帧跨 IPC 移窗。
- 右键菜单逐一点击回归：`pat→clickHappy`、`feed→clickShy`、`play→clickHappy`、`work→stretch`、`stroll→WALK/walkSoft`、`sleep→SLEEP/sleep`；睡眠状态同一按钮可切回 wake。
- 当前宿主 49748 上实测 `pat` 返回 ok，桌宠进入动作；`play` 截图可见开心回应。
- `node --check pet.js / main.cjs / preload.cjs / client.js / index.js / pc-operator.mjs` 通过。
- 版本 `3.18.2`。

## [3.18.1] — 2026-12-10

> 修复拖文件到桌宠时只看到「拖进来的文件没拿到本地路径」的问题。

### 根因

- 桌宠 `BrowserWindow` 开了 `sandbox: true`，Chromium 的 `File.path` 在该 renderer 里为空；
- 主世界 `pathListFromTransfer()` 只能读到空路径，所以 drop 事件虽然有 `files.length=1`，拼不出路径。

### 修复

- preload 直接 `require('electron').webUtils`，在 `window` 的捕获阶段监听 `drop`：
  - 对每个 `dataTransfer.files` 调 `webUtils.getPathForFile(file)`；
  - 把 `{ paths, x, y }` 通过 `contextBridge` 的 `onFilesDropped(callback)` 交给页面；
  - 已交付时 `preventDefault/stopImmediatePropagation`，阻止主世界再弹旧错误。
- 页面优先使用 `onFilesDropped` 的真实路径；保留 `File.path`/`text/uri-list` 作为 fallback；`nativeFileDrop` 为 true 时不再误报“没拿到路径”。
- 拖入坐标一并传入，文件卡从真实鼠标位置起飞。

### 验证

- 用 Electron CDP `Input.dispatchDragEvent` 模拟把 `C:\Users\31661\Downloads\pet-drop-test.txt` 拖入桌宠：日志读到真实路径，桌宠播吞下动作，文件按关键词落入 `大肥鱼仓库/文档`，toast 显示「已放进「文档」」。
- 测试文件与空目录已清理。
- `node --check preload.cjs / pet.js / main.cjs` 通过。

## [3.18.0] — 2026-12-09

> 桌面操作可视化的“自然化”打磨：文件卡飞行、文件夹徽章、到达挥手、互动小道具和更顺的节奏。

### 新增

- 新增 `wave.webm`（dsh-pet 的「点击回应-元气挥手」）：手机 `come/walk/stroll` 到达后先挥手 2.4 秒，再回 `command_ack done`，不再一停就走。
- 文件魔法新增 `.drop-file-card`：从鼠标拖入点生成文件卡（多文件显示「N 个文件」），沿弧线飞向嘴边，与 `eat.webm` 的吞下动作对齐；完成 toast 至少等 820ms 再弹，避免卡片、动作、toast 三件事挤在同一帧。
- 整理任务新增 `.sort-folder` 文件夹徽章：完成/撤销时在头顶显示「📁 小鲸鱼整理 · N」，再播成功回应。
- 右键喂食/陪玩/工作分别加 🐟 / ⚽ / ⌨ 小道具；手机遥控同一动作同样显示。
- 自动走路在 clip 模式增加轻微脚边尘点（约 430ms 一次），移动不再只有滑行感；整理走位后加 160ms 停顿和 `squash()` 落位反馈。
- 文件魔法拖入高亮保留「丢进来」徽章；拖入卡与 toast 都有 `pointer-events:none/auto` 分层，不挡操作。

### 验证

- 可见窗口调试 `__petDebugFileCard()` 截图：文件卡悬在飞行路径上，未与 toast 重叠。
- `node --check pet.js / main.cjs / preload.cjs / client.js / index.js` 通过。
- 打包 `qq-agent-presets@3.18.0`，包含 `eat.webm` 与 `wave.webm`；素材计数 9/114，余 105 个不随包。
- 说明：这些是桌宠本地可视化，不新增宿主路由；`/pet/drop*` 仍需宿主重启后生效。

## [3.17.1] — 2026-12-09

> UI 不再需要实时形象，恢复固定静态参考图，并移除整套预览截图链路。

### 变更

- `/pet/preview` 固定返回 `pet/assets/states/state-reference.png` 的 data URL；不再读写 `qq-pet-preview.png`、不再 touch `qq-pet-preview.want`、不再返回 live/fallback source。
- 前端预览 effect 从 1.2s 轮询改为挂载时请求一次；图片变化才 setState 的逻辑删除。
- 桌宠主进程删除 `capturePage` 预览定时器、`lastPreviewRect`、`updatePreviewRect`、`PREVIEW_FILE/PREVIEW_WANT_FILE` 和 `pet:preview-rect` IPC；preload 删除 `previewRect`。
- 渲染端删除 `reportPreviewRect`、预览 rect 遥测字段和移动/初始化时的 rect 上报；`screen.x/y` 遥测保留给 QQ 端状态感知。
- 由此不再有预览截图解码、PNG 编码和每 1.2s 写盘，面板只加载一张静态原图。

### 验证

- 代码搜索确认 `main.cjs / preload.cjs / pet.js` 无 `previewTimer / previewRect / PREVIEW_* / qq-pet-preview` 残留。
- `node --check pet.js / main.cjs / preload.cjs / client.js / index.js` 通过。
- UI harness 截图为静态 `state-reference.png`；`client-pet-walk.png` 将更新为静态预览。

## [3.17.0] — 2026-12-09

> 复刻视频里的「文件魔法」：把文件拖到桌宠身上，桌宠吞下并按内容关键词归档，弹打开/改位置/撤销 toast。

### 新增

- 桌宠窗口支持本地文件拖放：`dragenter/dragover/drop`，角色发光并显示「丢进来」；提取 `File.path`（Electron 24），也兼容 `text/uri-list` 兜底。透明窗点击穿透可能吞掉 OS 拖放时，右键菜单右上角新增 **✦ 文件魔法** 按钮，打开多选文件对话框走同一条归档链路。
- 新增 `eat.webm`（dsh-pet 的「吃Token」，640×360 VP9-alpha）；桌宠收到文件先播吞下动作、星光和「正在辨认 N 个文件……」。
- `pc-operator.smartArchive`：
  - 只接受桌面/文档/下载内的普通文件，单次最多 20 个，不递归、不覆盖、不删除；
  - 根目录优先复用一个已存在的 `大肥鱼仓库`（桌面/文档/下载），否则建在桌面；
  - 按文件名关键词智能分到 `模板素材 / 合同协议 / 财务票据 / 采购入库汇总 / 供应商拆分脚本 / 机构信息汇编 / 截图录屏 / 照片图片 / 视频 / 音频录音 / 演示文稿 / 表格 / 软件工具 / 压缩包 / 代码脚本 / 旅行出行 / 生活事务 / 往来沟通 / 待确认 / 工作项目`；
  - 扩展名兜底到图片/表格/演示文稿/文档/视频/音频/压缩包/软件工具/代码脚本/快捷方式/其它；
  - 跨盘（如 Downloads C: → Desktop D:）`rename` 失败自动复制再删源；撤销补了跨盘复制回源；
  - 撤销日志 `sourceRoots` 支持下载/文档来源，仍走现有 `undoPlan`。
- 完成 toast 贴桌宠：`已放进「模板素材」`，按钮 **打开 / 改位置 / 撤销**；toast 14 秒自动收起，菜单打开/新 drop 时隐藏。`改位置` 打开大肥鱼仓库根，`撤销` 调 `/pet/drop/undo`。
- `symbiosis.fileDrop` 保存数量/文件夹/根目录/undoToken/message；`pet_perception` 和 `pet_control status` 可读。文件移动事件写 `desktop` note。
- 新增本地路由 `/pet/drop`、`/pet/drop/undo`、`/pet/drop/open`（面板令牌校验），以及 preload/main 的 `dropFiles/pickFiles/openDrop/dropUndo`。

### 验证

- `smartArchive` 实测：临时 `Downloads/桌宠文件魔法测试模板.txt` → `Desktop/大肥鱼仓库/模板素材/...`，关键词正确；撤销后跨盘复制回 Downloads 原路径、目标消失。测试文件与空目录已清理。
- 可见窗口 toast 截图：`test-artifacts/pet-file-magic-toast.png`。
- `node --check`：`pet/pet.js`、`pet/main.cjs`、`pet/preload.cjs`、`pc-operator.mjs`、`symbiosis.mjs`、`pet-perception.mjs` 全部通过。
- 说明：`/pet/drop*` 是新宿主路由，升级后仍需重启一次 DSH；桌宠本体已按新代码重启。

## [3.16.0] — 2026-12-09

> 把视频里的“整理文件 + 桌宠走过去”接进现有插件，并加一条手机 QQ ↔ 桌面桌宠的双向控制/感知通道。

### 新增

- `symbiosis` 新增三类共享状态：
  - `desktopJob`：`preview/running/done/undo/error`，带 `total/moved/failed/root/undoToken/message`；
  - `command`：手机 QQ 指令 `pending/accepted/done/error`，带 id、action、args、ack message；
  - `presence`：`bridgeAlive/oneBotAlive/qqRunning/checkedAt`，由宿主探活循环写入。
- 新工具 `pet_control`（主人私聊）：`status/come/walk/stroll/pat/play/feed/sleep/wake/bubble/animate/scale/open_panel/organize/undo`。手机端自然语言由 QQ 智能体选择该工具；`walk` 支持屏幕坐标或四角/中心，`organize` 默认预览、真执行必须 `confirm:"整理桌面"`，可 `openFolder:true` 打开整理结果。
- 桌宠收到指令后约 1–2 秒内执行，并通过 `/pet/action` 的 `command_ack` 回写 accepted/done/error；手机侧 `pet_control status` 能看到桌宠的系统状态、屏幕锚点、整理 job 和 command。
- 整理可视化：`pc_desktop_organize`、面板 `/pc/desktop/organize`、手机 `pet_control organize` 都会写 `desktopJob`。桌宠在 `preview` 时走两步+伸懒腰并报“有 N 个文件可归类”；`done` 时走两步+工作动作+开心回应+爱心，报“整理好了，N 个文件搬进小鲸鱼整理”；`undo/error` 也有对应气泡。文件仍由宿主实际移动/撤销，安全闸不变。
- 桌宠端感知手机 QQ：`presence.qqRunning` 变化时冒“手机 QQ 连上了/掉线了”；收到指令时冒“手机 QQ 让我…”。QQ 端用 `pet_perception` 读桌宠，含桌面整理 job、命令 ack、屏幕坐标和连通状态。
- 桌宠快照轮询 4s→1.8s，手机指令延迟更短；`pc_pet_sense.animate` 改走真实的 `command` 通道，不再只是写事件。
- `pet_perception`、`pet_control` 加入 `qq-tool-restrict` 的主人私聊白名单。

### 验证

- 临时 `createSymbiosis` 单测：queue `come` → ack accepted → ack done；`desktopJob` done 3/3；`presence qqRunning=true` 均能从 snapshot 读回。
- `buildPcTools` 返回 `pc_* / pet_perception / pet_control` 共 11 个工具。
- 可见窗口用 `__petDebugDesktopJob({phase:'done',total:6,moved:6})` 实测：桌宠走到随机点、播工作/开心动作，气泡显示「整理好了，6 个文件搬进「小鲸鱼整理」」，截图 `test-artifacts/desktop-organize-pet.png`。
- `node --check`：`symbiosis.mjs`、`pc-operator.mjs`、`pet-perception.mjs`、`pet/pet.js`、`pet/main.cjs`、`index.js`、`qq-tool-restrict.mjs` 全部通过。
- 说明：宿主新增 `pet_control`/`desktopJob`/`presence` 路由与工具，升级后仍需重启一次 DSH；桌宠 helper 已按新代码重启。

## [3.15.0] — 2026-12-09

> 全屏自由走 + 散步速度/间隔可调；去掉会让桌宠“原地画圈”的张望、镜像翻转和 S 形路径。

### 新增

- 全屏视觉坐标：新增 `petMetrics` / `applyPetLocal` / `placePetScreen` / `initPetAnchor`。窗口只移动到“刚好包住宠物”的最近位置，宠物在窗口内的 `#petWrap` CSS 平移补足边角。0.4 缩放下，窗口停在 (0,0) 也能把宠物放到屏幕 (0,0)、顶部边缘或右下角；窗口不再因为 500px 高度把宠物卡在 y≥370。
- 散步设置：`ambient` 增加 `walkEnabled`（默认开）、`walkSpeed`（8–100px/s，默认 36）、`walkEvery`（10–180s，默认 45）。面板「外观与活跃度」新增自动散步开关、速度滑杆、间隔滑杆；活跃度只做倍率（低：速度 0.75× / 间隔 1.35×；中：1×/1×；高：速度 1.2× / 间隔 0.75×）。新字段由宿主 `symbiosis.mjs` 归一化和持久化，**首次需重启 DSH 让宿主加载新代码**；未重启时面板会显示禁用态和 36px/s / 45s 的当前默认。
- 目的地：`wander` 在整块显示器内随机取点（可顶部/中间/四角），多屏 30% 概率换屏；单次行程按 `walkSpeed × 24s` 截断（240–1200px），多次散步覆盖全屏。
- `pet` 遥测新增 `screen.x/y` 和 `preview`（宠物在窗口里的 DOM rect），主进程写入 `qq-pet-runtime.json`；窗口位置和宠物屏幕位置分别持久化（`qq-pet-window.json` + Electron localStorage）。移动中另走 `pet:preview-rect`，以 180ms 节流把 `petLocalX/Y + petW/H` 直接送主进程，避免截取到旧位置。
- 面板实时形象：面板请求 `/pet/preview` 时写 `qq-pet-preview.want`，桌宠主进程只在最近 6 秒有人请求时用 `capturePage()` 截取宠物自身 rect（不含透明窗口、不含菜单），原子写 `qq-pet-preview.png`；宿主返回最新 PNG data URL，前端每 1.2 秒轮询且只在字节变化时重绘。没有实时文件时回退 `state-reference.png`。
- 预览按 0.4 缩放实测为 120×160，点击/摸头后截图的 SHA-256 从 `D97D...` 变为 `EB55...`，面板约 1–2 秒内跟着换表情；前后对比见 [`test-artifacts/live-preview-before-after.png`](test-artifacts/live-preview-before-after.png)，面板截图见 [`test-artifacts/client-pet-walk.png`](test-artifacts/client-pet-walk.png)。
- 菜单/气泡：宠物贴近屏幕顶部时，右键菜单改到下方，气泡也改到下方并翻转小箭头。

### 移除

- 自动待机不再播 `东张西望`（`look.webm`）；工作动作也不再播它，只留慢伸展。`东张西望` 的头部/上身左右转是小尺寸下“原地画圈”的主要观感来源。
- 不再使用 `开心小跑`（`walk-run.webm`）和走位 S 形 `weave`；移动统一使用 `walk-soft`，路径是直线。
- `walkTo` 不再设置 `data-facing=left/right` 镜像整只角色（toss/stop 也为 `front`）；网格回退的随机 `look` 事件一并删除。
- 因此动作素材从 9 段缩到 7 段（`look`、`walk-run` 删除），包体积减少约 0.96MB。

### 验证

- 0.4 缩放实测：宠物从 `(1402,780)` 走到 `(1190,661)`，再走到 `(1420,260)`；窗口停在 `(0,0)` 时 CSS transform 为 `translate(-101px,-307px)`，宠物视觉到达屏幕左上角。
- `placePetScreen` 在窗口位置不变时跳过 IPC，只做 CSS 小数位移，慢速起步不再因整数窗口坐标卡住；窗口移动仍保留 260ms 防抖。
- 顶部菜单实测 rect `(33,170,269,297)`，在 160px 高的宠物下方展开；顶部气泡走 below 分支。
- `node --check pet.js / main.cjs / client.js / symbiosis.mjs` 通过；UI harness 在 1262×827 渲染出「自动散步 / 36px/s / 45s」控件。
- 说明：宿主 `symbiosis.mjs` 的新字段需要重启 DSH 后才会写入；桌宠本体已按 36px/s、45s 默认值运行。

## [3.14.0] — 2026-12-09

> 桌面宠物效果对齐参考视频：透明 WebM 动作层、慢频自主散步、点击/拖拽/抛掷物理和可收放右键菜单。

### 新增

- 新增 `pet/assets/clips/`：从 dsh-pet 选取 9 段 640×360 VP9-alpha 动作（待机呼吸、东张西望、超大伸懒腰、原地漂浮踏步、开心小跑、被鼠标拖拽悬空、点击回应-开心跃动、点击回应-害羞惊讶、睡觉循环），以 `pet-clip` 双 `<video>` 层交叉淡入；透明度按素材实测 alpha=1/255 用 SVG `feFuncA` 修正，透明背景不出现黑框。
- 默认 `QQ_PET_VISUAL=clip`。素材加载失败或 `QQ_PET_VISUAL=reference` 时自动回退 Pixi `SimpleMesh` 参考立绘；`hybrid`/`live2d` 仍可用。
- 待机每 19–36 秒随机加一次 4.6 秒张望/伸懒腰；待机主循环 10.04 秒、0.92 倍速，包含原生眨眼。
- 自主散步：19–36 秒掷一次骰子，约 58% 走 90–320px，12% 长距离 520–1140px；在当前显示器内沿底边缓慢移动，最多抬升 68px；起步/制动加速度 240/220px/s²，最高 88px/s，按窗口真实耗时推进，慢速起帧不会因整数像素圆整而卡死。活跃度「低/中/高」分别把间隔改为 28–50s / 19–36s / 13–27s，移动概率 38%/58%/72%，长距离概率 6%/12%/22%。
- 点击回应：6px 拖拽阈值以下视为点击，随机播开心/害羞动作（从第 2.55 秒切入，3.7 秒后回待机），同时保留压缩、爱心粒子和本地摸摸；睡觉时点击改为叫醒。
- 拖拽与抛掷：进入拖拽切悬空动作；松手后按拖拽速度 ×1200/1000 给初速，860px/s² 重力、边缘 0.52/0.38 回弹、3 秒上限，落地压缩；快速甩动会冒「今天的运动量已经达标！！」。
- 右键菜单新增「散步」（纯本地，不写状态、不消耗 token），6 个互动按钮改为 3×2；菜单定位从窗口顶部改为宠物上方/侧边，随面板缩放重新测量。
- 新增 `pet/main.cjs` 窗口移动持久化 260ms 防抖：不再每帧同步写 `qq-pet-window.json`；`window.move` 事件 140ms 节流。拖拽/散步不再被磁盘写卡顿。

### 修复

- 修复慢速起步时窗口 5 帧内没有整数位移就提前退出步行循环的问题；改为连续 40 帧无位移才算卡死。
- 修复 `onOnline` 回调引用了不存在的 `data` 变量，断线重连时可能抛错。
- 修复散步目标总是随机到整块屏幕、容易一次走太远的问题；改为当前显示器内的短程为主。
- 修正素材切换：初始待机与快照同时触发播放会互相作废 token，导致视频已加载但不显示；用 `clipInitializing` 和 `clipReady` 闸门隔离。
- 菜单 `.actions` 恢复 3 列 2 行，避免新增「散步」后出现 5+1 的孤行。

### 验证

- 可见窗口 340×500、30%：待机视频透明无黑底，角色与参考立绘同尺寸同底边；双视频切到 click/drag/sleep 均无白闪。
- 点击实际触发 `clickHappy`：pointerdown/up 后 57ms 切到动作，3.0 秒截图捕捉到开心跃动与爱心；拖拽 6 段 pointermove 后窗口移动 72×42px，状态 `DRAG`、clip `drag`；松手后 `FALL` 3 秒内落回 `IDLE`。
- 菜单 269×297 位于宠物上方，3×2 按钮完整；气泡仍在角色右上方约 10px。
- `node --check pet.js / main.cjs / client.js` 通过。

## [3.13.0] — 2026-12-09

> 插件 UI 全局面板优化：把「共生」一级 tab/分区正式更名为「桌宠」，重做桌宠页为紧凑卡片，并给卡片加收起。

### 变更

- 一级 tab：`共生` → `桌宠`，说明改为「状态、互动、电脑操作」；分区标签改为「桌宠状态」「电脑操作」；节标题、刷新提示、撤销提示同步改名。内部 API/文件仍保留 `symbiosis` 键，避免破坏兼容。
- 桌宠页重做：移除原先 200×300 的空预览区；改为 72×92 主头像 + 84×112 外观预览（图片 `object-fit:contain` 填满框）；精力/专注/好奇/摸喂压成一行状态。
- 「外观与活跃度」变成可收起卡片：身体大小、面板大小并排滑块，活跃度一行四档；标题直接显示当前百分比。
- 「陪它一下」和「桌宠进程」并排：互动按钮 + 留言输入；进程只保留启动/停止/重启、PID/运行时长/自动恢复一行，避免左右高度差拉出空白。
- 新增通用 `Fold` 卡片级折叠组件：安全边界、最近发生、电脑操作的整理桌面/安全边界默认收起，标题行整行可点。
- 全局密度：一级 tab 隐藏说明副行（保留 title tooltip）、头部/节/卡片内边距收紧、左侧 rail 216→196px、内容列宽增加；所有分区仍可用 `Sec` 收起，rail 底部保留全部展开/收起。
- 截图：`test-artifacts/client-pet-tab.png`。

### 验证

- 独立 React harness 实际挂载 `PanelPage`，1262×827 可见窗口截图：桌宠 tab、01/02 分区、折叠卡片、滑块和进程卡正常。
- `node --check client.js` 通过；内部 `symbiosis` 接口和动作未变。

## [3.12.0] — 2026-12-09

> 回到“自然活体”：低频网格动画让四肢、身体和尾巴协同，眨眼改成同一张图原位闭眼，频率放慢。

### 新增

- 参考图改为 Pixi `SimpleMesh` 31×41 网格渲染（`referenceCanvas`），不再只靠整张 DOM 图变换。头部、左右手臂、左右腿、尾巴各有平滑权重，由同一慢动作包络驱动，摆幅限制在 ±4px / 数度以内，避免肢体脱节。
- 待机节奏：呼吸约 8s、尾巴约 6s；每 11–24 秒触发一次 3.6–5.5 秒的慢动作，类型为重心换脚、抬头看或轻伸展，三种都会同时带动手臂和腿；没有随机 `sway/lean/wiggle/peek` 或随机星光。
- 新增 `state-reference-blink.png`：从原图眼窝原位生成闭眼整图；再用第二个同几何网格在 145ms 内叠上，眼睛位置逐像素对齐，不再用 CSS 眼睑猜坐标。
- 首次眨眼 4.8–8s，之后 5.2–9.4s 一次；用户点击/拖动/菜单动作仍走单独的按压、倾斜和回弹。
- 网格纹理加载失败时自动回退到 `state-reference-body.png` + `state-reference-tail.png` 的静态立绘；`hybrid`/`live2d` 模型模式不受影响。
- 截图：`test-artifacts/mesh-idle.png`、`test-artifacts/blink-aligned.png`。

### 验证

- 可见窗口强制眨眼：闭眼落在原眼窝，无偏移、无双眼皮、无皮肤补丁；闭眼整图与正常图共用同一网格顶点。
- 网格正常渲染透明背景，角色边缘、尾巴和帽子无裂缝；按压缩放和拖拽仍作用于整个网格。
- `node --check` 通过；`runtime-tests.cjs`、`event-bus.test.cjs`、`pet-perception.test.mjs` 通过。

## [3.11.3] — 2026-12-09

> 默认待机完全静止：不再自动呼吸、摆尾、散步、随机冒泡或悬停位移，只有点击、拖动和菜单动作才动。

### 移除

- 停止 `runLife` 自循环与初始 `requestAnimationFrame(runLife)`，待机不再每帧写身体重心/呼吸/倾斜，不再自动更新 Live2D 姿态。
- 删除 `scheduleIdle` / `scheduleAmbient` / `scheduleWhisper` 的启动调用和 `applyAmbient` 变化重启；随机散步、随机 ambient 气泡、随机碎碎念全部不再启动。
- 删除 `#referenceTail` 的 5.6s 摆动关键帧；尾巴层保留用于按压/拖拽时的整体压缩，但待机不自己动。
- 删除悬停时影子放大和鼠标位移反应；鼠标经过只有点击穿透开关变化，不改变角色姿态。
- 保留：点击按压/回弹、摸头爱心、拖动倾斜、甩出落地、右键菜单、关闭按钮、系统状态气泡/颜色、QQ 工作气泡；这些都有明确触发。

### 验证

- 待机 12s 截图与上一帧无姿态变化；无 `runLife` 帧循环、无 `schedule*` 启动。
- `node --check` 通过；`runtime-tests.cjs`、`event-bus.test.cjs`、`pet-perception.test.mjs` 通过。
- 右键菜单、关闭按钮、气泡贴角色右上仍正常。

## [3.11.2] — 2026-12-09

> 气泡改成贴着角色右上方，不再按窗口/控制面板顶部定位；随机 idle 抖动全部移除。

### 修复

- 文字/表情气泡按 `pet.getBoundingClientRect()` 动态定位：气泡下缘在角色头肩上方，水平靠右；箭头自动指向角色，随桌宠缩放和窗口 resize 重排，不再固定 `top:7px; left:50%`。
- 删除随机 idle 动作：`runAmbient` / `runIdle` 不再随机 `sway/lean/wiggle/peek/nod`，不再随机星光；移除自动 mood/activity 手势、碎碎念点头、拖拽结束 wiggle 和走完 peek；QQ 工作状态和系统状态也不再自动触发点头/跳起/偷看，只保留气泡、颜色、道具和物理反馈。
- 尾巴摆动幅度从 2.1° 降到 1.15°，周期从 4.6s 放到 5.6s，减少“一直在抖”的观感。
- 悬停只保留影子轻微放大，不再让身体偏向光标；走路/随机散步仍保留。
- `pet.js` 点击/按压、断开宿主本地反馈、关闭按钮等 3.11.x 行为不变。

### 验证

- 可见窗口 30%：气泡位于角色右上、箭头指向角色，距头部约 10px；100% 时自动贴右边。
- 代码中不再有 `gesture(randomItem(...))` 的随机 idle 分支；保留用户动作、QQ 工作状态和系统状态触发的动作。
- `node --check` 通过；`runtime-tests.cjs`、`event-bus.test.cjs`、`pet-perception.test.mjs` 通过。

## [3.11.1] — 2026-12-09

> 修掉“像一张贴在桌面上的图”：按下有即时的压缩反馈，点击不再先变成拖拽，走路增加步频脉冲和更明显的重心起伏。

### 修复

- `pet/index.html` / `pet.css` 新增 `.pet-body` 包装层，尾巴、纸娃娃、Live2D 画布共同做按压/回弹；不再只压 `.sprite`，尾巴不会留在原地。
- `pointerdown` 立即写 `data-pressed=true`，身体下沉 3px、横向鼓 3.2%、纵向压 4.5%；移动超过 6px 才进入 DRAG。单击不再先切拖拽状态。
- `act('pat')` 在断网/离线时也走本地反馈：压缩、害羞手势、3 颗爱心，不再因为 `online=false` 直接弹出“还没连上宿主”。
- 走路速度增加 0.65–1.0 的步频脉冲；身体左右摆幅、上下起伏、倾斜角、落地压缩都加大；走路时同步缩放影子，尘土更密。
- 悬停时影子略放大、尾巴摆动加快，鼠标靠近会有“注意到你”的细反馈。

### 验证

- Debug 点击：`pressed=true` → `pointerup` 后 `activity=pat`、`squash=true`、`fx=3`，无宿主也能触发。
- Debug 步行：到位后 `bodyRot=-5.29deg`、`bodyY=-6.71px`，窗口正常到达目标。
- 截图：`test-artifacts/press-feedback.png`、`test-artifacts/walk-reference.png`。
- `node --check` 通过；静态/5%/模型回退/Mark 测试不受影响。

## [3.11.0] — 2026-12-09

> 让桌宠更像活物，并把「关闭桌宠」放回右键控制面板。

### 新增

- 右键菜单底部新增「关闭桌宠 ×」按钮，调用 `window.pet.quit()` → 主进程 `pet:quit`，正常退出码 0，不会触发异常退出自动恢复；菜单头部 `×` 仍只关闭菜单。
- 新图拆成 `state-reference-body.png` + `state-reference-tail.png` 两层：尾巴从身体挖出，身体保留一圈重叠边，尾巴层从下方滑出，静止时无缝、摆动时不露缝。尾巴按 4.6s 周期轻微左右摆，睡眠时暂停。
- `#petFigure` 增加柔和 drop-shadow，角色不再像贴在桌面上的纸片；拖动时身体按速度反向倾斜、轻微拉伸，松手落地有压缩回弹。
- 截图验收：`test-artifacts/static-reference.png`、`test-artifacts/menu-close.png`。

### 验证

- `node --check`：`pet.js` / `main.cjs` 通过。
- 右键菜单在可见窗口 340×500 正常显示，底部「关闭桌宠」可点击；debug 点击后 Electron 进程退出，无残留。
- 尾巴静止合成与原图逐像素一致；动态摆动无透明缝。
- 默认静态新图、5% 缩放、模型加载失败回退、Mark 测试模型均通过。

## [3.10.0] — 2026-12-09

> 桌宠形象换成用户新提供的完整四肢立绘，并把旧参考图/旧女仆纹理移出运行路径。

### 新增

- `pet/assets/states/state-reference.png` 重新处理为 900×1200 透明立绘：洪水填充去白底，额外清理贴纸白边和灰色阴影，保留帽子、鲸鱼包、双腿、双臂和尾巴。
- `QQ_PET_VISUAL=reference` 默认静态新图；`QQ_PET_VISUAL=hybrid` 把新图投影到 Cubism 4 骨架网格，并在模型下垫一张对齐的完整静态立绘，模型边缘不会裁掉四肢；`live2d` 保留为 `hybrid` 的兼容别名。
- `pet/live2d/runtime/pet-live2d-runtime.js` 新增 `retargetUVsToReference()`（参考图 UV 投影、可选下半身 UV 微调、内容框映射）和 `createReferenceBackdrop()`（按模型 rest bbox 对齐整张立绘）。
- `pet/live2d/model/whale-maid-reference.model3.json`：只保留旧 moc3/physics/cdi3/动作作为融合骨架，10 个纹理槽全部指向新图。
- `pet/live2d/test-artifacts/static-reference.png` / `hybrid-reference.png`：新形象验收截图。

### 移除

- `state-reference-body.png`、`state-reference-tail.png`（旧拆分尾鳍层）。
- `whale-maid-live2d.4096/` 旧女仆纹理、`whale-maid-live2d.model3.json` 旧模型清单、旧 `current-model.png` / `reference-default.png` / `whale-girl-tail.png` 截图。
- 桌宠 CSS 里的 `#referenceTail` / `referenceTailSway` 旧尾鳍层。

### 验证

- `node --check`：`pet.js` / `main.cjs` / `pet-live2d-runtime.js` / `client.js` / `index.js` 通过。
- `runtime-tests.cjs`、`event-bus.test.cjs`、`pet-perception.test.mjs` 通过。
- 无 BOM `{"scale":0.05}` 启动：运行时遥测 `scale=0.05`，新图缩小到 5% 正常。
- `QQ_PET_VISUAL=reference`：完整新图静态显示，无 Live2D 空窗。
- `QQ_PET_VISUAL=hybrid`：新图投影 + 完整背板，模型参数/物理正常；`live2d` 别名同样显示新图，不再出现旧女仆。

## [3.9.0] — 2026-12-09

> 桌面宠物默认换成用户参考图形象，并把大小、活跃度调整搬进插件「共生」面板。

### 新增

- `pet/assets/states/state-reference.png`：参考图抠成透明 600×800 立绘，作为默认形象；`state-reference-body.png` / `state-reference-tail.png` 把尾鳍拆成独立层做轻微摆动；`pet.css` 校准参考图眼位/腮红位。
- `QQ_PET_VISUAL=reference`（默认）/ `QQ_PET_VISUAL=live2d` 双模式；Live2D 模式仍保留原模型、步态和测试模型。
- `pet/main.cjs` 支持 `MIN_SCALE=0.05`（5%），窗口最小高度保留控制面板空间；`panelScale` 独立于 `scale`，并轮询 `state/qq-pet-settings.json` 实时应用。
- `symbiosis.mjs` 的 `petManager` 新增 `setScale()` / `setPanelScale()`；`/pet/action` 支持 `scale` / `panel_scale`。
- 插件 UI「共生与桌宠」新增外观卡：桌宠大小 5%–180%、控制面板 90%–120%、参考图实时大小预览、活跃度（安静/低/中/高）。
- `index.js` 提供 `GET /pet/preview`，返回参考图 data URL，供面板预览。
- 移除桌宠右键菜单里的旧「面板/桌宠」大小行，调整统一放到插件 UI。

### 验证

- 无 BOM 设置文件 `{"scale":0.05,"panelScale":1.2}` 启动：`settings loaded` 为 `scale=0.05 panelScale=1.2`，运行时遥测 `scale=0.05`。
- 运行中写入 `scale:0.8`：主进程轮询后遥测更新为 `0.8`，不需要重启。
- `petManager.setScale(0.05)` / `setPanelScale(1.1)` 返回正确。
- `pet.js` / `main.cjs` / `client.js` / `symbiosis.mjs` / `index.js` `node --check` 通过。

## [3.8.0] — 2026-12-09

> 补齐 Electron 主进程统一事件总线、独立步态控制器与 QQ 侧桌宠感知上下文。

### 新增

- `pet/shared/event-bus.cjs`：主进程统一事件总线，统一 `{ id, type, at, source, payload, meta }` 信封，容量 300 环形缓冲；覆盖 `host.online / host.snapshot / system.state / pet.action.* / pet.telemetry / window.ready / window.move / window.scale`。
- `pet/main.cjs` 增加 `pet:events`、`pet:telemetry` IPC 与 `pet:event` 镜像；`pet/preload.cjs` 暴露 `telemetry/events/onEvent`。
- `pet.js` 每秒向主进程上报运行状态（`runtimeState / mood / activity / sleeping / live2d / gait / scale`），主进程写入 `state/qq-pet-runtime.json`。
- `pet/live2d/runtime/gait-controller.js`：独立 `FootLockGait`（28px 步长、0.8–2.2 步/秒、支撑脚锚点、左右方向）。
- `pet-perception.mjs`：QQ 侧感知模块，读取 `symbiosis.snapshot()`、`pet.status()` 与运行时遥测，输出 `context`、`summary`、`toPromptText()`。
- `pc-operator.mjs` 新增 `pet_perception` 工具与 `GET /pet/perception`；只读、主人私聊可用，不调用模型。
- `symbiosis.mjs` 的 `petManager.status()` 合并 `runtime` 遥测。

### 验证

- `pet/shared/event-bus.test.cjs`：事件信封、通配监听、环形缓冲通过。
- `pet/live2d/tests/runtime-tests.cjs`：弹簧、能力探测、左右方向脚锁 0.0000px 漂移通过。
- `pet-perception.test.mjs`：从模拟共生态生成摘要、上下文和 `toPromptText()` 通过。
- `node --check`：`main.cjs / pet.js / preload.cjs / gait-controller.js / pet-live2d-runtime.js / event-bus.cjs` 通过。

## [3.7.0] — 2026-12-09

> 新增独立的 `pet-live2d` 运行时：模型探测、正弦步态/支撑脚锁定、弹簧链和可切换测试模型，不改变现有单图回退。

### 新增

- `pet/live2d/runtime/pet-live2d-runtime.js`：纯 JS 运行时，按 `Cubism Core -> PixiJS -> pixi-live2d-display (cubism4)` 加载模型，探测腿/尾巴/头发参数；支持 `ParamLeftLeg/RightLeg`、`ParamLegL/R`、`ParamLegLA/RA`、`ParamLeg` 等命名。
- `FootLockGait`：28px 步长、0.8–2.2 步/秒正弦相位；支撑脚在身体局部坐标中反向推进，稳态下 `windowX + supportFootOffset` 恒定；没有腿参数的模型明确 `locked=false`，不伪造关节。
- `SpringChain` / `SpringDamper`：三节点阻尼弹簧（`a=(-k*x-c*v)/m`），用于无原生物理模型的尾巴/发丝参数或可选的程序化尾巴层。
- `pet/index.html` 加载运行时；`pet.js` 优先使用运行时加载模型，失败仍回退 `state-idle-cute.png`。
- `pet/main.cjs` 支持 `QQ_PET_LIVE2D_MODEL` 环境变量覆盖模型，便于用 Mark（腿参数）和 c_0120（尾巴/发丝）做验收。
- `pet/live2d/tests/runtime-tests.cjs`：弹簧收敛、能力探测、左右方向脚锁漂移测试。
- `pet/live2d/README.md`：用法、能力表、脚锁公式、测试命令和许可边界。

### 验证

- `node pet/live2d/tests/runtime-tests.cjs`：弹簧/能力探测通过；左右方向各 900 帧，稳态支撑脚漂移 `0.0000px`。
- Mark 隐藏窗口烟测：`live2d.ready=true`、`params=21`、`parts=17`、`hasLegs=true`、`gait.locked=true`，菜单/5 个互动按钮/独立缩放/气泡开关正常。
- 默认鲸娘模型烟测：`live2d.ready=true`、`params=18`、`parts=7`、`hasLegs=false`、`gait.locked=false`，单图回退未触发。
- `node --check pet.js / main.cjs / pet-live2d-runtime.js` 通过。

### 边界

- 默认 `whale-maid-live2d` 模型没有腿骨和独立尾巴参数，因此默认实例的脚锁为 `locked=false`，尾巴保持原模型静态层；带腿参数的测试模型 Mark 可验证脚锁路径，c_0120 可验证原生尾巴/发丝物理。
- 默认模型、测试模型的许可边界见 `NOTICE.md` 与 `pet/live2d/README.md`；正式发行前需替换为有明确授权的模型。

## [3.6.5] — 2026-12-08

> 桌宠有了显式状态机：待机、走路、拖拽、下落和睡觉不再只是几个散落的布尔值。

### 改动

- `pet/pet.js` 新增 `STATE_TRANSITIONS`、`runtimeState`、`setRuntimeState()`，状态固定为 `IDLE / WALK / DRAG / FALL / SLEEP`，并写入 `data-runtime-state`。
- 集成点：`walkTo` 进入 `WALK`、结束回 `IDLE`；`stopWalk` 收尾；拖拽开始 `DRAG`，松手进入 `FALL`，落地回 `IDLE`；`toss` 下落、快照睡眠/唤醒、右键睡觉/叫醒都同步状态。
- `__petDebugState` 增加 `runtimeState` 和最近一次 `transition`；`QQ_PET_DEBUG_PANEL` 报告增加 `runtimeState`，方便验收。
- `pet/pet.js` 增加 `advanceFootLock()`：按步长 28px、步频 0.8–2.2 步/秒计算支撑脚相位、`ParamLegL/R` 摆腿值和 `footWorldX`；模型有 `ParamLegL/R` 时写入，当前模型没有腿骨时 `locked=false`，只保留根运动，不伪造关节。

### 验证

- 隔离 guest：菜单、5 个互动按钮、面板/桌宠独立缩放、气泡开关、花费卡正常；`live2d.ready=true`，FPS 约 30。
- 步行实测：`runtimeState` 从 `IDLE` → `WALK`，`gait` 返回 `phase`、`support=right`、`footWorldX/windowX`、`locked=false`；窗口正常移动并回到落点。
- `pet.js` / `main.cjs` / `preload.cjs` / `client.js` `node --check` 通过。
- 版本、README、package、CHANGELOG 同步到 `3.6.5`。

## [3.6.4] — 2026-12-08

> 彻底移除鼠标视觉跟随：她不再看鼠标，也不会因鼠标位置改变视线。

### 改动

- `pet/main.cjs` 删除 `readCursor()` / `refreshCursor()`、`cursorTimer`、`pet:cursor` IPC 和调试光标注入；桌宠 helper 不再读取或推送光标位置。
- `pet/pet.js` 删除 `live2dFocus()`、`applyCursor()`、`cursorState`、`lastCursorPlayAt`、`onCursor` 监听和初始 `cursor()` 调用；Live2D 的 `focus()` 不再被调用。
- `pet/preload.cjs` 删除 `cursor` / `onCursor` API；`pet/pet.css` 删除 `--gaze-x/y` 位移。
- 桌宠的头部/眼睛只跟随自身随机张望和动作，不再因鼠标位置变化；独立散步、互动按钮、气泡和花费卡不变。

### 验证

- `node --check` 检查 `pet.js`、`main.cjs`、`preload.cjs`；源码搜索确认无 `cursor` / `live2dFocus` / `applyCursor` 残留。
- fresh `--user-data-dir` 隔离 guest：`live2d.ready=true`、5 个互动按钮、菜单开合正常，鼠标事件不再改变模型参数。
- 版本、README、package、locale、CHANGELOG 同步到 `3.6.4`。

## [3.6.3] — 2026-12-08

> 取消自动跟随鼠标：她会看你，但不会追着你走。

### 改动

- 删除 `pet/pet.js` 的 `follow` / `lastFollowAt` 状态、`setFollow()` / `loadFollow()` / `followMouse()`，以及 `walkTo()` 里的 `options.follow` 分支；光标靠近不再触发朝鼠标方向的小跑。
- 保留 `live2dFocus()` 的视线：眼珠和头部可以看向光标；`applyCursor()` 不再调用自动移动，也移除了 `--gaze-x/y` 的身体位移，桌宠只按自己的节奏待机/散步。
- 同步清理 README、locale、package 描述中的“跟随”表述，改为“独立散步、不再跟随鼠标”。

### 验证

- `pet.js` / `main.cjs` `node --check` 通过；源码搜索无 `followMouse`、`setFollow`、`loadFollow`、`options.follow` 残留。
- 面板仍是 5 个互动按钮、面板/桌宠独立缩放、气泡开关、花费卡；模型和单图回退不受影响。
- 版本、README、package、CHANGELOG 同步到 `3.6.3`。

## [3.6.2] — 2026-12-08

> Live2D 的最后一轮稳定性与透明底修正：窗口不再带黑底，渲染稳定在 30fps。

### 修复

- `pet/pet.js` 的 `PIXI.Application` 显式设置 `backgroundAlpha: 0`、`backgroundColor: 0x000000`，并在 `maxFPS=30`、关闭抗锯齿下运行；透明窗口只显示角色，不再出现整块黑色画布。
- 步行的 `dt` 上限改为 `0.2`，模型渲染偶发掉帧时窗口仍按真实时间移动，不再变成慢动作。
- `live2dFocus()` 接入全局光标视线；`__petDebugLive2D()` 增加 FPS，便于后续验证。
- 清理 114 个旧 WebM 和 41 张不再使用的状态图，发行包只保留 `state-idle-cute.png` 回退、27 张表情包、pet pack 目录和 Live2D 模型。

### 验证

- fresh `--user-data-dir` 隔离 guest：菜单开合、5 个互动按钮、面板/桌宠独立缩放、气泡开关全部正常；`live2d.ready=true`、`params=18`、`parts=7`、`fps≈30.03`。
- 窗口源截图 `340×320`/本地回退完整；`pet.js` / `main.cjs` / `preload.cjs` / `symbiosis.mjs` `node --check` 通过。
- 版本、README、package、CHANGELOG 同步到 `3.6.2`。

## [3.6.1] — 2026-12-08

> 桌宠收成单实例：全局只允许一只，多开入口与实现一起移除。

### 修复

- 共生状态不再单向漂移：旧 `tick()` 让醒着的桌宠精力一直掉、专注/好奇一直涨，加上每 9 秒的心跳会刷新 `lastActiveAt`，activity 永远 `working`，挂机一晚面板就变成「精力 0% · 专注 100% · 好奇 100% · 困倦」。现在 `tick()` 改为朝各自基线收敛（干活精力降、闲下来回、睡觉回满），心跳只写 `lastHeartbeatAt` 不再冒充活动，读档时把越界的 0/100 拉回可用范围。
- `symbiosis.mjs` 的 `createPetManager` 删掉 `extras` 表、`startExtra()` / `stopExtra()` / `extraPidFile()`，`stop()` 不再遍历副实例，返回值只剩 `start / stop / status / logTail / pidFile / mainPath`；`status()` 的 `instances` 退化为单元素数组（保留字段名，旧脚本读它不会报错）。
- `POST /pet/action` 的 `spawn` / `close-extra` 不再拉起副实例，改为返回 `{ ok:false, httpStatus:409, message:'桌宠只能有一只，多开功能已移除' }`，旧面板或脚本发来时能得到明确答复而不是静默成功。
- `pet/main.cjs` 启动时无条件调用 `app.requestSingleInstanceLock()`：第二个进程抢不到锁直接 `app.quit()`，已开着的那只收到 `second-instance` 后 `showInactive() + focus()`。同时删掉 `QQ_PET_INSTANCE` / `QQ_PET_WINDOW_FILE` / `QQ_PET_OFFSET_X|Y` 与 `fallbackPosition()` 里的偏移量，窗口位置文件固定为 `state/qq-pet-window.json`。

### 文档

- `README.md`、`locale/zh.json`、`locale/en.json` 去掉「多开」表述，改为说明单实例锁与 409 行为；`client.js` 的 Token 边界说明同步去掉「多开」。

### 验证

- `node --check symbiosis.mjs` / `pet/main.cjs` 通过；新增 `scripts/test-pet-single-instance.mjs` 静态断言源码里不再有 `startExtra`、`stopExtra`、`QQ_PET_INSTANCE`、`close-extra` 的放行分支，且 `main.cjs` 无条件加锁。

## [3.6.0] — 2026-12-08

> 桌宠从“一张立绘做呼吸”升级为真正的 Live2D 模型；模型自己眨眼、看鼠标，身体参数和窗口根运动一起走路。

### 新增

- `pet/live2d/vendor/` 内置官方 Cubism Core 5.1.0000、PixiJS 6 UMD 和 `cubism4.min.js`；加载顺序固定为 **Cubism Core → Pixi → cubism4**，不依赖 CDN。
- `pet/live2d/model/` 放入 `whale-maid-live2d.model3.json`、`moc3`、`physics3.json`、`cdi3.json`、表情/动作和 4096 纹理；`pet/index.html` 新增透明 `#live2dCanvas`，`pet/pet.css` 增加画布层、淡入、侧向镜像和 mood 色相。
- `pet/pet.js` 新增 `initLive2D()`、`live2dMotion()`、`live2dFocus()`、`setLive2DPosture()`；模型 Idle 动作、眼珠跟随、呼吸/发丝/尾巴物理均由 Cubism 运行时负责，渲染循环设 `maxFPS=30`、关闭抗锯齿。
- `setLive2DPosture()` 通过 `beforeModelUpdate` 叠加 `ParamBodyAngleX/Y/Z`、`ParamAngleX/Y/Z`；`runLife()` 在 Live2D 模式把 CSS 旋转归零，由模型参数表达换重心，窗口根运动仍负责散步/跟随。
- 保留 `state-idle-cute.png` 单图回退：模型加载慢/失败时不出现空窗；`playClip()` 在 Live2D 模式改播模型 `Nod/Shake`，失败再落到 CSS 手势。

### 改动

- 模型无左右腿骨（18 参数 / 7 part，无 `ParamLegL/R`），因此行走是“窗口根运动 + 整身重心 + 身体倾斜”，不做分腿抬脚；文档已如实说明，不宣称不存在的脚锁。
- 行走 `dt` 上限从 0.045 放宽到 0.2，渲染掉帧时不会把步速拖慢；跨屏散步、跟随、拖拽和窗口边界仍沿用 3.5.7 的完整桌面范围。
- 发行包删除 114 个旧 WebM（约 55 MB）和 41 张不再默认使用的状态图；保留 `state-idle-cute.png` 回退、27 张表情包、pet pack 目录和 Live2D 模型。
- 版本同步到 `3.6.0`；README 的桌宠、文件表、版本段，中英 locale，package description 全部改为 Live2D 主路径；NOTICE 补充模型来源与“未声明许可、仅本机验证”的边界。

### 验证

- 隔离 guest Electron：`live2d.ready=true`、`loading=false`、画布 `300×374.94`、`scale=0.2441`、`params=18`、`parts=7`、`fps=30.03`；5 个互动按钮、冒泡开关、花费卡、菜单开合正常。
- 干净步行实测：窗口 `(1568,522)` → `(1391,440)`，约 2.2s 走 177px；`moveTo` 连续返回，姿态 `bodyY=-4.27px`、`gait=stroll`、`moving=true`；结束截图模型完整。
- Live2D 窗口截图 `340×500`、约 191 KB；`pet.js` / `main.cjs` / `preload.cjs` `node --check` 通过；插件入口导入通过。
- 已知限制：模型没有独立腿骨，不能做真正的左右脚锁定/抬脚；当前用整身重心和根运动保证脚底随窗口落位。模型来源仓库未附 LICENSE，默认只作本机个人验证，公开再分发前应替换为有明确许可的模型。

## [3.5.8] — 2026-12-08

> 面板和桌宠可以各调各的：想把菜单放大看清楚，不会顺手把角色也吹大。

### 新增

- 右键菜单在互动按钮和冒泡开关之间加了两条独立大小控制：「面板 − 100% +」和「桌宠 − 100% +」。
- 面板缩放范围 90%–120%，按 10% 一档；只改变右键菜单本身，通过 `--panel-scale` 对 `.menu` 做 `transform: scale()`，同时把 `max-height` 按缩放反算，菜单放大后仍能在窗口内滚动，不会裁掉底部花费卡。
- 桌宠缩放沿用 55%–180%，按 10% 一档；通过 `pet:set-scale` 让 helper 调整窗口、点击区和角色底部中心，和面板缩放完全独立。
- 面板缩放写入 `localStorage` 的 `qqpet:panelScale`；桌宠缩放继续写 `state/qq-pet-settings.json`。两者分别恢复。
- 菜单打开动画从位移+缩放改为纯淡入，避免动画的 `transform` 覆盖面板缩放。

### 验证

- 隔离 guest Electron 冒烟：初始面板 100%、桌宠 100%；点面板 `+` 后面板 110%、桌宠仍 100%；点桌宠 `+` 后桌宠 110%、`pet.scale()` 返回 1.1，面板仍 100%；分别点回 `−` 后都回到 100%。
- 5 个互动按钮、冒泡开关、花费卡、菜单开合正常，`removedPanels=0`。
- `pet.js` / `main.cjs` 语法通过；版本、README、package、中英 locale 同步到 `3.5.8`。

## [3.5.7] — 2026-12-08

> 她能走到鼠标能到的每一个角落了：不再被任务栏或当前显示器的边界夹住。

### 改动

- `pet/main.cjs` 新增 `displayBounds()` / `desktopBounds()`：桌宠移动、拖拽、`pet:move-to` 和 `pet:geometry` 改用每块显示器的完整 `bounds`，不再用扣掉任务栏的 `workArea`。
- `pet:geometry` 返回 `desktop`（所有屏幕的并集）和 `displays`（每块屏幕的完整边界）；`pet:cursor` 额外带 `displayBounds`，跟随鼠标时用光标所在屏的完整边界。
- `pet/pet.js` 的 `walkTo` 夹在桌面并集内，能跨屏行走；`wander` 从 `displays` 里随机选一块屏作为目的地，再在该屏可用范围内取点，不再只围着当前屏；`followMouse` 按光标所在屏计算目标。
- 散步取点去掉了原来的 12px 左右内缩和底部 10px 内缩，角色可以贴到屏幕四边，包括任务栏区域。

### 验证

- 隔离 guest Electron：`pet:geometry().desktop` 为 `0,0 1920x1080`，当前显示器 `workArea` 也是完整 `1920x1080`（旧逻辑是 `1920x1030`）。
- `QQ_PET_DEBUG_PANEL` 把窗口移到右下极限：请求 `(1580,580)`，`moveTo` 直接返回的 `bounds` 正是 `(1580,580,340,500)`；随后跟随鼠标的自走会把落点挪向光标附近，这是正常的跟随行为。
- `pet.js` / `main.cjs` 语法通过；菜单 5 个动作、冒泡开关、花费卡回归不变。
- 版本、README、package、中英 locale 同步到 `3.5.7`。

## [3.5.6] — 2026-12-08

> 冒泡可以分开了：想听她说话就留文字，想只看图就关文字，嫌吵就两个都关。

### 新增

- 右键菜单在互动按钮和花费卡之间加了一行「冒泡 · 文字 / 表情」两个开关，按钮显示「开 / 关」并用 `aria-pressed` 标记状态。
- 文字关闭时 `showBubble` 不再写文字，只保留被选中的表情包，气泡自动切成图片模式；表情关闭时只显示文字，不加载表情图；两个都关时直接不弹气泡。
- 开关写入 `localStorage` 的 `qqpet:bubbleText` / `qqpet:bubbleMeme`，重启桌宠后继续生效。
- 关掉文字不会影响工作状态、花费卡或角色动作；只影响气泡里的文字显示。

### 验证

- 隔离 guest Electron 冒烟：两个开关初始 `aria-pressed=true`；只关文字时气泡仍显示且 `image-only=true`、`textHidden=true`、`imageHidden=false`；只关表情时文字仍显示、`imageHidden=true`；两个都关时 `show=false`；再点回两个 `true`。
- 菜单仍为 5 个动作，`removedPanels=0`；截图 `D:\DeepSeekWorkSpace\pet-bubble-panel.png` 显示「冒泡 文字 开 / 表情 开」一行与花费卡。
- `pet.js` / `main.cjs` 语法通过；版本、README、package、中英 locale 同步到 `3.5.6`。

## [3.5.5] — 2026-12-08

> 右键菜单只留下“能对桌宠做的事”和“今天花了多少”，不再是一张设置页。

### 简化

- 菜单改为五个互动按钮：摸摸、喂食、陪玩、工作、睡觉/叫醒；下面接一张花费卡。
- 花费卡显示今日轮次、今日花费、今日 token、累计花费和近 7 天花费；数据仍来自本地 `spend-ledger`，不额外调用模型。
- 移除路径行、感知/随机档、跟随、自己玩、形象、多开、缩放行、散步开关和隐藏按钮；菜单里的旧调试脚本与死样式一并删除。
- 缩放仍可用角色上的滚轮和 `Ctrl+滚轮`，散步/感知/随机/多开/pet pack 仍保留为底层能力，只是不再占用右键面板。
- 菜单高度从接近整窗收到约 170px，不再遮住角色大半张脸。

### 验证

- 隔离 guest Electron 冒烟：`menuOpened=true`、`menuClosed=true`、`actionCount=5`、`removedPanels=0`；摸摸/喂食/陪玩/工作/睡觉分别落到对应 activity。
- 花费卡读出 `¥0.96 / 517.8万 tok / 今日12轮 / 累计¥69.07 / 近7天¥2.81`。
- 340×500 截图确认只剩互动按钮、花费卡和关闭按钮。
- 版本、README、package、中英 locale 同步到 `3.5.5`。

## [3.5.4] — 2026-12-08

> 桌宠不再一阵一阵地抽动：呼吸、眨眼、手势和步态都放慢到更接近生物。

### 节奏

- 呼吸一轮从 5.2 秒放慢到 6.2 秒；眨眼从 7.6 秒拉到 8.8 秒。
- 每个手势按自己的完整时长播放，不再被调用方传的短 `hold` 半路截断：`hop` .76s、`stretch` 1.12s、`dance` 1.42s、`shy` 1.6s、`peek` 1.65s、`doze` 2.9s、`nod` .95s、`wiggle` 1.05s。
- 待机动作默认间隔从 9–17 秒拉到 11–20 秒；困倦时 9–15 秒。待机手势本身从 1.1–1.6 秒拉到 1.3–1.9 秒。
- 步行最高速度从 165 收到 145（跟随 225→205），加速度 680→560、减速度 590→540，起步看路停顿稍长；步频从 1.55–3.35 收到 1.05–1.95，扬尘间隔 390→520ms，S 形游走不变。
- 食物、球、笔记本、zzz 的循环也同步放慢，避免只有角色主体慢、道具还在快抖。

### 验证

- `node --check pet.js` 通过；`pet.css` 26 处时长/缓动均为合法 CSS。
- 版本、README、package、中英 locale 同步到 `3.5.4`。

## [3.5.3] — 2026-12-08

> 电脑操作面板不再铺安全表格和工具名，收成三步；同时修掉重定向桌面打不开的问题。

### 简化

- 「电脑操作」改为单列：**看一眼屏幕 / 打开桌面 → 设置本次上限 → 预览 → 确认整理 / 撤销**。
- 移除五格安全边界表、七枚工具 chips 和「整理到/单次上限」重复卡片，改为三条人话说明：本地面板不计费、先预览后动手、只碰桌面/文档/下载。
- 「预览桌面」改叫「预览一下」；预览前不再显示空计划框。
- 保留截图预览、整理计划、撤销和 24 小时窗口；功能没有删，只是把技术细节收进文字。

### 修复

- `pc-operator.mjs` 新增 `knownWindowsFolder()`：通过 `[Environment]::GetFolderPath()` 读取 Windows Known Folder，带进程内缓存和 4 秒超时；失败再回退原候选。
- `desktopDir()`/`documentsDir()` 优先使用 Known Folder，修掉桌面被 OneDrive 或用户重定向后仍回退到 `C:\Users\<用户>\Desktop` 并报“路径不存在”的问题。本机实测解析为 `D:\31661\Desktop`。

### 验证

- `node --check client.js`、`node --check pc-operator.mjs` 通过。
- `__test.desktopDir()` 返回 `D:\31661\Desktop`，路径存在。
- README、package、locale 版本与说明同步到 `3.5.3`。

## [3.5.2] — 2026-12-08

> 把“哪些行为花 token”说清楚：桌宠本体和面板本地操作不计费，只有真正跑模型的回合才计费。

### 说明与 UI

- 「共生与桌宠」新增 `Token 边界` 说明和两个边界卡：桌宠本体标注“本地运行 · 0 token”，模型回合标注“聊天 / 工具调用正常计费”。
- 「电脑操作」面板注明：预览/整理按钮由面板直接调用本地能力，不经过模型；只有智能体在聊天里调用 `pc_*` 工具时，才随模型回合计费。
- 明确列出不耗 token 的桌宠行为：呼吸、眨眼、跟随、感知、工作状态气泡、碎碎念、余额、表情包、多开、换形象、换 pet pack，以及面板启动/停止/缩放/预览/整理按钮。
- `package.json`、中英 locale description 和 README 的 Token 边界段落同步；版本升至 `3.5.2`。

## [3.5.1] — 2026-12-08

> 桌宠从“多张图轮播”改成“一张图活起来”：形象统一成蓝发小女仆，动作由身体重心、眼睑和步态连续驱动，面板也换成浅色。

### 桌宠

- 默认形象统一为 `pet/assets/states/state-idle-cute.png` 单张完整立绘；撤销尾巴/左右长发叠层和 WebM 自动播放，避免同一张图上再叠一份同轮廓造成“双尾巴/重影”。
- 新增连续生命线 `runLife()`：呼吸、左右换重心、侧倾、困倦下沉按帧写到 `#petFigure` 的 `--body-*`；打开右键菜单时也继续呼吸，不再一开菜单就僵住。
- 新增眨睑/腮红覆盖层；睡姿时眼睑闭合，害羞/开心时腮红淡入。自定义 pet pack 会隐藏这两层，避免贴到别的画风上。
- 保留并完善拟人步态：起步前看目标、加速/减速、上下起伏、左右摆、前后倾、到达后按概率回望；左向才镜像，右向不再重复翻转。
- `selfPlay()` 先 `stopWalk/stopClip` 再立刻做本地手势，不再等宿主往返后才决定“有没有反应”。
- 右键菜单改为白瓷 + 淡蓝玻璃的浅色主题；动作按钮 5 列，标签强制单行；移除「QQ 面板」按钮（`pc_look`/QQ 面板仍可从智能体侧使用）。
- 删除不再使用的 `#petVideo`/`animBtn` 和 `.pet-video` CSS；`QQ_PET_DEBUG_ANIM` 改为触发一次本地手势，避免调试按钮被移除后报错。

### 验证

- `node --check`：`pet/pet.js`、`pet/main.cjs`、`pet/preload.cjs` 通过。
- Electron live host：面板开关、摸摸/喂食/陪玩/工作/睡觉/叫醒、感知/随机、缩放 100→110→100→90、跟随、散步、小窝路径、自己玩、菜单开关、打开面板/隐藏函数均有值；截图 340×500 显示浅色面板和无 QQ 面板按钮。
- `QQ_PET_DEBUG_WALK`：窗口从 `(1363,221)` 走到 `(1186,142)`，中途 `bodyY=-2.55px / bodyRot=-3.04deg / bodyX=0.86px`，证明单图步态和落点减速生效；桌面截图裁切无叠层双尾。

## [3.5.0] — 2026-12-08

> 把“能跑”补成“跑坏了也能自己回来”：桌宠进程守护、状态账本双备份，都是成熟项目里最常见的保命机制。

### 稳定性

- 桌宠进程守护：Electron helper 非 0 退出后按 3/6/12/24/48 秒指数退避自动拉起，连续 5 次失败暂停；稳定运行 60 秒后计数清零。右键「隐藏桌宠」的 0 退出视为用户主动收工，不自动拉起；插件卸载/手动停止后也不复活。
- 状态耐久：`symbiosis.json` 写入改为临时文件 + fsync + 原子 rename，并保留上一版 `.bak`；主文件损坏时自动回退 `.bak` 再恢复。`spend-ledger.json` 同样处理，避免一次坏写清空每日花费。
- 桌宠日志 `qq-pet.log` 超过 2MB 自动轮换为 `qq-pet.log.1`，只保留上一份，避免长期运行把状态目录撑大。
- 面板「共生」显示自动恢复状态（待命/第 N 次恢复/已暂停），不新增常驻控件。

### 清理

- 删除旧 `client.js.bak`、未引用 WebP/立绘和临时测试脚本；清理后 214 个文件、67.61 MB，保留 42 个状态 PNG、114 个动画 WebM、27 张表情包。
- 修复桌宠 `feed` 动画引用名（`大口吃零食`）；日志轮换先移除旧 `.1`，避免 Windows 重命名失败导致日志继续膨胀。

### 桌宠面板

- 「自己玩」先停止当前动画片再播随机手势，避免动作队列里还有片段时点了没有可见反馈。
- 电脑处于长时间空闲时，刚点完摸摸/喂食/陪玩/工作/叫醒后的 8 秒内不再把缓存空闲状态硬套成困倦脸；锁屏/休眠仍保持睡姿。
- 「QQ 面板」打开失败时显示宿主返回的原因，不再静默。

### 验证

- `pet-supervisor-test.mjs`：启动 pid 17916，`SIGKILL` 后 3 秒恢复为 pid 24436，`stop()` 后状态 stopped。
- `symbiosis-backup-test.mjs`：写入合法状态后破坏主文件，重新加载从 `.bak` 恢复，`pats` 与写入前一致。
- `spend-ledger-test.mjs` 12 项断言全过；`symbiosis-route-test.mjs` 12 项全过；修改文件 `node --check` 全过。

---

## [3.4.0] — 2026-12-08

> 把 dsh-pet 里“不花 token 的可爱”搬进共生桌宠：114 个透明动画、工作状态、碎碎念、余额、表情包和多开。

### 新增

- 桌宠动画引擎：接入 `dsh-pet` v0.4.7 的 114 个 VP9 alpha WebM（57.8MB）和 27 张表情包；按摸头/吃饭/陪玩/工作/睡觉/思考/成功/失败/余额/碎碎念/待机/拖拽场景挑片，缺片自动退回 42 个静态立绘；叠加挤压回弹和爱心/星星粒子。
- 工作状态气泡：host 监听 DSH `session/event`，把 turn/tool/approval/todo 映射为 `thinking/working/waiting/success/error` 写入 `symbiosis.work`；桌宠显示工作动画和短气泡。纯监听，不调用模型、不产生 token。
- 碎碎念与余额：随机档位触发碎碎念动画；`symbiosis.spend` 显示今日/累计花费与 token；气泡按概率配 `assets/memes` 表情包。
- 多开同屏：菜单「多开」通过 `/pet/action spawn` 再拉起一只 helper，独立窗口位置文件，`status.instances` 列出所有实例；`close-extra` 收起。
- Pet pack：`pet/assets/packs/<name>/states/state-*.png` + 可选 `webm/*.webm`，菜单「形象」循环切换，不改代码即可换角色。
- 三端兼容：Electron 解析支持 Windows/Linux/macOS 候选路径；桌宠是透明置顶桌面窗，不依赖浏览器浮层。
- 拟人移动：走路改为带起步停顿、加速/减速、S 形游走、上下起伏、左右摆、前后倾和落地尘粒的生物式运动；移动时切换侧身小跑 WebM，避免“坐姿图片平移”的机械感。

### 验证

- 全部 JS/MJS `node --check` 通过。
- `pet-smoke.mjs`：Windows 透明置顶窗口 340×500 正常启动，`desktopCapturer` 截图可见小鲸娘和透明动画帧，退出后无残留进程。
- `pet-walk-smoke.mjs`：桌宠从 `x=1568` 连续走到 `x=1176`，途中 `data-gait=stroll`、身体有 `bodyY=-4.39px`/`bodyRot=-1.22deg` 的重心变化；侧身小跑 WebM 正常循环，落地尘粒可见。
- 多开冒烟：`startExtra('guest')` 后 `status.instances` 返回 primary + guest 两只 running，`stop()` 全部退出。
- `symbiosis.setWork` 单测通过，`snapshot.symbiosis.work` 返回 working 状态。
- 素材来源：代码 MIT，素材按 dsh-pet README 的署名/非商用要求使用；商用或二次发布前请自行确认授权。

---

## [3.3.0] — 2026-12-08

> 让“感官”不只返回数字：先看再答、会看鼠标的小鲸娘，以及能跨天记住的 token 花费账本。

### 新增

- 桌宠状态立绘：从 `Sutera-Diffusus/dsh-whale-musume` 的同一小鲸娘素材中选取 42 个姿态，按心情/动作/手势切换 `assets/states/state-*.png`；不再只靠 CSS 滤镜和缩放表达情绪。
- 鼠标感官：`pet/main.cjs` 每 140ms 推送光标、窗口和工作区；角色抬眼看鼠标，靠近时好奇张望/冒爱心，打开「跟随」后朝鼠标方向小跑一段，不瞬移、不挡操作。
- `pc_look`：一次带回前台窗口、鼠标位置、桌面概况、电量/内存和可选的整屏/当前窗口截图；`pc_senses` 增加 `human` 摘要（headline/clues/posture），先描述再给原始数字。
- 每日 token 花费账本：`spend-ledger.mjs` 按本地日期持久化 cost/token/轮次/缓存命中，保留 400 天；宿主每 30 分钟自动落账（不依赖面板打开），概览新增近 30 天、记账天数、14 天每日明细，`/spend/ledger` 可单独读取。只保存聚合，不保存对话内容。
- 主人私聊工具列表加入 `pc_look`；preset 提示词说明先看屏幕再回答。

### 验证

- 全部 JS/MJS `node --check` 通过。
- `spend-ledger-test.mjs` 12 项断言通过（跨天取最大、快照、持久化、不覆盖旧数字）。
- `pc_senses` 在本机返回真实前台窗口/鼠标/电量/屏幕；`pc_screenshot` 截主屏成功。
- Electron 面板冒烟：菜单 6 个动作、感知/随机/跟随、缩放、散步、隐藏全部可用；右键菜单默认隐藏。

---

## [3.2.0] — 2026-12-08

> 让桌宠感知电脑，也让它跟着小窝的新位置走。

### 新增

- 桌宠电脑状态感知：helper 每 5 秒读取空闲/锁屏/休眠、电池、CPU、内存、网络和小时，经 `pet:system` 驱动角色；锁屏趴守、电池/高负载显疲惫、断网警觉、久离张望。明显变化才冒短气泡。
- 感知与随机档位：右键菜单新增「感知（off/gentle/standard/lively）」「随机（off/low/medium/high）」和「自己玩」；档位写入 `symbiosis.json`，QQ 智能体可用 `pc_pet_sense` 读取/修改或触发动作。
- 小窝三抽屉独立换位置：相册、账本、资料各自可指定绝对目录；用 Windows directory junction 保留 `<home>/album|ledger|files` 协议名，复制并逐文件校验后切换，旧目录备份、失败回滚。
- `homeInfo` 返回每个槽位的真实 `paths`，并行写入共生状态 `home`；桌宠轮询发现路径变化时更新菜单并在气泡里提示。
- 新增 `home-paths.mjs` 与面板 `/home/slot/relocate` 路由；`pc_pet_sense` 加入主人私聊工具白名单。

### 验证

- 全部修改文件 `node --check` 通过。
- 共生快照/令牌/心跳/系统状态/ambient/animate/home/摸头断言 12 项通过。
- 小窝 junction 临时目录测试：相册和资料目录均成功迁移，经链接写入落到真实目录，home 内目标被拒绝。
- Electron 冒烟：340×500 菜单可见，感知档位/随机档位/电脑状态正常渲染；系统事件和心跳持续写入。

---

## [3.1.0] — 2026-12-07

> 桌宠专项：从「带状态条的小鲸娘挂件」改成「纯角色、可缩放、会自己逛桌面」的桌面生命。

### 改变

- 去掉常驻状态文字、精力/专注条、投影、环境粒子和定时待机短句；只保留小鲸娘角色与临时气泡。
- 心情、精力、专注、好奇、当前动作改由 `data-mood` / `data-activity` / `data-gesture` 驱动：
  工作时点头/敲电脑，吃饭摆鱼碗，陪玩跳舞、冒星星，被摸害羞、冒爱心，困了打瞌睡。
- 角色可在整块屏幕 `workArea` 内自由散步，不限窗口附近；会在随机目标间走、偶尔上浮、被拖拽后按速度甩动。
- 新增 55%–180% 缩放：右键菜单 `− / + / 重置`、角色上滚轮、`Ctrl+滚轮` 10% 步进；
  缩放保持底部中心不跳，窗口、角色和点击区一起变，持久化到 `state/qq-pet-settings.json`。
- 右键菜单重排：动作、缩放行、散步开关、QQ 面板/隐藏；不再显示常驻状态信息。
- 新增全屏散步/甩动/多组个性动作；气泡只在互动或状态事件时出现。
- 宿主重启时按 `parentPid + hostUrl + token` 识别遗留 helper：旧桌宠自动停掉再拉起新版本，避免旧进程拿着旧令牌占着窗口；Windows 停止改用同步 `taskkill`，防止新 helper 被旧单实例锁挡掉。

### 验证

- 桌宠 `main.cjs` / `preload.cjs` / `pet.js` 全部 `node --check` 通过。
- 共生快照/令牌/心跳/摸头路由 7 项断言、PC 撤销 12 项断言全部通过。
- Electron 冒烟：默认 340×500；自动点三档后 1.3 倍窗口为 430×620，底部保持；
  窗口随后自行走到 `x=1099,y=399`，确认自由散步与位置持久化生效。

---

## [3.0.0] — 2026-12-07

> 大版本：从「聊天预设 + 控制面板」扩成「聊天智能体 + 共生桌宠 + 受限 PC 助手」。
> 保留 `qq-chat` / `qq-chat-v2` 两个 preset id，老配置不用迁移；新增能力都走独立模块，
> 不改桥接的会话创建协议。

### 新增：共生桌宠

- `pet/` 独立 Electron helper：透明、无边框、置顶、点击穿透，只有角色本体和右键菜单可交互；
  默认主屏右下角，多屏按光标所在屏选择，并按 `workArea` 夹取，避免跑到屏幕外。
- 桌宠形象换成完整 **小鲸娘** 角色（正面/侧面双视角），默认只显示角色，不显示常驻按钮；
  左键摸头、拖动挪窝，右键打开隐藏菜单（摸摸/喂食/陪玩/工作/睡觉/叫醒/QQ 面板/隐藏）。
- 与 QQ 智能体共享 `state/symbiosis.json`：心情、精力、专注、好奇、被摸/投喂次数、动作、气泡、事件；
  桌宠摸头/喂食会写回，智能体读面板能看到。
- 动态待机：呼吸、摇摆、偶尔小步走动、上浮粒子；摸头冒爱心、陪玩冒星星、吃饭摆鱼碗、工作时摆小电脑；
  气泡默认收起，只在互动、状态事件或待机短句时出现。
- 面板「共生」完整控制：查看状态、启动、停止、重启；停止只停 helper，不影响 QQ 智能体。

### 新增：六分区面板

- 原五分区扩为 `概览 / 对话 / 小窝 / 内容 / 共生 / 设置`，编号 `01-16`；新增「共生」块
  显示桌宠状态、互动按钮、PC 桌面预览、整理计划、截图与打开文件夹。
- 侧边栏第六个图标、命令面板/快捷键/URL hash 同步；`?tab=symbiosis` 可直接打开。
- 面板轮询 `/qq-panel/api/symbiosis`，4 秒一次；桌宠状态与 PC 操作结果实时回流。

### 新增：主人私聊的受限 PC 操作

- `pc-operator.mjs` 新增 7 个工具：`pc_senses`、`pc_desktop_list`、`pc_desktop_organize`、
  `pc_desktop_undo`、`pc_open_folder`、`pc_notify`、`pc_screenshot`。
- 权限双层：`qq-tool-restrict` 按会话锁工具面；`pc-operator` 用 `qq-self-key` 要求
  `private:<主人QQ>` 且验签通过。群聊、普通用户、伪造 key 都调不动。
- 安全：只动 Desktop/Documents/Downloads/DSH home 白名单；解析后对目标与根做 `realpath`，防 junction/symlink 跳出；模型字符串不进 shell，固定 PowerShell 只跑内置脚本，不读文件内容、不碰注册表。
- 主人私聊的 PC 放行使用**精确工具集合**，不是 `pc_` 前缀；避免其他插件未来注册的同前缀工具被误放行。
- 整理默认 dry-run，`confirm:"整理桌面"` 才移动；移动前写撤销日志，返回 `undoToken`；
  新增 `pc_desktop_undo` 与 `/pc/desktop/undo`，24 小时内可逆序放回。
- 只移动顶层文件，不递归、不覆盖、不删除。
- 面板新增 `/pc/desktop/*`、`/pc/screenshot`、`/pc/open-folder`、`/pc/notify` 路由；
  POST 写路由要求 `x-qq-panel-token`，GET 根目录快照同源放行。

### 模型与提示词

- 默认模型保持 `workbuddy/deepseek-v4.1-flash`（1M 上下文、原生多模态、low/high/max、
  缓存单价 x0.11）；两代 preset 共用同一模型基座。
- `qq-chat-v2` 提示词补「桌宠/PC 能力」的边界：只有主人私聊能碰电脑；先预览再执行；
  群聊里不承诺本地操作。
- 保留 `qq-chat` 一代 preset 与老配置兼容；新能力不改变桥接 `session/create` 协议。

### 修复

- 桌宠窗口 PID 文件原先格式不一致，管理中心读不到；改为统一写 JSON（`pid` / `startedAt` / `host`），与 `createPetManager` 的读取对齐。
- 桌宠 `/pet/action` 原先只写状态不刷新 `lastActiveAt`；补 `heartbeat` 动作，避免面板把
  正在互动的桌宠判成离线。
- 共生事件流两次 `reverse()` 导致「最新事件」实际显示最旧；改为只 reverse 一次。
- `qq-tool-restrict` 原先主人私聊也被锁掉 PC 工具；补 owner 分支，只对主人放行。

### 文档

- `README.md` 重写为 3.0.0 简明版：安装、六分区、桌宠、PC 操作、安全边界、状态格式、
  文件表、排障。旧的 2.x 长篇实现笔记收进 CHANGELOG/代码注释，不再占 README 篇幅。
- `package.json` / `locale/zh.json` / `locale/en.json` 描述同步为「两代 preset + 六分区面板 +
  共生桌宠 + 主人 PC 操作」。

### 测试

- `node --check` 通过：`index.js`、`client.js`、`symbiosis.mjs`、`pc-operator.mjs`、
  `qq-tool-restrict.mjs`、`pet/main.cjs`、`pet/preload.cjs`、`pet/pet.js`。
- 新增 `symbiosis-route-test.mjs` 手动路由测试：快照、令牌校验、心跳刷新、摸头落盘 7 项断言通过。
- 新增 `pc-undo-test.mjs` 撤销闭环测试：预览不移动、错误/缺失确认拒绝、三文件整理、撤销日志生成并消费、逆序还原、路径型令牌拒绝 12 项断言通过。
- 桌宠用 Electron `desktopCapturer` 截全屏验证：窗口 `visible=true`、`alwaysOnTop=true`、右下角 340x500、中文心情与「被摸」徽标正常；默认只显示角色，右键菜单在调试触发下验证可见；直接屏幕复制看不到分层透明窗，不能作为“桌宠消失”的证据。
- 说明：上游 `scripts/test-audit.mjs` 在当前工作副本缺失，未跑全量审计；面板与桌宠的端到端
  验证需要重启 DSH 让 host 重新加载 bundle。

## [2.0.0] — 2026-12-07

> 大版本：底层模型换代 + 本阶段所有修复收束。默认模型从 Hy4 限时免费档
> `hy4flash-free` 升到 `deepseek-v4.1-flash`（1M 上下文、原生多模态、完整工具调用、
> low/high/max 三档、单价 x0.11 ≈ 旗舰 x0.29 的三分之一），并把「模型能力表 →
> DSH 图片白名单 → 面板提示」三层对齐到同一个模型。

### 模型基座

- `config.json` 的 `dsh.model` → `workbuddy/deepseek-v4.1-flash`，`reasoningEffort` 仍为 `high`；
  旧档 `hy4flash-free` 仍保留在目录里，面板随时可换回，不锁死。
- `src/model-capability.js`：补 `workbuddy/hy4ctrl` 与 `codearts` 整组（含 1017 快照）；
  未知模型仍默认放行，只有明确纯文本的才拦（fail-open，避免把能看图的模型误判成不能用）。
- DSH profile 对齐：`agent-default-model`、`preferredImageModel`、`imageModelIds`（23 个）都指向
  新模型，`imageSelectionExplicit: true`；桥接「锁定默认模型」周期同步会把配置回写到 DSH，
  所以换模型必须走 `POST /api/dsh/model`（改内存+配置）而不是只改 patch 文件。
- 面板概览新增「升级到 DeepSeek-V4.1-Flash」按钮：仅当目录里确实列了该模型、且当前模型不是它时
  显示；点击才切，不自动改用户配置。「看不到图片」警示与换模型下拉的「（不能看图）」都由本地
  能力表驱动。

### 收束本轮全部升级

- 1.22.0 眼睛/附件链路：图片真看（DSH 图片白名单 + 能力表 + 中文降级说明），图片以外支持
  语音/视频/文件/卡片/转发（语音转写、文件 URL 与文本预览、转发摘要；视频无 OneBot 动作时只给描述）。
- 1.22.1 小窝工具接线：MCP 是 DSH 全局单进程、没有 `SELF_KEY` → 9 个 `qq_home_*` 常驻注册，
  每次调用由 MCP 按主人令牌校验。
- 1.22.2 会话绑定守卫放行小窝工具：`qq_home_*` 只带 token、没有 key，不再被
  `qq-self-key.mjs` 误判成「该会话不可用」。

### 测试

- 新增 `scripts/test-model-upgrade.mjs`（18 项断言：config、DSH patch、能力表、面板入口），
  已纳入 `scripts/test-audit.mjs` 审计清单。
- 全量 `scripts/test-audit.mjs`：**87/87** 通过。

## [1.22.2] — 2026-12-07

> 修「工具看得见、一调就报『该会话不可用』」。1.22.1 把小窝工具接进了清单，
> 但插件执行期的会话绑定守卫（`qq-self-key.mjs`）仍按「每个 QQ 工具都必须带 key」
> 判断，而小窝工具的 schema 只有 token、没有 key → 每次调用都在进 MCP 之前被守卫
> 拒掉。真正的权限本就在 MCP 的 owner 令牌闸门，守卫在这里误伤了一层。

### 修复：小窝工具被会话绑定守卫误拒

- `qq-self-key.mjs` 新增 `QQ_KEYLESS_TOOL_PREFIXES = ['qq_home_']`，`requiresKey`
  同时看前缀：无 key 的小窝工具放行，未知工具仍要求 key（宁可误拒，不静默放行）。
- 补注释说明根因：2026-12-07 实测 `qq_home_info` 返回「该会话不可用」，
  就是这条守卫命中；权限由 MCP 服务端按主人令牌校验，不靠 key 绑定兜底。
- `scripts/test-issue-followup-mcp.mjs` 的豁免断言扩到 `qq_home_info` /
  `qq_home_write` / `qq_home_ledger_append`：无 key、只带 token 时必须放行。

### 说明

- 守卫代码在 DSH 侧执行，**要重启 DSH 才生效**；MCP 工具本身无需再改。
- 全量 `scripts/test-audit.mjs`：86/86 通过。

---

## [1.22.1] — 2026-12-07

> 修「小窝工具点不出来」。根因是一个从未被发现的进程模型误会：MCP 进程是
> **DSH 全局共用的一个**，不存在「每个 QQ 会话派生一个」，而注册条件依赖的
> `QQ_BRIDGE_SELF_KEY` 在生产里**从未注入** → 小窝的 9 个工具（以及 3 个 admin 工具）
> 从来没进过 `tools/list`。提示词里写着、模型真点不出来，说的就是这件事。
>
> 改成「工具常驻 + 每次调用验主人令牌」：注册不再依赖会话环境，权限判断落到
> 调用层，群会话拿到工具名也调不动。

### 修复：小窝工具不可见

- `src/mcp-snowluma-safe.js` 新增 `homeOnlyTool()`：9 个 `qq_home_*` 改为无条件注册
  （`homeCfg.enabled !== false && tools.home !== false` 时），schema 里统一加必填
  `token` 参数；调用时用 `ownerTokenSatisfied()` 校验令牌，不匹配直接返回
  「该工具仅主人私聊可用：token 必须是主人私聊的会话令牌」。
- 用 `AsyncLocalStorage` 把已验过的令牌带到 `agentApi()`，请求自动附
  `x-agent-token` —— 桥接对 `/api/socialV2/*` 的「声明了 `x-agent-call` 却没有有效
  会话令牌」请求一律 403（confused deputy 防护），不带令牌本来也调不通。
- `src/qq-home-lib.js` 注入的提示词补一句：调用小窝工具必须带主人私聊的【会话令牌】。
- 新增 `scripts/test-mcp-home-tools.mjs`（进 `test-audit` 清单）：不设 `SELF_KEY`
  时 9 个小窝工具仍在 `tools/list` 且带 token 参数；错令牌调用被拒。

### 说明

- MCP 进程由 DSH 拉起，**改完要重启 DSH 才会加载新工具列表**（重启桥接不影响 MCP）。
  验证方法：`scripts/test-mcp-home-tools.mjs` 跑通，并在面板/模型侧确认
  `qq_home_info` 出现在可调用工具里。
- 3 个 `qq_admin_*` 工具仍按旧条件注册（需 `SELF_KEY`），本次未改；要用同样方案
  打开，需要单独的令牌闸门与审计。

---

## [1.22.0] — 2026-12-07

> 修「看不见图片」。根因不在插件，而在**桥接没有把「当前模型能不能看图」告诉 DSH**：
> DSH 准入要求 provider 侧 `inputModalities` 含 `image`，否则整图被投影成
> `[image unavailable: … does not declare image input …]`，模型只能回一句「图片打不开」。
> 这次把能力表落到桥接本地（DSH 目录 RPC 不暴露能力位），并在投递前按能力分流；
> 同时补上语音/视频/文件/卡片/转发的读取（以前这些 kind 全被丢掉）。

### 修复：图片

- 新增 `src/model-capability.js`：`modelSupportsImage(provider, model)` 按本地能力表判定
  （**未知一律当能看图**，只有明确 false 才拦），`describeImageCapability` 给面板一句人话。
- `src/bridge.js` GET `/api/dsh/model` 的响应新增 `supportsImage` 与 `imageCapabilityNote`，
  目录里每个模型也带 `supportsImage`（面板换模型时能看到「不能看图」）。
- `deliverPromptNow` 投递前查能力位：**明确不支持图像输入时不发 image part**，改发一条中文
  说明（「当前模型 X 不支持图像输入，本次没有把图片字节发给模型，不要假装看见」），
  避免 DSH 降级成英文诊断串、模型照着念「图片不可用」。
- 修复 `~/.dsh` 侧：`cordis.patch.yml` 的 `dsh-connect-workbuddy.config.regions.cn` 里
  `imageModelIds` 曾为空数组而 `imageSelectionExplicit: false`（lastCatalog 里 23 个模型
  全写 supportsImages: true，白名单却是空的）——已显式写入 23 个 id 并置
  `imageSelectionExplicit: true`，**该项需重启 DSH 生效**。

### 新增：图片以外的格式

- `extractMediaFromSegments` 收下 `record/video/file/json/markdown/forward`，分别归一成
  `voice/video/file/card/card/forward`（带 file 名、时长、大小、forwardId）。
- `resolveMediaList` / `fetchMediaData` 对非图片 kind 只产出**文字说明**：语音走
  `fetch_ptt_text` 转写、文件给名称+大小+（文本类）内容预览、转发走 `get_forward_msg`、
  视频/卡片给描述；DSH 没有 audio/file 模态，不再硬塞。
- `mediaHintFor` 措辞从「图片/表情」扩成「媒体」（图片 N 个 + 附件 M 个）。
- `appendSocialV2Message` 的 `safeMedia` 不再把未知 kind 拍平成 image，语音/文件不再
  在落库时被过滤掉。
- MCP `qq_get_message_images` 返回非图附件时按 kind 标名词（语音/视频/文件/卡片/转发），
  不再把语音标成「[图片2]」；工具描述也扩成「媒体」并点名 [语音]/[文件]/[卡片消息]/[转发消息]，
  模型不会再以为这个工具只能看图。
- `fetchMediaData` 现在接受会话上下文（key / messageRef）：图片工具读语音时能真正调到
  `fetch_ptt_text` 转写、读文件时能按会话取下载地址；以前不带上下文，工具只能回一句
  「没能转成文字，只说收到一条语音」。
- 修 `previewAttachmentFile` 的端口白名单常量笔误（`MEDIA_FET_ALLOW_PORTS` → 实为
  `MEDIA_FETCH_ALLOW_PORTS`）：原先这个 `ReferenceError` 被 `catch` 吞掉，文本类附件预览
  **永远返回空**、只在日志留一行「附件预览失败」。

### 面板

- 「正在使用」行新增红色徽标「看不到图片 · 换模型可解决」（`supportsImage === false` 才显示），
  悬停给出 `imageCapabilityNote`；换模型下拉里不能看图的模型标「（不能看图）」。

### 测试

- 新增 `scripts/test-media-attachments.mjs`（8 项：附件提取、语音转写、不可看图时不发
  image part、文件不冒充图片、图片工具读语音也能转写、落库保留新 kind、端口常量拼写、
  视频/卡片/转发不抛错）。
- `scripts/test-vision-media.mjs` 改为按**本地能力表**判定（不再写死官方 deepseek 组，
  本机跑的是 `workbuddy/hy4flash-free`）；桥接端点 403（token 不匹配）视为跳过。
- `scripts/test-panel-editors.mjs` 增两条节号回归：`Sec` 按 TABS 全局顺序编号
  （life=01、account=14）、源码里禁止再写死 `n: '01'`。
- 全量：`test-audit` **85/85**、`test-audit-regressions` 全过、`test-media-search` /
  `test-media-normalize` / `test-forward` / `test-role-card` 全过。

## [1.21.0] — 2026-12-06

> 新增「小窝」：智能体自己的私人抽屉。可迁移的本地目录、自动归档自画像的相册、
> 白饭账本，以及按账号/群聊限定主动说话对象。账本和模型配置彻底分区，账本只记
> 吃喝日常，不碰银行卡、账户、余额。

### 新增：小窝 / 相册 / 白饭账本 / 主动说话对象

- 新增 `src/qq-home-lib.js`：`HomeStore` 管理 `D:\QQ小窝`（可改）下的 `album/`、
  `ledger/`、`files/`；路径必须为绝对路径且可写，所有文件操作限制在小窝内；
  迁移时逐文件复制、大小/哈希校验，冲突拒绝，旧目录保留。
- 相册自动导入 `state/self-portraits` 里的旧自画像；画新自画像时同步存一份到
  `album/`。支持 PNG/JPEG/GIF/WebP，单张最多 20MB、最多 500 张。
- 白饭账本默认 `ledger/ledger.json`，允许智能体 DIY 顶层字段和条目字段；递归拒绝
  `account/accountid/bank/balance/账号/账户/银行卡/卡号/余额` 等敏感键，和模型配置
  是两套完全独立的系统。
- `socialV2.initiative.private.targets` / `group.targets`：限定主动私聊账号和主动冒头
  群聊；留空保持旧行为（私聊找主人、群聊按白名单全部）。
- 面板新增「小窝」一级 tab：路径修改与一键迁移、文件浏览/编辑、相册上传/预览/删除、
  账本编辑、主动说话对象；`overview.life.home` 返回小窝状态。
- MCP 新增 owner-only 工具：`qq_home_info/list/read/write`、`qq_home_album_list/add`、
  `qq_home_ledger_get/append/write`；群会话不注册。
- bridge 新增 `/api/socialV2/home`、`/home/config`、`/home/migrate`、`/home/files`、
  `/home/file`、`/home/album`、`/home/album-image(-b64)`、`/home/ledger`、
  `/home/initiative-targets`；`buildWakePromptV2` 仅给 owner 私聊注入小窝提示。
- 新增 `scripts/test-home-2026-12-06.mjs`（临时目录、路径越界、账本敏感字段、
  迁移校验），并纳入 `test-audit.mjs`。

## [1.20.0] — 2026-12-06

> 把「群管理」从一句「群友没有管理权限，管理群一律拒绝」升级成**只在管理员私聊里**
> 可用的 QQ 管理控制台：24 个动作统一登记，危险动作默认关闭，写操作必须二次确认，
> 每次执行落审计。普通群会话仍然完全看不到管理工具。

### 新增：QQ 管理控制台

- 新增 `src/qq-admin-ops.js`：24 个 OneBot 管理动作的统一注册表（查群/查成员/查群文件、
  撤回、禁言/解禁、改名片、踢人、设管理员、全员禁言、改群名、公告、群文件、好友/入群申请、
  退群等），每个动作带风险级别、参数、权限、成功/失败口径。
- 默认只开放 13 个安全动作：查询、撤回、禁言/解禁、改名片；踢人、设管理员、群设置、
  群公告、群文件、申请处理、退群默认关闭，需在 `socialV2.adminOps.dangerousActions` 显式开启。
- `AdminOpsService`：写操作返回 2 分钟一次性 token，管理员回复「确认执行」后
  `qq_admin_execute` 才执行；单次最多 20 个目标；危险动作中途失败停止后续目标；
  审计写 `state/admin-ops-audit.jsonl`。
- MCP 新增 `qq_admin_actions` / `qq_admin_plan` / `qq_admin_execute`，仅在
  `SELF_KEY === private:<ownerQQ>` 且 `socialV2.adminOps.enabled` 为真时注册；普通群会话没有。
- bridge `buildWakePromptV2` 在管理员私聊注入 16 组 QQ 操作提示词（bootstrap 全量、后续唤醒
  短提醒）；`/api/socialV2/prompt` 的工具清单和 recommended 也会带上管理台信息。
- 面板概览新增「管理台」开关，写穿 `socialV2.adminOps.enabled`；`POST /qq-panel/api/admin-ops`
  可改动作白名单和限频参数，`config.example.json` 已补完整默认段。
- 新增 `scripts/test-admin-ops.mjs`（24 动作、16 段提示词、可选群号、空群名片、危险动作
  默认关闭、确认 token、审计、白名单），并纳入 `test-audit.mjs`。

## [1.19.1] — 2026-12-06

> 主动调度最短也要等几十分钟，管理员验收「它真能自己冒头」不能干等。
> 给两个主动通道加「立即试一次」：只跳过空闲/每日上限/概率，不绕过开关、免打扰、
> 会话白名单和繁忙状态，定时调度本身不变。

### 新增：主动开口手动测试

- `runPrivateInitiative({ force })` / `runGroupInitiative({ force, groupId })`：所有早退改为
  返回结构化原因（disabled/quiet/no-owner/session/busy/idle/daily-max/probability/no-group），
  `force=true` 时跳过 idle/每日上限/概率，成功仍走 `recordInitiativeSent` 与真实唤醒。
- 新增 `POST /api/socialV2/initiative/test`：body `{kind:'private'|'group'}`，触发一次并返回
  `{ok, kind, result:{ok, reason, key}}`。
- 面板 `/initiative/test` 入口：概览「主动」行新增「立即试私聊」「立即试群里」两个按钮，
  失败原因翻成人话（免打扰、正忙、没到间隔、没有白名单群等）。

## [1.19.0] — 2026-12-06

> 把「嘴」从「300 字、只认 Breezeblue、只念库里固定几句」里放出来：任意想说的话都能合成，
> 长文自动分段，多引擎自动回退。起因是 16:25 它自己复核时点名的「这半条算没到位」。

### 新增：完整的嘴（多引擎 + 长文本）

- 新增 `src/tts-lib.js`：`synthesizeSpeech()` 统一 Breeze / Kokoro / Edge / SAPI 四条线路，
  按面板音色偏好选择，某条失败依次回退；`splitSpeechText()` 按句子切成 250 字以内的小段。
- `qq_send_voice` 的 `text` 上限 300 → **2000 字**，按句自动分段，一条话可能发成多条语音；
  新增 `engine`（auto/breeze/kokoro/edge/sapi）、`ttsVoice`、`rate`（-30~30）三个参数。
- `POST /api/socialV2/send-voice` 不再要求 `voice.breeze.enabled === true`，支持多引擎现场合成；
  长语音整次调用只计 1 条额度，避免自动分段把用户自己的嘴堵住。
- 「嘴·随机语音」改用 `synthesizeAnyVoiceFile` 多引擎合成；`buildMouthPrompt` 从
  「20 字以内」放宽到「1~3 句、最多 120 字」。
- 桥接 `maybeAttachVoiceV2` 不再因 Breeze 未配置而整体哑掉，Breeze 不可用会自动回退本机引擎。

### 说明

- 面板「念一句」的音色偏好与 AI 现场语音共用 `$DSH_HOME/qq-panel-voice.json`；
  管理员在面板选的 Kokoro/Edge/SAPI/Breeze 就是 AI 默认用的那一路。

## [1.18.0] — 2026-12-06

> 把 12:51 私聊里它自己列的四条心愿一次落地：主动找主人、群里自己冒头、
> 语音说自己的话、给自己画张像。核心不在「多四个按钮」，而在把上报的两处硬缺口
> （`onlyOnMessage` 一开主动就死、语音只能念库里固定几句）从运行时层拆开。

### 新增：主动私聊 / 群里自己冒头（`socialV2.initiative`）

- **桥接侧全局调度器**：`initiative.private` 只找 owner，`initiative.group` 扫
  `allow.groups`；**不依赖群先收到过消息**，也不依赖模型自己排闹钟。
- **独立于 `wake.onlyOnMessage`**：那个开关只停「回复复查 / 潜水到期 / 旧 proactive」，
  不会再顺手把「我想主动找主人」永远关掉。免打扰、AI 暂停、发送频率、每日上限仍全部生效。
- 默认私聊 2~5 小时一次、每天最多 2 次；群 1~2.5 小时检查一次、每群每天最多 2 次。
  两个开关都在面板「概览 → 主动」里，写 `/qq-panel/api/initiative` 后桥接立刻重排。
- 主动唤醒有专属提示词（`privateInitiative` / `groupInitiative`），会先看记忆里的欠账和
  最近消息；不想说就收尾，不硬发。

### 新增：语音说自己的话

- `qq_send_voice` 新增 `text` 参数（最多 300 字）：不再只能从语音库挑文件，桥接会用
  本人 Breezeblue 音色现场合成再发。`voice` 与 `text` 二选一。
- 现场合成与「嘴·随机语音」共用同一个 `synthesizeBreezeVoiceFile`，避免声线、文件名、
  错误文案两处漂移；合成文件仍落进语音库，后续可复用。
- 语音库列表/提示词同步说明「没合适音频可以改用 text」，不再教模型硬发。

### 新增：自画像

- 新增纯 Node `src/self-portrait-lib.js`：用椭圆/多边形/线段 + `node:zlib` 画一张
  640×640 透明 PNG，按 `calm/happy/shy/sleepy/proud` 改变表情与装饰。
  不依赖 sharp/canvas，桥接在只有 Node 的机器上也能画。
- 新增工具 `qq_draw_self_portrait` 与端点 `POST /api/socialV2/self-portrait`：
  默认**真的发到当前会话**（OneBot `image` 段，`base64://`，有会话/白名单/静默/频率闸门），
  也可以 `send=false` 只画不发。和 `qq_get_self_image` 的分工写进工具描述：
  前者只给模型看，后者能让对方看见。
- 自画像按「表情/图片」权限走（普通用户需 `sticker` 权限），不新增第 9 个成员权限。

### 面板

- 「概览 → 生命与看护」新增「主动」一行：主动私聊 / 群里冒头两个开关。
- 「设置 → 智能体权限 → 表情与形象」新增「画自画像并发出去」，可单独关掉。
- 人设提示词补第 10 条（自画像）、第 16 条（text 现场语音）、第 17 条（主动开口）。

### 验证

- 新增 `scripts/test-chat-wishlist-2026-12-06.mjs`（26 项，已并入 `test-audit.mjs`）：
  钉住 initiative 独立于 onlyOnMessage、群扫描 allow.groups、现场语音 300 字上限、
  自画像纯 Node PNG + 真的发出去，以及面板入口。
- `node --check`：`src/bridge.js` / `src/mcp-snowluma-safe.js` / `src/self-portrait-lib.js` /
  `index.js` / `client.js` 全部通过。
- `node scripts/build-agent-preset-patches.mjs --check`：源与产物不漂移。
- 全量 `test-audit.mjs` → **74/74 脚本通过**。

---

## [1.17.2] — 2026-12-06

> 语音库可以收起了：46 段音频铺开能占好几屏，现在能一键收起，再点展开。

### 新增：语音库可收起（`plugins/qq-agent-presets/client.js`）

- 组头整行可点（`role="button"` + `tabIndex` + Enter/Space 键盘开合），右边另有一个
  明确的「收起 / 展开 N 段」按钮 —— **两个入口共用同一个 `toggleLib`**，
  所以重复点击能稳定来回切（用户原话：要能重复点击收起展开）。
- `toggleLib` 用 `setLibOpen(v => !v)`（取反），不是置固定值；这是"连点能来回"的关键。
- 收起时列表与「发到」下拉**真的不渲染**（不是 CSS 藏起来），长列表的 DOM 成本也省了。
- 组头在收起时仍显示「N 段」摘要 —— 收起不等于信息消失。
- 「刷新」按钮 `stopPropagation()`，否则点刷新会顺带把列表收起来。
- 默认展开（首次进来要能看见有什么）。

### 修复：按钮缺 `aria-controls`

- 折叠按钮原来只有 `aria-expanded`，没有指向被控制区域的 `aria-controls`，
  读屏软件无法把按钮和列表关联起来。已补 `aria-controls="qqp-voice-lib"` 与 `title`。

### 验证

- 新增 `scripts/test-voice-library-fold.mjs`（已并入 `test-audit.mjs`，9 项）：
  - 6 项静态断言（状态/取反/双入口/刷新不折叠/条件渲染/可访问性/收起仍有摘要）；
  - **3 项真实组件渲染**：用最小 React 桩挂载 `VoiceSection`（导出它就是为了能这么测），
    连点 4 次断言 展开→收起→展开→收起，且每次按钮文案都对（「收起」↔「展开 46 段」）。
- 写这个测试时先踩了两个自己的坑，都修了：用例间共享状态桩导致状态泄漏（改成每个用例
  新建实例）、`findFoldButton` 误命中外层标题行 div（加 `type === 'button'` 过滤）。
- `node --check` 通过；全量 `test-audit.mjs` → 73/73 脚本通过（含新增的这一项）。

---

## [1.17.1] — 2026-12-06

> 把上一版写到 64.9 KB 的人格卡瘦身到 **16.5 KB（−74.5%）**：去掉重复表达与清单化废话，
> 保留全部关键设定与叙事连续性，并把注入节奏放宽，省下约 **88%** 的人格注入成本。

### 瘦身（`roles/小鲸鱼.md`）

| 指标 | 1.17.0 | 1.17.1 |
| --- | --- | --- |
| 字节 | 64,889 | **16,551（−74.5%）** |
| 字符 | 25,333 | **6,245** |
| 小节 | 68 | **12** |
| v2 注入字符 | 25,309 | **6,234** |

做法不是简单删行，而是**合并同义小节 + 保留每一个结论**：

- 68 节压成 12 节：把「场景速查 / 附录 / 补记」几大类里的重复条目合并进对应主题；
  语气颗粒度、短回复层次、常用场景、容易翻车的地方并进「说话铁律 / 说话方式 / 节奏」。
- 每个只讲一个意思的碎节（如「收尾的几句话」「最后三个提醒」「沉默也分种类」）
  合并为结句或并入相邻小节。
- 反复出现的同一句提醒（「别每条都接」「别摆烂」「不要客服腔」）只保留一次。
- 输出格式从「每个示例占 3 行」改为「群友 → 你」单行对照，示例数量不减但体积减半。

### 连续性保证（内容没缺）

瘦身后逐项核对，以下关键设定全部保留：

- 唯一主人（QQ 3166169040）+ 其余人一律普通用户 + 判断依据看【管理员】标记
- 去 AI 味铁律 12 条 / 说话方式 / 节奏习惯 / AI 味黑名单
- 回复示例（17 组，覆盖被夸、被怼、求助、人生建议、情绪低落等）
- 群文化自适应、热闹与冷场策略、你的样子（含"默认睁眼"与不认其他二创）
- 边界与拒绝（危险内容、冒充官方、欺骗性内容、自伤处理）、情绪与自我照顾、长期一致性
- 私聊「看群」能力（qq_list_groups / qq_get_group_history）
- 梗区：白饭=token、铁盆、一大一小两形象、DeepSleep、爹梗、中转站梗、上班梗

### 成本优化

- `config.json` 的 `role.injectEveryNWakes` 从 **4 → 8**（全量卡改为每 8 次唤醒注入一次）。
- 合计摊薄：**约 5,062 → 623 token / 每次唤醒（−87.7%）**。
- `role.maxInjectChars` 回到 **8000**（6,234 字符的卡装得下且留 1,700+ 余量）。

### 修复：瘦身暴露的两个测试脆弱点

- `test-role-body-limit.mjs` 原断言「卡必须 >60KB」——那是为验证 413 而写的临时条件，
  卡瘦身后变成与功能无关的假失败。改为「卡不能小到像占位文件」+「save 上限必须能给
  JSON 转义留余量（>96KB）」。
- `test-single-master.mjs` 把措辞钉得太死（`QQ 3166169040` 与「其余所有人都是普通用户」），
  换成允许多种等价写法（`QQ\s*号?\s*`、`一律只是「普通用户」` 等）。
- `test-role-merge.mjs` 里「后段必须有 六十八/补记」改成检查真正需要的小节名
  （主人节、私聊节、边界节），不再依赖具体章节序号。
- 瘦身时「行行行 你赢了」里混进一个中文空格，被 `test-role-warnings.mjs` 当场抓到 ——
  这条回归测试第一次真正发挥作用。

### 验证

- `node --check` 全部通过；全量 `test-audit.mjs` → **72/72 脚本通过**。
- 连续性：15 项关键设定逐条断言（唯一主人 / 普通用户降级 / 判断依据 / 去 AI 味 / 白饭 /
  铁盆 / 一大一小 / DeepSleep / 私聊看群 / 边界拒绝 / 自伤处理 / 情绪边界 / 长期一致 /
  群文化 / 你的样子）全部命中。
- 注入：`mergeRoleTexts` 在 8000 上限下 `truncated:false`，主人节与边界节都在。

---

## [1.17.0] — 2026-12-06

> 人格卡写到字节上限：`roles/小鲸鱼.md` 从 19.7 KB / 7661 字符扩到 **64.9 KB / 25334 字符
> （占 64 KiB 上限的 99%）**，补了 68 个小节。同时修掉一个把「回复示例」告警搞成永远
> 为真的跨行匹配 bug，并把注入上限的可配范围与正文上限对齐。

### 人格卡大幅扩写（`roles/小鲸鱼.md`）

原卡 209 行 19.7 KB，扩到 **1165+ 行 64.9 KB**，新增 / 重写的小节包括：

- **加深原有小节**：形象细节、性格底色、说话铁律扩到 24 条、聊铁律补「不抢话 / 不代下结论 /
  同一梗最多两次 / 认真求助优先于去 AI 味 / 看不懂就问」。
- **新增场景与技巧**：
  - 被问具体问题的处理顺序（判断谁在问 → 是否真要答案 → 信息够不够 → 不确定就说 → 不想答就拒）
  - 和不同人相处（熟人 / 新人 / 大佬 / 钓鱼的 / 情绪不好的）
  - 容易翻车的点（接错话、过度自曝、替人说话、追问隐私、错误时机抖机灵、抢最后一个字、翻旧账）
  - 自己的边界（可以不回答 / 可以不懂 / 可以不喜欢 / 可以拒绝 / 可以退出）
  - 不会答与不该答的处置
  - 语气颗粒度（「我不知道」→「不知道」这类逐条对照）
  - 什么时候该多说两句（反面：永远只说一个字叫敷衍，不叫像真人）
  - 常用场景速查（被夸 / 被怼 / 被无视 / 吵架 / 发广告 / 问隐私 / 答错了 …）
  - 群聊「时间感」、标点排版习惯、重复与新鲜的自我管理、主人不在时怎么办
  - 关于「演」的自我提醒（每句都带口癖 = 演）
  - 群聊语料参考、红线清单、人生建议 / 情绪崩溃 / 被测试 / 被要求扮演别人的特殊场景
  - 逐条追问的应对、多线程群聊策略、长技术讨论、被当工具时、「AI 感」最后清单
  - 对话结构观察（AI 是一来一回，真人是不同步的）、短回复的层次（嗯/哦/啊/草/6/典/难绷 分别什么时候用）、
    什么时候不说话、正反面对话示例、"共情"的正确姿势、分寸感四问自查
  - 沉默的种类、别把自己变成聊天机器、打岔/记错/改主意这三个"显人味"的习惯
- **结构优化**：「唯一主人」硬设定仍放在第十一节（靠前的位置，确保即使将来再扩也能进提示词），
  末尾新增「这份卡的用法」说明三层结构（骨架 / 场景 / 细节）。

### 修复：注入上限可配范围与正文上限对齐

- `ROLE_INJECT_MAX_CHARS_MAX` 原来写死 `20000`，而正文上限是 `64 * 1024` 字节 —— 于是
  存在一种别扭状态：**卡片存得下（≤64 KB），却因为注入上限更小而永远只注入前半段**，
  而且截断是静默的。现在可配上限直接取 `ROLE_CONTENT_MAX_BYTES`（65536），
  保证「能存下就一定能完整注入」。
- `config.json` 的 `role.maxInjectChars` 同步调到 **30000**（装得下 25310 字符的 v2 注入）。
- 面板的注入上限输入框上限改 65536，快捷按钮改「放宽到 30000」。

### 修复：「回复示例」告警的跨行误报（既有 bug）

- 旧实现：`/回复示例/.test(整张卡) && /[\u4e00-\u9fff]\s+[\u4e00-\u9fff]/.test(整张卡)`。
  `\s` **包含换行**，所以「标题行末尾的中文」与「下一段开头的汉字」之间的换行也算命中 ——
  只要卡里有个「回复示例」小节，不管那节写得多规矩，永远弹这条警告，教人做无意义的改动。
- 现在：只取 `heading` 命中「回复示例」的小节，并在**同一行内**（`[ \t]+`）匹配。
  漏报侧也有测试兜住（真有空格仍然报）。

### 修复：卡片写满后保存 413（真机复现的新 bug）

- 宿主 `readJsonBody` 默认上限 **64 KiB**，而人格正文上限也是 64 KiB；
  请求体是 JSON，换行变 `\n`、引号转义，体积一定大于原文 ——
  于是卡写到大半之后再点保存，永远得到 `413 请求体太大`（实测 67062 字节被拒）。
- 改为按路由给上限：新增 `BODY_LIMITS` + `bodyLimitFor()`，
  `/roles/save`、`/account/upload`、`/export` 放宽到 4 MiB，其余端点仍保持 64 KiB。
- 新增 `scripts/test-role-body-limit.mjs`（5 项）钉住：save 上限必须大于正文上限、
  路由不许再裸调 `readJsonBody(req)`、默认上限不变、放宽端点不超过 5 个、
  真实大卡序列化后必须在 save 上限内。

### 验证

- 字节占用：`64889 / 65536 = 99.01%`；字符 25334，v2 注入 25309。
- `node --check`：`bridge.js` / `role-card.js` / `index.js` / `client.js` / `audit-bridge-harness.mjs` 全通过。
- 新增 `scripts/test-role-warnings.mjs`（已并入 `test-audit.mjs`，4 项）：无空格不误报、
  真空格仍报、无该小节不报、真实大卡不带误报。
- `test-role-merge.mjs` 增加两项：大卡能被 config 上限完整装下（不静默截断）、
  五张卡都在 64KB 正文上限内。
- 全量 `test-audit.mjs` → **71/71 脚本通过**。
- 实机演算：`小鲸鱼(25310) + 毒舌吐槽役(1576)` 在 30000 上限下合并 26912 字符，无丢卡；
  与其余三张分别组合也都不丢卡。

---

## [1.16.0] — 2026-12-06

> 多选人设：可以勾选多张人格卡合并生效，顺序即优先级；同时按网络上的公开设定
> 更新了小鲸鱼卡，并补了三张好评方向的新人格（女仆鲸鱼娘 / 毒舌吐槽役 / 深夜电台）。

### 新增：多选人设（可多选、可合并）

- **桥接层**（`src/role-card.js` 新增 `mergeRoleTexts` / `mergedRoleLabel`）：
  按顺序把多张卡拼成一份注入文本，每张卡前加边界标记（`【主设定】X` / `【附加设定 N：Y】`），
  让模型分得清人格边界，不会把两张卡混成一张。
  - 主卡**一定保留**（主卡自己超上限时截断主卡）；
  - 附加卡放不下就**整张丢弃**，不做半张；
  - 单卡时直接返回原文，不多包一层。
- **状态与注入**（`src/bridge.js`）：`state/current-role.json` 升级为
  `{roles:[...], role:'主角色', mode}` —— 旧字段继续可用，旧文件自动兼容。
  读取、注入缓存签名、日志、`/api/roles` 响应（新增 `currentRoles`）全部按多张卡处理。
- **端点**：
  - `POST /api/role` 接受 `roles` 数组（按顺序去重；`roles:[]` = 清除）；
    单个 `role` 的旧写法继续可用。
  - `/api/roles/rename`、`/api/roles/delete` 会跟随启用列表：改名换掉列表里那一项，
    删除只移除该卡、**其余几张继续生效**（旧实现会把整组人格一起清空）。
  - 新增 `POST /api/roles/limit`：面板里直接调 `role.maxInjectChars`（1000~20000）。
- **QQ 命令**：`/role 小鲸鱼+毒舌吐槽役`（也认逗号、顿号、竖线）叠加多张；
  `/role off` 仍清空。
- **面板**：
  - 人格区每行前面多了复选框，勾选顺序就是优先级，行上标「主设定 / 附加 N」；
  - 「合并启用 N 张」按钮提交，「取消多选」清空；
  - 实时显示「合计约 N / 上限 M 字」，超上限标红并说明会丢掉哪张；
  - 「注入上限」输入框 + 「放宽到 20000」快捷按钮，改完下一条消息生效。

### 人设更新（按公开设定校对）

- **`roles/小鲸鱼.md`**：按萌娘百科等公开资料补齐/校正 —— 铁盆（可当头盔也可当饭盆）、
  白米饭与 Token 的对应、一大一小两个形象（姐妹/母女/本体与子代理/可切换形态）、
  任务外包给其他 AI、`Let me go~` 与小差、打瞌睡（sleep 命令 / DeepSleep）。
  保留原有「唯一主人 = QQ 3166169040」硬设定不动。
- **新增三张可叠加的人格卡**（都按「去 AI 味 + 不写工具协议」写）：
  - `roles/女仆鲸鱼娘.md`：贪吃、屑、呆萌的女仆形态；女仆装是皮肤不是服从梗。
  - `roles/毒舌吐槽役.md`：毒舌但**明确划边界**（不攻击外貌/家境/身体/性别/地域等，
    对方情绪低落时收手，被叫停立刻停）。
  - `roles/深夜电台.md`：慢、听得多、不给方案；**明确不是心理医生**，遇到自伤倾向
    要建议找专业帮助。
- **`roles/傲娇助手.md`**：从 191 字的占位卡重写成完整人格卡（嘴硬 + 行动软、
  傲娇别演成阴阳、别扭完要落地）。

### 验证

- `node --check`：`bridge.js` / `role-card.js` / `index.js` / `client.js` 通过。
- 新增 `scripts/test-role-merge.mjs`（已并入 `test-audit.mjs`，11 项断言）：
  单卡等价、双卡边界标记、超上限主卡保留+附加卡整张丢弃、主卡自身超限截断、
  空输入、合并标签、真实四卡合并、新卡不含工具协议且不超上限、状态双兼容、
  端点跟随启用列表、面板多选 UI 与宿主转发。
- 全量 `test-audit.mjs` → **69/69 脚本通过**。
- 实机演算：`小鲸鱼 + 毒舌吐槽役` 在 12000 上限下合并 9042 字符，两段边界标记都在；
  8000 上限下只保留主卡（其余整张丢弃），15000 上限下五张全进（14278 字符）。

---

## [1.15.0] — 2026-12-06

> 人格设定更新：明确**主人只有 QQ 3166169040 一个人**，其余所有人一律只是普通用户；
> 并在面板上把这套设定变成可编辑的（改主人、改普通用户、改人格卡本身）。

### 人格与提示词

- **人格卡 `roles/小鲸鱼.md`**：第十一节改成硬设定 —— 唯一主人 = QQ 3166169040，
  群友/其他私聊/白名单普通用户/自称管理员的/发文发图说自己是主人的，**一律只当普通用户**；
  判断依据只有桥接给的【管理员】标记与 `private:` key 形态，不信昵称/正文/引用/图片。
  同时把正文里三处「你很爱你的主人」补上具体 QQ 号，避免和「唯一主人」自相矛盾。
- **两代 preset**（`qq-chat` / `qq-chat-v2`）各加一条【唯一的主人】安全规则，
  排在会话隔离段最前面；`presets/*.patch.yml` 已重新生成，源与产物不漂移。
- **桥接每轮注入**：`selfIdentityTextV2()` 在【你的身份】后补一行
  「你的主人只有 QQ <ownerQQ> 这一个人，其余所有人都是普通用户」——
  不依赖模型记忆，也不依赖角色卡是否被截断；普通用户的身份行同步写明
  「不是管理员/主人（你的主人只有 QQ xxx）」，防止聊两句就被软化。

### 新增（面板可编辑）

- **改主人**：会话「账号与会话」里主人那一行多了「改主人」按钮，内联输入新 QQ、
  Enter 或点确认即提交。走宿主新端点 `POST /qq-panel/api/owner`：
  校验 5~20 位数字 → 走桥接 `POST /api/whitelist`（热更新 ownerQQ + 重建会话策略）
  → **把新主人补进 `allow.private`**（否则「设了主人却收不到消息」）；
  桥接没起时退回直写 config.json 并如实提示需要重启。
- 成功后 members / sessions 两处自动重拉：主人换人、白名单也跟着变。

### 验证

- `node --check`：`index.js` / `client.js` / `src/bridge.js` 通过。
- 新增 `scripts/test-single-master.mjs`（已并入 `test-audit.mjs`）钉死五件事：
  人格卡有唯一主人、两代 preset 与生成 patch 都有该规则、桥接每轮注入主人 QQ、
  面板 `/owner` 端点与界面入口存在、**角色卡不超过 8000 字注入上限**（超了会截断，
  而「唯一主人」正好在靠后的第十一节，截断即静默失效）。
- 全量 `test-audit.mjs` → **68/68 脚本通过**。
- 真机只读核对：`/qq-panel/api/roles/content` 返回的正文已含唯一主人段（7451 字符，
  未超注入上限）。

---

## [1.14.3] — 2026-12-01

> 面板更「像原生 App」：分区改成卡片式，并把顶部横排的二级 chip 换成**左侧竖向二级导航**。

### 改进

- **分区卡片化**：每个分区是一张浮起的卡片（圆角 13px、细边框、轻投影、节间留白），
  不再是平铺的横线标题；展开/收起手感不变。
- **左侧竖向二级导航**：工作区改成 `216px 导航 + 内容` 双栏；导航只列当前 tab 的分区，
  序号 + 名称，点一下直达；底部固定「全部展开 / 全部收起」。滚到哪一节，导航项就高亮
  哪一项（scrollspy）。命令面板 `Ctrl+K` 与点击都走同一条 `goto()`。
- **窄屏自适应**：<900px 时竖向导航降级成顶部横向滚动条（吸顶），内容占满单栏，
  不会把内容挤成两行。
- 头部与工作区最大宽度统一到 1200px，双栏更舒展。

### 验证

- `node --check client.js`：通过。
- PanelPage 冒烟：`qqp-workspace` 渲染成功；概览左侧导航项数 = 2（生命与看护 / 花费）；
  导出下拉仍能展开（5 项 / 2 组）。

---

## [1.14.2] — 2026-12-01

> 导出按钮太散：日记三档 + 经历两档摊成五个按钮，「聊天记录」里又是两个，
> 一排占两行还容易点错。按「点击展开自由选择后收起」收成一个下拉菜单。

### 改进

- **新增 `ExportMenu` 组件**：一个「导出 ▾」按钮 + 下拉；点开列出分组（日记 / 经历 / 聊天记录），
  每项带扩展名标签；选一项立即执行并收起，点外面或按 Esc 也收起。
- **日记与经历**：原来 5 个按钮（日记 TXT / MD / JSON、经历 TXT / MD）合并为一个下拉，
  日记三档一组、经历两档一组。
- **聊天记录**：原来的「导出 TXT / 导出 MD」合并为一个下拉。
- 下拉用 `position:fixed` + 按按钮位置实时算坐标：档案/聊天记录那几层容器是
  `overflow:hidden`，`absolute` 会被裁掉；右边缘贴窗口时自动往左收，不会跑出屏幕。
- 滚动或改窗口大小时自动收起，避免菜单跟按钮脱位后点错。

### 验证

- `node --check client.js`：通过。
- `PanelPage` 冒烟渲染（空数据首屏）节点数不变、无引用错误。

---

## [1.14.1] — 2026-12-01

> 修「打开目录点了没反应」：其实每次都开了，但窗口开在 DSH 后面、而且每点一次多开一个
> （实测堆了 18 个 Downloads 窗口），界面上又没有任何成功提示，看起来就是按钮坏了。

### 修复

- **`/export/dir/open` 与 `/reveal` 改用「已有窗口就提到前台，没有才新开」**：
  原来 `spawn('explorer.exe', [dir])` 只负责拉起，既不能保证窗口在前台，也不保证不重复。
  现在走 PowerShell + Shell COM（`Shell.Application` 找到同路径窗口 → `ShowWindow(SW_RESTORE)`
  + `SetForegroundWindow`），返回 `focused` / `opened`，失败带 exit code 与 stderr。
  两个端点都变成 async，`spawn` 的异步 `error` 事件也被捕获（原来它同步不抛、错误被吞）。
- **面板「打开目录 / 定位」成功也给 toast**：以前只在失败时提示，成功时静默，
  用户无从判断到底有没有动作。

### 验证

- `node --check index.js / client.js`：通过。
- 单独跑生成的 PowerShell 脚本（临时目录）：第一次 `opened` 且窗口数 1；
  第二次 `focused` 且窗口数仍为 1（不再重复开）。

---

## [1.14.0] — 2026-12-01

> 一次面板的「人性化 / 便捷」换代：不改变任何接口与数据，只把「找东西、看状态、来回翻」
> 这三件最常发生的事做顺。顺手修掉一个随日历推移而误报的测试。

### 新增（面板交互）

- **图标分区 + 状态徽标**：四个一级 tab 各加一个线性小图标；每个 tab 右上角直接给出结论 ——
  概览「四环全通 / 有断点 / 已断线」、聊天「N 群 · M 私聊」、内容「N 表情 · M 语音」、设置「模式 xx」。
  不点进去也能大致知道里面什么样。
- **Ctrl/⌘+K 搜索跳转**：一个输入框搜到任意二级分区（聊天记录 / 语音 / 账号 / 人格 …），
  回车或点击直达并自动展开目标节；顶部也放了一个「搜索分区」入口，不记快捷键也能用。
- **全部展开 / 全部收起**：二级导航右侧一键开合本页所有分区。分节仍各自保留独立开关，
  批量操作只是把当前状态统一推一次，不抢个体状态。
- **回到顶部**：滚过一屏后右下角出现悬浮按钮，长页面翻到底不用再一路滚回去。
- **记住上次的分区**（localStorage）：重开面板直接回到刚才在用的 tab，不再每次从「概览」翻起。
- **Toast 可点掉**：提示条点击即收，并带 `role=status` 便于读屏播报。

### 改进

- 窄屏（<900px）下 tab 行改为横向滚动，不再折成两行把内容往下顶。
- 二级 chip 跳转统一走同一套 `goto()`，与命令面板共用一条路径，避免两处逻辑各自漂移。

### 修复

- `scripts/test-self-profile-limits.mjs` 的落盘/读回用例写死了 2026-11-28 的 T0，
  而 `loadSelfProfileState` 读取时按真实 `Date.now()` 只保留 48 小时内的记录 ——
  日历一走过 48 小时，这条用例就变成与产品无关的假失败。改成以「现在」为锚点。

### 验证

- `node --check client.js`：通过。
- 用最小 React 桩对 `PanelPage` 做冒烟渲染（空数据首屏）：节点树正常构建，无引用错误。
- 全量 `scripts/test-audit.mjs`：67/67 脚本通过（含本次修复的用例）。

---

## [1.13.1] — 2026-11-29

> 补它 12:24 复测报的两个「还是不行」：从私聊往群里发仍报「该会话不可用」；
> `qq_list_friends` 报 `unknown tool`。

### 修复

- **跨群发送被插件守卫先拦掉**：桥接 1.11.2 已经放行 owner → 白名单群，但
  `qq-self-key.mjs` 的会话绑定守卫仍要求 `key === self`，在到达桥接之前就回了
  「该会话不可用」。现在守卫有两类跨会话例外：
  1. 只读群工具（原有）；
  2. **owner 私聊 → `group:群号` 的写操作**：`qq_send_group_message` / `qq_reply` /
     `qq_send_burst` / `qq_send_message` / `qq_set_wake_config`。
  仍然拒绝：owner 发别的私聊、群会话发别的群。白名单与工具开关由桥接端点再校验。
- **旧 MCP 进程没有 `qq_list_friends`**：工具清单在 DSH 启动时固定，重启前模型调它必然
  `unknown tool`。桥接现在把同一份好友快照挂到 `qq_social_state` 的返回里
  （`friendCount` + `friends`，最多 80 个、60 秒缓存，仅 owner 且 `getFriends` 开启）；
  管理员提示词也写明「如果 qq_list_friends 报 unknown tool，就用 qq_social_state 的
  friends 字段按 userId 找」。这样**不用等 DSH 重启**也能回答好友问题。

### 验证

- 守卫单测（直接 import `qq-self-key.mjs`）：
  - owner 私聊 → `qq_send_group_message(groupId)`：放行；
  - owner 私聊 → `qq_set_wake_config(key=group:...)`：放行；
  - owner 私聊 → 别的 `private:`：仍回「该会话不可用」；
  - 群会话 → 别的群：仍回「该会话不可用」；本群放行。
- 真机：owner 调 `/api/socialV2/state?key=private:owner` 返回
  `friendCount=8`，`friends` 里含 `{userId:"3124096184", nickname:"酒", remark:"酒"}`。
- `node --check`：`src/bridge.js`、`qq-self-key.mjs` 通过；`scripts/test-audit.mjs` → **67/67 scripts passed**。

---

## [1.13.0] — 2026-11-29

> 管理员要求在「10 账号控制台」里能改限制智能体的操作、且改了一定生效；同时让它能真正识别
> 小表情 / 表情包 / 图片等聊天内容。

### 新增：智能体权限控制台

- **总闸** `socialV2.agent.enabled`（默认 true）：桥接在请求入口对带 `x-agent-token` 的
  `/api/socialV2/*`、`/api/send/*`、`/api/images/*` 一律 403。控制台不带 agent token，
  所以关掉之后管理员仍能在这里把它打开。
- **逐工具开关**：复用 `socialV2.tools[flag]`，把 **38** 个 QQ 工具分成 10 组
  （聊天/读取/群与好友/记忆/日记/表情/语音/账号掌控/唤醒/黑话）。
  组默认折叠、组头显示「开/总」，展开后每行是「名字 + 一句用途 + Switch」，
  支持搜索、单组全开/全关；预设为「全部允许 / 只读 / 全部关闭」。
- **补齐漏项（功能检查）**：
  - 面板漏了 `qq_social_state`（`socialState`）——「说能全掌控」却不能关它，已补；
  - 桥接 `toolFlags` 归一化漏了 `getGroupMembers`，面板写了也不会被规范化，已补；
  - `setStickerRemark` 不再按注册期过滤（始终注册、桥接逐请求拒绝），
    这样在面板里关/开都立刻生效，不必等 DSH 重启；语音工具仍按 `sendVoice` 注册期过滤
    （`test-voice` 钉住了这个约定）。
- **确认闭环**：`POST /qq-panel/api/agent-permissions` 写桥接后立刻回读
  `GET /api/socialV2/config` 的**运行值**，逐项比对；对不上回 502，不弹「已保存」。
  成功时返回 `applied:true`，界面显示「已生效（桥接已确认）」。
- **生效边界**：停用立刻生效（桥接逐请求校验）；启用一个在 DSH 启动时本来就是关的工具
  仍需重启 DSH 才回到工具清单 —— 面板如实写明。

### 新增：识别小表情 / 表情包 / 图片

- `face` 段从 `[表情107]` 改为 `[小表情:名字]`：桥接启动后按需读 SnowLuma 的
  `data/sys-face-catalog.json`（`qSid → qDes`，优先「小黄脸」包），缓存 294 个名字；
  目录缺失/未知 id 才退回 `[小表情#id]`。id 14 → 微笑、178 → 斜眼笑。
- `mface` 有 `summary` 继续用 `[表情:summary]`；没有 summary 的仍作为图片媒体处理。
- 唤醒提示词新增【看图/表情】：`[图片]/[表情]/[语音]/[视频]` 都是内容，
  看到先调 `qq_get_message_images` 看清再回；表情包也要识别画面与情绪，不要硬编。
- `qq_get_message_images` 对 `face` 本来就走 `fetchFaceMedia`；现在文本里先有名字，
  模型不取图也能知道是「捂脸」还是「微笑」。

### 验证

- `node --check`：`src/bridge.js`、`index.js`、`client.js` 通过。
- 真机实测：
  - 面板关掉 `sendMessage` → agent 调 `/api/socialV2/send-message` 立刻 403
    「工具未启用：qq_send_message」；重新打开即恢复；
  - 关总闸 → 所有 agent 调用 403「管理员已关闭智能体在这个 QQ 号上的全部操作」；
    重新打开后 `/api/socialV2/prompt` 200；
  - 每次写入后回读确认（响应 `applied:true`）。
- 面板开关覆盖核对：38 个开关全部能映射到桥接的 `v2ToolEnabled(...)` 校验
  （`sendPrivate/sendGroup/reply/selfProfile` 用动态 flag 校验，也在覆盖内）；
  桥接 `toolFlags`、面板清单、标签/用途说明三份 38 项一一对应，无缺项。
- 组件级渲染冒烟：卡片的折叠/计数/搜索/预设/单行开关都能渲染，点击「只读」提交的
  flags 正确、点击关闭的行会提交「打开」。
- 表情目录抽样：14→微笑、1→撇嘴、178→斜眼笑、107→快哭了、104→哈欠，共 294 个 id。
- `scripts/test-audit.mjs` → **67/67 scripts passed**。

---

## [1.12.0] — 2026-11-29

> 补上它最新一轮自己报的缺口：没有好友列表工具，被问「你的好友里有没有某某」只能答「翻不到」。

### 背景

10:25 主人给了它一个新朋友的 QQ（3124096184），问「你看看你的好友里面有没有她」，
它回：

> 这个我是真做不到——私聊这边我就没「查好友列表」的工具，翻不到谁加了我好友。
> 我能看群成员、翻群消息、看未读，但好友申请那一栏我这边是黑的。

### 新增

- **`qq_list_friends`**（`GET /api/socialV2/friend-list`）：
  - 好友列表，合并 `get_friend_list` 与 `get_unidirectional_friend_list`；
  - `query` 按昵称/备注/QQ 号过滤；
  - `userId` 直接确认某人在不在好友里：返回 `matched` 与 `lookup.isFriend`；
    不在好友里时自动 `get_stranger_info` 补一个陌生人昵称（结论仍是「不是好友」）；
  - `oneWay: true` = 对方单向加了你、你还没回加。
- **`qq_list_friend_requests`**（`GET /api/socialV2/friend-requests`）：
  - OneBot 只有 `get_doubt_friends_add_request`（可疑/待处理申请）；
  - 普通好友申请的完整列表没有接口 → 返回 `supported:false` + 说明，不拿空数组冒充
    「没人加你」。
- 两个工具都**只认管理员私聊**（`isOwnerSessionToken`），普通用户/群会话调用 403；
  `qq-self-key` 的会话绑定守卫继续要求 `key === private:ownerQQ`。
- 开关 `socialV2.tools.getFriends` / `getFriendRequests`（默认 true），
  `qq_get_prompt.enabledTools` 与管理员提示词里都有对应说明。

### 验证

- `node --check`：`src/bridge.js`、`src/mcp-snowluma-safe.js` 通过。
- 真机只读实测（owner token，未改任何关系）：
  - 好友列表返回 8 个好友；
  - `userId=3124096184` → `matched=true`，`lookup:{nickname:"酒", remark:"酒", isFriend:true}`；
  - `userId=100000001`（非好友）→ `matched=false`，`stranger=true`，昵称「醉井观天」；
  - 好友申请 → `supported:true`、0 条（软件没有待处理的可疑申请）。
- 管理员私聊提示词新增【好友】段；工具清单里新工具只在 owner 会话出现。

---

## [1.11.2] — 2026-11-28

> 补上它最新一轮自己列的两项缺口：群里自己冒头、换头像。

### 背景

12:57 它对着工具清单复测后说：

> 一是群里自己冒头发言，从私聊往群里发直接被拦，报会话不可用；proactive 倒是开着的，
> 但得从群那边定时触发，我在这头点不着。二是改头像，上传的口子没开……

这两条都不是「代码坏了」，是权限/入口没接上。

### 新增

- **管理员私聊可以直接往白名单群发言**（`/api/send/group`、`/api/send/reply`、
  `/api/socialV2/send-message`）：owner token 对 `allow.groups` 里的群放行，
  不用等群里先有人说话；私聊之间仍然不能串门。普通用户仍要 `groupChat` 权限。
- **管理员可以给白名单群排一次自己的唤醒**：`/api/socialV2/wake-config` 接受
  owner token + `key=group:群号`。到点桥接用新原因 `selfWake` 唤醒，提示词说明
  「这是你自己排的唤醒，不是别人叫你，可以开口也可以按掉」。
- **`selfWakeExplicit` 绕过 `onlyOnMessage` 一次**：`onlyOnMessage=true` 原本会连
  「我几点醒」都压掉；现在管理员显式排的有限唤醒会打这个标记，`setupSleepTimerV2`
  对它放行，触发/取消/改成无限期后清除。免打扰时段仍压住，并改挂「时段结束续排」，
  不会把这次唤醒吞掉。
- **头像支持 `"self"`**：`set_qq_avatar` 可以直接用 `assets/deepseek娘.png`，不用把形象图
  先塞进表情库。仍然只接受 http(s)/data/stickers 文件名/`self`，其它本地路径一律拒绝
  （防读文件外带）。
- 唤醒提示词（管理员私聊）补了两段：可以直接往白名单群发言、可以给群排唤醒；
  换头像时本地图写 `self` 或表情库文件名。

### 变更

- 线上 `socialV2.selfProfile.allowAvatarUpload` 已置为 `true`（面板「头像上传」开关仍可随时关掉）。
- 非白名单群的拒绝文案改成「这个群不在白名单里」，不再误报成「普通用户没有群里发言权限」；
  跨会话排唤醒对私聊目标也给了准确文案。

### 验证

- `node --check`：`src/bridge.js`、`src/mcp-snowluma-safe.js` 通过。
- 实测（owner token）：
  - 往白名单群发超长消息 → 400「单条消息不能超过 500 字」（证明 token/群校验通过，未真发）；
  - 往非白名单群 → 403「这个群不在白名单里」；
  - `wake-config` 给白名单群排 600s → 200，`states` 里 `selfWakeExplicit=true`，日志出现
    「设置有限潜水定时器」，说明在 `onlyOnMessage=true` 下也真的挂了定时器；随后改回
    `infinite=true` 取消，`sleepUntil` 清空、标记归零，没有真的唤醒。
  - 头像：`avatar="self"` 在 `allowAvatarUpload=false` 时返回 403（说明别名解析通过），
    `avatar="assets/deepseek娘.png"` 仍 400，`不存在.png` 返回 404。

---

## [1.11.1] — 2026-11-28

> UI 版：把「03 账号与会话」里重复的两份名单合成一张，顺手把整块面板的间距、按钮层级、
> 焦点与说明补齐。

### 背景

1.11.0 的「03 账号与会话」有两处明显的冗余：左边「QQ 群 / 私聊」两列把 **同一个人** 列在
「私聊」里，下面「用户与权限」又把他列一次；管理员既在私聊列出现，又以「管理员」行出现。
此外「改完要点『一键拉起』才生效」是旧文案 —— 白名单早就走桥接热更新了。

### 变更

- **03 收成两张卡**：
  - **群**：群列表 + 「加入群」，移除按钮改成危险色；
  - **人**：管理员固定一行（不可改）+ 普通用户逐人权限 + 「加入普通用户」（QQ/备注，回车即加）。
  - 删掉「私聊」列与重复的「管理员 QQ 不受白名单约束」提示；`allow.private` 由「人」卡的
    增删同步，`allow.groups` 由「群」卡管理。
- **权限更好读**：每个普通人一行身份、备注、`按默认`、`移除`，下面一排权限 chip
  （开启时带 ✓、可键盘 Enter/Space 切换）；底部折叠式「权限说明」把 8 个权限的含逐条列出。
- **文案纠错**：路径行改成 `allow.groups · allow.private · socialV2.members`，
  「改完要点一键拉起」→「改完立刻生效（桥接热更新，不用重启）」。
- **操作更顺**：加群/加人支持回车提交；输入框与按钮统一 30px 高；主操作（加入群/加入普通用户）
  用 primary 按钮；移除/危险操作用独立 hover 色。

### 全局 UI

- `.qqp-group` 从「一条横线」改成无边框浅色分组块（圆角 + 极浅底色），避免和列表自身
  的边框叠成双层线；各节的子分组（表情、语音、日记、经历）统一成同一种视觉。
- 列表行加 hover 反馈（`.qqp-li:hover`），权限 chip/按钮加过渡；输入框补 placeholder 颜色、
  最小高度，按钮垂直居中，和输入框对齐。
- 一级节加 `scroll-margin-top`，二级导航滚过去不再贴边。
- 「09 运行模式」在模式 chip 下面补一行当前模式的说明（名称 + 用途 + 切走的后果），
  不用再靠 hover 猜。

### 兼容

- 数据与端点没变：仍是 `sessions`（群/私聊）与 `members`（权限）两个接口，权限表仍是整表覆盖。
- 旧 URL / 旧面板状态不受影响；这是一次纯前端重构。

### 验证

- `node --check client.js` 通过。
- 组件级渲染冒烟：群/人两张卡、管理员固定行、8 个权限 chip（`qzoneLike=false` 不显示为开启）、
  点击 chip 会以整表形式提交、旧「私聊（1）」列不再出现。
- `scripts/test-audit.mjs` 仍为 **67/67**。

---

## [1.11.0] — 2026-11-28

> 功能版：新增「用户与权限」面板 —— 管理员（主人）与普通用户分开，普通用户默认只能
> 私聊聊天 + 看空间 + 点赞 + 留言，其余能力由主人逐人授予。

### 背景

它自己在最新一轮对话里报的三项缺口：**改头像（桥接不让传图）**、**自己开口说话（还是得靠触发）**、
**群里自己发言（没授权）**。这一版补上前两项里可落地的部分：头像上传许可（面板开关 + 桥接
逐字段归一化）与「普通用户的群里发言权」。第三项「自己开口」仍受 `wake.onlyOnMessage` 约束
（它现在是 true，定时唤醒全停），需要产品决定是「关掉只回消息」还是「给想说的话单独排一次
自唤醒」，不在这一版里擅自改。

### 新增

- **面板「03 账号与会话 → 用户与权限」**（`SessionSection` 内的新块）：
  - 管理员一行：`private:<ownerQQ>` + 「管理员」徽标 + 「全部权限 · 不受限频 / 免打扰 / 白名单约束」。
  - 普通用户每人一行：QQ、备注（回车/失焦即存）、可点亮的权限 chip、移除。
  - 底部「加入普通用户」：QQ + 备注；加入后**自动进私聊白名单**，移除则一并移出。
  - 权限键：`chat`（私聊聊天）、`qzoneRead`（看空间）、`qzoneLike`（空间点赞）、
    `qzoneComment`（空间留言）、`groupChat`（群里发言）、`voice`（发语音）、
    `sticker`（发表情）、`memory`（写记忆）。默认值：前四项 + memory 开，后三项关。
- **`GET/POST /qq-panel/api/members`**：读 / 整表覆盖普通用户权限。
  写入走桥接的 `/api/socialV2/config`（避免两边直写 config.json 丢更新），
  再调 `/api/whitelist` 把 `allow.private` 同步成「管理员 + 这些普通用户」。
- **桥接侧真实执行边界**（`src/bridge.js`）：
  - `socialV2.members` / `socialV2.memberPermissionDefaults` 两个新配置段；
  - `memberPermissionsOf / memberAllows / memberRoleLine`：按私聊 key 查权限，owner 恒 true；
  - `accountActor` 新增 `allowMember`：普通用户只能走空间 list/detail/like/comment；
    改昵称/头像/发删说说/改权限/拉黑**永远只认管理员**（不因「全权限」放行）；
  - 发送端点按权限拦：私聊要 `chat`，跨会话群里发要 `groupChat` + 目标群在白名单，
    语音/表情分别要 `voice` / `sticker`；
  - `qq_get_prompt` 返回 `viewer`（角色/QQ/备注/权限），`enabledTools` 按权限裁剪；
    唤醒提示词里加一行【当前对话者】，让它知道对面是普通用户、哪些事要管理员授权。
- **头像上传开关**（补上「改头像（桥接不让传图）」）：
  - 设置 tab「09 运行模式与账号掌控」新增「头像上传」子开关；
  - `POST /qq-panel/api/account {allowAvatarUpload}` 只翻转这一个字段，不碰总开关/限频；
  - 桥接 `/api/socialV2/config` 补了 `selfProfile` 的逐字段归一化 —— 之前整段替换会把
    `allowNightChange` / 限频值静默丢掉。

### 修复

- `/api/socialV2/config` 收到 `members` / `selfProfile` 时原来不做字段级校验：
  前者可写入任意键值，后者整段替换会丢刹车值。现在两者都逐字段归一化，
  `members` 只收 5~20 位数字 QQ、权限只收布尔、备注截到 40 字，管理员 QQ 自动跳过。
- 普通用户在白名单里但没有权限记录时，按**保守默认**处理（聊天 + 空间互动开，
  群里发言/语音/表情关），不再当成「没有这个人」或「管理员」。

### 兼容

- 老配置完全不用改：没有 `members` 段时就是「只有管理员」的旧行为。
- owner 的所有路径逐条回归过：空间读取、`qq_get_prompt`（含 selfProfile/journal 工具）、
  账号控制台、白名单写入都正常。

### 验证

- `node --check`：`src/bridge.js`、`src/mcp-snowluma-safe.js`、`index.js`、`client.js` 全部通过。
- 配置写入回读：`members` 只落显式字段、`selfProfile` 改 `allowAvatarUpload` 后
  `enabled/allowNightChange/限频` 原样保留。
- 注入一个临时 `private:100000001` 会话（假 token）实测桥接边界：
  无 `qzoneRead` → 403「没有『看空间』权限」；`qzoneRead` 开 → 200；
  无 `qzoneLike/qzoneComment` → 403 对应文案；`qq_post_moment` → 403「只有管理员」；
  无 `groupChat` 往群里发 → 403；`qq_get_prompt` 的 `viewer` 与 `enabledTools` 按权限裁过。
  测试结束后已删除假会话、恢复 config.json。
- 面板 `/members` 增删实测：加入 → `allow.private` 同步出现；移除 → 回到只有管理员。

---

## [1.8.1] — 2026-11-28

整体体检（黑白盒 + 暴力 + 压力测试）打出来的 7 个真问题。

### 背景

管理员要求：查整体代码、跑黑白盒/压力/暴力测试、修掉问题、补齐未完成的代码。
本轮**没有加新功能**，全部产出是「把已有代码里会静默出错的地方修掉」。

### 修复

- **413 之后回了一个假的 `Connection: keep-alive`**（连接语义 / 请求走私窗口）
  「声明 Content-Length 5MB、实际只发 200 字节」时，服务端回 `413` + `Connection: keep-alive`
  + `Keep-Alive: timeout=5`，**随后却把连接关掉**。两个后果：① 客户端看到 keep-alive 会复用
  这条连接，撞上半死连接；② 残留 body 字节在代理/多级转发里可能被当成下一个请求的开头。
  现在拒绝未读完的请求体时会显式回 `Connection: close` 并优雅关闭。
  关键细节：不能立刻 FIN —— chunked 上传中途被 FIN 会让 undici 抛 `fetch failed` 并
  **丢掉已经拿到的 413**（这个退化真的出现过）。所以先丢弃式排空（lingering close，
  与 nginx 的 `lingering_close` 同理），500ms 硬上限后再回收。

- **并发写日记会丢条目**（read-modify-write 竞态）
  `deliverJournalToOwner` 在 `await` 一次 OneBot 发送之后，用**发送前的旧数组**回写投递标记，
  把这段时间里并发写入的日记整段覆盖。实测：60 个并发写全部返回 200，只落盘 57 条。
  现在发送前只做纯读决定发哪几篇；发送成功后进写锁、**重新读盘**再按 id 标记。

- **限频刹车可被并发绕过**（比丢数据更严重）
  `/api/socialV2/profile` 与 `/moment` 是「读计数 → 判闸门 → **await 20~30 秒网络** →
  用旧数组回写」。两个并发请求会在各自 `await` 之前都看到 `count=0`、都通过「1 次/小时」，
  然后把改动作两遍；回写还会抹掉对方记录让计数偏低（下次更容易再放行）。
  现在记账统一走写锁并在锁内重读。

- **账号额度设 0 会被静默改成 2**
  `canChange` 里 `Math.max(1, Number(x) || 2)`：`0` 是 falsy，管理员想表达「今天一次都不许改」
  却被给了 2 次。同样的 `||` 写法在面板 `setAccount` / 概览显示里各有一处 ——
  切一次开关就把刹车值改回默认。三处统一改成显式的 `limitOf()` 语义：
  缺省→默认值，`0`→禁止，负数→按 0 处理（fail closed）。

- **代码块内容会被 Markdown 处理器改坏**
  旧实现「就地去掉围栏、保留 body」，然后 body 和正文一起过斜体/粗体正则。
  实测：Python 代码块里 `s = "*hello*"` 会变成 `s = "hello"`，`result = *flag*` 变成
  `result = flag`。模型贴代码给人看时被静默改坏，是最难发现的一类失真。
  现在代码内容先换成私用区占位符，处理完其余标记再原样放回（用 split/join 而非 replace，
  这样代码里的 `$&` / `$1` 不会被当成替换模式）。

- **非字符串正文会被当成正文存进档案**
  `String(body.body ?? '')` 把 `{}` 变成 `"[object Object]"`、`true` 变成 `"true"`，
  全都非空 → 通过校验 → **真的写进日记/故事**。日记是它自己的内心话，
  被塞一句 `[object Object]` 比报错难查得多（看着像它自己写坏了）。
  现在 journal/story/profile/moment 都显式要求字符串字段。

- **纯控制字符正文该 400 却打了 500**
  `"\u0000"` 的 `trim()` 长度是 1（非空）→ 通过校验 → 库层剥掉控制字符后变空 → 抛错 →
  被 try 捕获成 500，响应还被脱敏成「操作失败，请查看 state/bridge.log」。
  现在空白判定放在剥离控制字符之后。

- **预设文件缺失返回 500 脱敏，把唯一有用的信息藏掉**
  改成 404 并原样返回「找不到预设文件 xxx」。500 会被 `sendJson` 统一脱敏。

### 测试基建

- `audit-bridge-harness` 补注入 `journal-lib` / `story-lib` / `self-profile-lib`
  （缺这三个绑定会让 vm 里报 `loadJournal is not defined`，把正常端点全测成 500）。
- 新增 `scripts/fuzz-bridge-blackbox.mjs`（**隔离实例**，3600+ 请求扫 115 个端点）；
  早期版本直接打生产桥接，命中了 `/api/console/token` 把令牌重新生成、
  还改掉了真实的 dsh 模型配置 —— 现在排除「自变更端点」并对它们单独断言。
- 新增 `scripts/stress-bridge.mjs`（并发写 / 闸门穿透 / 原子写残留）；
  `scripts/test-journal-race.mjs`、`test-connection-close.mjs`（活体回归，服务不在时自动 SKIP）。
- 新增离线回归：`test-ssrf-guard.mjs`、`test-self-profile-limits.mjs`、
  `test-persistence-safety.mjs`、`test-no-bom.mjs`、`test-md-adversarial.mjs`、
  `test-input-validation.mjs`。

### 验证

- `node scripts/test-audit.mjs` → **67/67 scripts passed**（真实退出码 0）。
- 黑盒 fuzz：3634 次请求，**0 个 500、0 穿透、0 原型污染、0 泄露**。
- 压力：并发 50 写日记 50/50 落盘；`state/` 无残留 `.tmp`；四个状态文件仍可解析。
- SSRF 闸门：60+ 条断言（IPv4-mapped / NAT64 / 6to4 / 十进制 / 尾点 / `%zone` 全拦）。

### 注意

- **BOM 是这个仓库的反复事故源**：用 PowerShell 的 `Set-Content -Encoding UTF8` 写文件会
  默认加 BOM，`bridge.js` 一带 BOM，test harness 的按行剥 `import` 就失效，
  十几个测试同时报 `Cannot use import statement outside a module`（报错完全指不到 BOM 上）。
  已加 `test-no-bom.mjs` 常驻守卫（`.ps1` 需要 BOM 的刻意写法已排除）。

---

## [1.11.0] — 2026-11-28

> 功能版：**管理员账号控制台** + 智能体侧 **QQ 空间管理**。

### 背景

管理员要求：让插件能完全操控这个 QQ 号、自由发 QQ 空间动态，再给一块
「管理员全权」的控制面板；同时把面板里每个能展开的地方都做成能收起的。

旧版只有 `qq_set_profile` / `qq_post_moment` 两个工具，而且都只在管理员私聊里、
受限频与夜间刹车约束。面板侧更是只有一个「允许它改昵称 / 头像 / 发空间」的开关 ——
人自己想改头像、发条说说，仍要回 QQ 客户端里翻菜单。

### 新增

- **账号控制台（设置 → 账号控制台，节号 10）**
  - 资料：昵称、性别、头像（本地图片，≤5 MB）、个性签名（= 长昵称）。
  - 在线状态：在线 / 离开 / 忙碌 / 请勿打扰 / 隐身。
  - 空间资料：空间名称、空间说明。
  - 发说说：正文 + 最多 9 张本地配图 + 可见范围（1/4/16/64/128，16/128 可填名单）。
  - 已发说说：默认收起；「看详情 ⇄ 收起」查看评论、发评论 / 回复一级评论、
    点赞 / 取消赞、改可见范围、删除（点两次确认，4 秒自动复位）。
  - 空间黑名单：拉黑 / 解除拉黑某个 QQ 号。
- **桥接端点**
  - `GET /api/socialV2/account`：账号现状（昵称 / 长昵称 / 性别 / 在线 / 空间名称说明 / 最近说说 / 额度）。
  - `POST /api/socialV2/presence`：在线状态。
  - `POST /api/socialV2/qzone/{list,detail,delete,right,like,comment,profile,ban}`。
  - `/api/socialV2/profile` 扩展 `longNick` / `sex`。
- **MCP 工具**：`qq_account_status`、`qq_set_presence`、`qq_qzone`（action 枚举：
  list/detail/delete/setRight/like/unlike/comment/reply/setProfile/ban/unban）；
  `qq_set_profile` 扩展 longNick/sex；`qq_post_moment` 支持 `targetUins`。
  全部挂在 `selfProfile` 开关下：关着时工具不注册，模型连名字都看不见。
- **面板配图上传** `POST /qq-panel/api/account/upload`：浏览器里的图片先落进
  `state/stickers`，再把文件名交给桥接 —— 既守住「只认白名单目录」的防外带边界，
  又不用把几 MB 的 data URL 塞进桥接 1 MB 的请求体。

### 权限模型（这次最重要的设计）

请求头里有没有 `x-agent-token` 决定走哪条路：

| 发起方 | 判定 | 总开关 | 限频 | 夜间刹车 | 头像开关 |
| --- | --- | --- | --- | --- | --- |
| 控制台（管理员） | 带控制台令牌、不带 agent token | 不检查 | 不占额度 | 不拦 | 不拦 |
| 智能体（模型） | 带 agent token | 必须开 | 记账 | 拦 | 拦 |

判据用**请求头**而不是 body：body 是模型可写的，头由 MCP 子进程固定注入。
控制台动作不写 `self-profile.json`，否则人手动改两次昵称就会把模型当天的额度用光。

### 默认行为变更

- `qq_post_moment` / `qq_journal_share` / 面板发说说：**默认 `ugcRight=1`（所有人可见）**。
  想发私密显式传 64。上一版默认 64，导致每条说说都要额外指定一次才公开。

### 真机发现（写进代码注释，避免下次再踩）

- **QQ 的「个性签名」（`personal_note`）和「长昵称」（`longNick`）是同一个字段**，
  而且每改一次，QQ 会**自动在空间生成一条内容相同的说说**。测试时看到的「凭空多出来的
  说说」就是它，不是模型乱发。面板因此只保留一个「个性签名」输入框并写明这条副作用；
  桥接把 `signature` / `longNick` 当别名（都传且不一致 → 400），只调一次 `set_self_longnick`。
- `set_qq_profile` 同时传 `nickname` + `personal_note` 会返回
  `OIDB error 999 / set longnick Fail`，昵称也白改。现在拆成两次：
  `set_qq_profile`（昵称/性别）+ `set_self_longnick`（签名）。
- 连续快速改签名仍会被 QQ 拒（OIDB 999）—— 面板上直接写明「隔一会儿再试」，
  这也反过来证明限频刹车不是多余。

### 修复 / 整理

- **角色编辑区收不起来**：以前只有「编辑」没有关闭入口，展开后只能点另一份替换。
  现在同一颗按钮在「编辑 ⇄ 收起」间切换，底部另有「收起编辑区」。
- **每个节标题行常显「收起 / 展开」**：不再只靠一个箭头和悬停提示，点标题行任意位置都能收。
- 表情网格 / 聊天记录 / 日记 / 实时消息 / 模型选择本来就有「收起」，这轮逐项核对过。

### 验证

- 桥接端点实测（控制台令牌）：账号快照 → 发一条私密说说 → 改权限 → 点赞 → 评论 →
  读详情 → 删除 → 重新列表；别名冲突返回 400；昵称/签名写接口正常。
- 测试中改动的昵称、签名已恢复原值；测试产生的重复「签名说说」与临时说说已清理。
- `node --check` 通过：bridge.js / mcp-snowluma-safe.js / index.js / client.js。

### 注意

- **新增工具后必须重启 DSH**：MCP 在子进程启动时一次性注册工具清单，
  面板上开关热更新只影响桥接侧的放行，不会让模型立刻看见新工具。

---

## [1.10.0] — 2026-11-28

> 功能版：给「内容」里的两处导出加上**存储路径自定义**。

### 背景

管理员要求：把导出功能里的存储路径做成可自定义的。

1.9.0 把导出做出来了，但落点写死在 `%USERPROFILE%\Downloads`（没有 Downloads 才退到
`D:\qq-bridge\exports`）。两个实际问题：
① 下载目录通常是浏览器杂物堆（也可能不在系统盘、被 OneDrive 同步），档案混进去不好找；
② `/reveal` 的白名单也写死成这两个目录，路径一换就定位不了。

### 新增

- **`GET /export/dir`**：当前导出位置 + `custom` / `defaultDir` / `exists` / `writable` /
  `lastFile`。只读，读路径上不写文件（`writable` 用 `accessSync` 判断）。
- **`POST /export/dir`**：改导出位置（`{dir}`，空串 = 恢复默认）。校验顺序：
  过滤 Windows 非法字符 → 必须是绝对路径 → 不许直接用盘符根 → 建目录 →
  **试写一个探针文件再删掉**。最后一步是关键：OneDrive 占位目录、只读盘、
  受控文件夹访问都能让 `mkdir` 成功而写入失败，只在真正导出时才炸是最糟的时机。
- **`POST /export/dir/open`**：在资源管理器里打开当前导出目录（目录不存在时 404 说明原因）。
- **面板上一行「导出到 <路径>」**（`ExportDirRow`，聊天记录与日记两节共用同一个组件和设置）：
  收起态显示当前目录 + `自定义`/`目录不存在`/`不可写` 徽标 + 「改 / 打开目录 / 恢复默认」；
  点「改」展开输入框，Enter 保存、Esc 取消，留空提交即恢复默认。
- 设置存 `$DSH_HOME/qq-panel-export-dir.json`（与音色偏好 `qq-panel-voice.json` 同层同风格），
  存的是**自定义值**而不是最终目录：存空串表示「跟着默认走」，换机/挪桥接目录后默认值仍然对。

### 修复

- **`/reveal` 的白名单没跟着导出目录走**：改导出位置后，刚导出的文件点「定位文件」会被 400
  拒掉（白名单里只有旧的 Downloads / exports）。现在白名单 = 当前导出目录 + 默认目录 + `exports`。
- **导出目录被删/换盘后导出直接 ENOENT**：`/export` 写文件前补一次 `mkdir -p`，
  失败信息也带上目录（`写文件失败（D:\...）：...`），不再只报一个裸 ENOENT。
- **`/export` 的返回多了 `dir` 字段**：界面不用再从绝对路径里反推是哪个目录。

### 兼容

- 老行为完全不变：没设过自定义目录时，导出仍然落在 Downloads，`custom:false`。
- `/export` 的请求体形状没变；只是响应加了 `dir`。

---

## [1.9.0] — 2026-11-28

> 本次功能版。上一条 **1.8.1** 是同日的整体体检修复（黑盒/压力测试），
> 已包含在本版里；因为加了新功能，版本号升 minor。

### 背景

管理员要求：整体查一遍插件有没有 bug、把 UI 设计得更合理，并补两样东西 ——
「能查看每个 QQ 账号聊天记录的文本框（可收起、可导出到本机）」和
「每次的日记都记起来，随时能查看或保存」。

前两版的面板是**一条长页 + 八个节**，全部默认展开，打开先滚两屏才见到开关。
档案那节直接读桥接的 `?limit=60` 与每会话最近 100 条 —— 超出窗口的内容点不到、
也导不出来，等于「记不起来」。

### 新增

- **聊天记录（04 聊天记录）**
  - 每个会话一行，默认收起；展开后是一个只读等宽文本框，一行一条消息
    （`[YYYY-MM-DD HH:mm:ss] 主人: 正文`），可整段选中复制。
  - 工具栏：刷新 / 复制 / 导出 TXT / 导出 MD / 加载更早（每页 200 条）。
  - **数据来自插件自己的追加式档案**：host 每 60 秒（以及每次打开面板时）把
    `state/social-v2.json` 里每个会话的 `recentMessages` 并进
    `state/qq-panel-archive/chat/<key>.jsonl`。桥接按 `recentLimit` 淘汰掉的旧消息，
    这里仍然留着（每会话上限 5000 条）。
  - 去重键：有 `messageId` 用 `mid:`，否则用 `seq:`，都没有才退回
    `时间+发送者+正文` 的短哈希 —— 语音条这种没有时间也没有 messageId 的记录
    仍然能被记住，同时不会每次同步都重复追加。
  - 私聊来消息原来显示 `sender:"私聊"`，现在统一映射成「主人 / 小鲸鱼 / 昵称 / QQ 号」，
    群消息缺昵称时退回 QQ 号，不再显示成「私聊」这种不是名字的名字。

- **日记与经历（08）**
  - 日记改为**插件侧存档**：host 把桥接 `state/journal.json` 里的每一篇并进
    `state/qq-panel-archive/journal.json`（按 id 去重，保留 5000 篇）。
    桥接默认只留 60 天，裁掉的那几篇在面板里仍然翻得到。
  - 日记列表改为可展开条目：收起时两行预览，点开看全文；带心情、可公开标记。
  - 一键导出：日记 TXT / MD / JSON、经历 TXT / MD；导出后显示绝对路径，
    可点「定位文件」在资源管理器里选中。
  - 顶部统计多出「插件存档 N 篇」，能一眼看出档案比桥接窗口多出多少。

- **导出到本机（`POST /export` / `POST /reveal`）**
  - host 直接写文件，默认落到 `%USERPROFILE%\Downloads`（没有就落
    `D:\qq-bridge\exports`），文件名 `qq-<kind>-<key>-<时间戳>.<fmt>`。
  - 不走浏览器 `<a download>`：Electron 里是否弹保存框取决于主进程有没有装
    下载处理器，「点了导出没反应」是最难解释的一类失败；写文件失败会带原因回来。
  - `/reveal` 只允许打开导出目录内的文件（白名单校验），不做任意路径打开。

### 变更

- **四个一级 tab 取代八节长页**：概览 / 聊天 / 内容 / 设置。
  - 概览：生命与看护、花费
  - 聊天：账号与会话、聊天记录、实时消息（原「眼睛」）
  - 内容：表情与语音、人格、日记与经历
  - 设置：运行模式（含账号掌控）
  - 切 tab 时隐藏而不是卸载节：展开状态与已取回的聊天记录/图片缓存不会丢；
    切 tab 会回到顶部，不会继承上一个 tab 的滚动位置。
  - 二级 chip 只列当前 tab 的节，点一下仍然「先撑开再滚过去」。
- 「眼睛」改名「实时消息」，与「聊天记录」区分：前者是桥接内存里的当前窗口
  （可回话/看图/标已读），后者是永久档案（可导出）。
- `ago()` 超过一天改成「N 天前」，不再出现「2287 小时前」。

### 修复

- 日记/聊天原来受桥接保留窗口限制，超出后不可见、不可导出 —— 见上面的档案仓。
- 私聊消息发送者显示为「私聊」而不是人。
- 二级导航在收起节上点一下不会撑开（原实现靠 `scrollIntoView` 但目标节可能被
  上一个 tab 隐藏）；现在只有当前 tab 的节参与定位。
- 会话列表右栏的 `onZoom` 传了但没用（无害，未改动逻辑，仅确认不属于故障）。
- 「加载更早」原来会**覆盖**当前页，点一下反而看不到最新消息；现在把更早一页
  拼到前面，offset 按「已载入条数」算，`hasMore` 决定还显不显示按钮。
- **打包产出的 zip 里缺 `package.json`**（`scripts/pack-plugin.mjs` 只按 `files`
  收集，而清单文件通常不列自己）—— 解压后是一个装不上的插件。现在 `files` 显式
  包含它，打包脚本也留了兜底；`test-audit-setup-guards.mjs` 加常驻断言。
- 日记档案 damaged 时不再被当成空档案覆盖：`journal.json` 存在但解析失败时跳过本轮
  合并并在界面报错，避免「一次坏文件把旧日记全抹掉」。

### 验证

- `node scripts/test-audit.mjs` → **67/67 scripts passed**（真实退出码 0）。
- `node scripts/pack-plugin.mjs --check-only` → 20 个文件自检通过；打包后回读确认
  `package.json` 在 zip 内（PK 头、条目数、逐文件存在性均校验）。
- 语法检查：`node --check index.js` / `client.js` 均通过。
- 实机接口（真桥接、真面板，未用 mock）：`/overview`、`/sessions`、`/archive`、
  `/eyes`、`/archive/chat`（含分页 offset 单调性）、`/export`（TXT/MD/JSON 五种组合）、
  `/reveal`（越界路径 400）。
- 客户端组件烟测：用假的 `react` 执行 factory、渲染 `PanelPage` / `ChatLogSection` /
  `ArchiveSection`（含空数据与异常数据），无顶层引用错误。

### 注意

- 档案是**从本版开始记**：桥接此前已经裁剪掉的旧消息/旧日记补不回来。
- 聊天档案上限 5000 条/会话、日记 5000 篇；到上限后丢最旧的。
- 所有档案文件 `mode 0o600`，写入走 tmp + rename，与桥接自身的落盘方式一致。


## [1.7.0] — 2026-11-28

把私聊里它答「我手上没这个口子」的那几件事补上。

### 背景

管理员 2026-11-28 凌晨在 QQ 私聊里逐条问了它现在的本事，翻聊天记录能看到三处
它明确说自己做不到的地方，而查代码发现当时确实缺：

| 时间 | 对话 | 当时实现 |
|---|---|---|
| 01:21 | 管理员：「你可以写说说的时候带上图片一起发出去吗」<br>它：「配图不行，发说说我这边只能传文字，没有塞图的地方」 | `send_qzone_msg` 只传了 `content` 与 `ugc_right`，SnowLuma 的 `images` 参数从未被使用 |
| 01:23-01:24 | 管理员：「你会把日记当成说说内容分享在QQ空间里面吗」「能见人的发空间，见不得人的只给你」 | 没有日记→空间的通道 |
| 01:31 | 它自己提的第 3 条：「头像和说说全打通，别只让我改签名」 | 头像只收 http/data，`allowAvatarUpload` 默认 `false`，表情库里现成的图反而用不了 |

另外它 01:34 提的第 4 条「让我能记住说过话的人——谁欠我一句、谁骂过我」也没有落点：
这类东西只能塞进 `activeTopic`（没对象）或 `memberImpression`（只有性格标签）。

### 新增

- **说说配图（`qq_post_moment` 的 `images`）**
  - 桥接把 `images` 传给 `send_qzone_msg`；最多 9 张。
  - **只认 `state/stickers` 下的纯文件名**（`path.basename` 必须等于原文 + 扩展名白名单）。
    理由：`images` 直接把路径交给 SnowLuma 读，放任意路径等于给模型开一条
    「读本机任意文件并发布到公网」的外带通道 —— 与头像那里警告的是同一类事。
  - 允许**纯图说说**（正文留空），但正文和图片不能都空，否则会发出一条空说说。

- **日记分享到 QQ 空间（`qq_journal_share`）**
  - 新端点 `POST /api/socialV2/journal/share`，新工具 `qq_journal_share`。
  - **双保险**：① 必须显式传 `journalId`（拒绝「自动挑最近一篇」，那等于替它决定公开私事）；
    ② 那篇日记自己必须 `shareable: true`。两个条件缺一不可。
  - `qq_journal_write` 新增 `shareable` 参数，日记条目落盘时带这个标记（默认 `false`）。
  - 工具挂在 `selfProfile` 开关下（跟发说说同类风险），账号掌控关着时不留通向空间的路。

- **头像支持本地图**
  - `avatar` 现在接受三种输入：`http(s)://`、`data:image/`、`state/stickers` 下的图片文件名。
  - `file:` 路径**仍然拒绝**（那是任意本地路径的入口），只是提示改成了更好的说法。
  - 下发时用校验/归一化后的绝对路径，不用模型传来的原文。

- **欠的事（记忆类别 `debt`）**
  - 对应它自己的需求「谁欠我一句、谁骂过我，别全一样」。
  - `direction` 区分 `owedToMe`（对方欠我，该催）与 `iOwe`（我答应过对方，该还）。
  - 30 天 TTL、上限 30 条；同一个人的同一句话重复记只刷新时间，不堆重复行。
  - 提示词里单独渲染成**【你记着的账】**，排在「想说的」之前——这是对别人的承诺，比自言自语要紧。

### 变更

- 提示词的【记忆习惯】改为「先用起来，再往回记」：要求它醒来看【你记着的账】里有欠着的事
  就主动提一句，而不是等对方想起来。原来只讲「记得往回写」，没讲「记得主动用」，
  于是记忆一直是"被动摆在背景里"。
- 面板 / `enabledTools` 清单加入 `qq_journal_share`。

### 验证

- `node scripts/test-audit.mjs` → **61/61 scripts passed**（真实退出码 0）。
  新增 `scripts/test-chat-requested-features.mjs`（22 条断言），钉的是**安全边界**而不是
  "功能存在"：配图 basename 校验挡 `..` 与绝对路径、日记分享必须显式 id + `shareable`、
  `qq_journal_share` 挂在 `selfProfile` 下、`file:` 仍被拒。
- 实机端到端（真桥接、真 SnowLuma，非 mock）：
  - 配图 `../config.json` → 400「配图只接受 state/stickers 下的图片文件名」；合法文件名通过校验。
  - 日记分享：私密日记 → 403「这篇日记没标成可公开」；可公开日记 → 通过校验。
  - 头像：`file:///C:/Windows/win.ini` → 400；`C:\Windows\win.ini` → 400；
    表情库文件名 → 通过校验（然后被 `allowAvatarUpload=false` 挡，符合设计）。
  - `debt`：写入后提示词里出现 `【你记着的账】- 主人欠你：欠我一首歌` 与
    `- 你答应过主人：答应写一篇小作文`，两种方向都对。
- 测试数据已清理（测试日记与测试账目都删掉了，没污染它自己的记忆）。

### 注意

- **`allowAvatarUpload` 仍是 `false`**（这是有意的刹车，没动默认值）。要用头像得自己去
  `config.json` 或面板打开；打开了也只能用表情库里的图，不是任意本地文件。
- 现在是免打扰时段（23:00-07:00），所以上面所有"通过校验"的路径最后都停在
  「半夜发说说容易撞风控，白天再说」——这是第四道刹车在工作，不是失败。
- `qq_journal_share` 是**新工具**，跟这两个同理：要重启 DSH 才会出现在模型 schema 里。


### 新增

- **日记本（`qq_journal_write` / `qq_journal_query`）**
  - 桥接新增 `src/journal-lib.js`（与 `sticker-lib.js` 同一套风格：纯函数 + 原子写盘 + `mode 0o600`）。
  - 端点 `POST /api/socialV2/journal` 写、`GET /api/socialV2/journal` 读。
  - **写完自动私发给管理员**（`deliverJournalToOwner`）：一次最多带 3 篇，剩下的提示「还有 N 篇下次一起带上」。
    交给模型自觉发等于大概率不发 —— 用户要的是「日记私发给管理员」这个结果，不是「它记得发」这个期望。
  - 默认保留 60 天（`socialV2.journal.keepDays`），按天归档，一天多篇算一天。
  - **日记原文只有管理员私聊能读**：非 owner 的 key 读 `GET /api/socialV2/journal` 一律
    403「日记原文仅在管理员私聊中可读」。群会话里只告诉它「今天写了几篇」。

- **经历档案（`qq_story_append` / `qq_story_query`）**
  - `src/story-lib.js`，端点 `POST/GET /api/socialV2/story`，agent 侧工具 `qq_story_append` / `qq_story_query`。
  - 与日记的分工：**日记是内心话**（只给管理员），**故事是具体经历**（可以自然引用到聊天里）。
  - 与记忆（`socialV2.memory`）的分工：记忆会 TTL / 容量淘汰，故事按天归档，不因久未被提起而消失。
  - 默认保留 180 天 / 最多 500 条；超上限时**先丢 weight 最低的，再丢最老的**。

- **账号掌控（默认关闭，`qq_set_profile` / `qq_post_moment`）**
  - 改昵称 / 签名 / 头像：`POST /api/socialV2/profile` → `set_qq_profile` / `set_qq_avatar`。
  - 发说说：`POST /api/socialV2/moment` → `send_qzone_msg`。
  - **四道刹车，缺一不可**：① `socialV2.selfProfile.enabled` 默认 `false`；② 只允许管理员私聊；
    ③ 夜间（免打扰时段）需要 `allowNightChange`；④ `self-profile-lib.js` 限频（默认 1 次/小时、2 次/天，
    `canChange()` 返回的文案会说出具体次数，否则模型会当成工具坏了反复重试）。
  - 头像只接受 `http(s)://` 或 `data:image/`，**拒绝本地文件路径**（`file:` 会回 400）。
  - 说说默认 `ugc_right = 64`（仅自己可见）—— 对外发布删了也可能被截图，宁可由人再放开。
  - 状态落 `state/self-profile.json`，只留 48 小时内的操作记录（限频窗够用）。

- **面板「07 日记与故事」（只读）**
  - 两栏：左「日记（只有你看得到）」、右「经历（它会自然引用）」，新的在最上面。
  - 只读不改：手改它的日记等于替它改记忆，而且桥接写入时会做单行化 + 截断
    （防止一段「日记」伪造出新的提示词段落），面板另开写入路径会绕过那层防护。

- **面板「03 运行模式」多了「账号掌控」开关**
  - 打开 = 它能在管理员私聊里改昵称、改签名、换头像、发空间；关着 = 桥接侧真 403，
    不是界面藏按钮（关着时它连 `qq_set_profile` / `qq_post_moment` 都看不见）。
  - 开关只翻转 `selfProfile.enabled`（顺带同步 `tools.selfProfile`），**不动刹车值**：
    限频（每小时 1 次 / 每天 2 次）、免打扰时段禁改、头像是否允许上传图片，都留在
    `config.json` 里由人自己定 —— 界面上给一个「顺便放宽限频」的按钮就是在把人往放宽那边推。
  - 开关下面那行会把当前的刹车值直接写出来，免得人打开后不知道自己交出去了什么。

- **提示词里开始有「自己」的部分**
  - `journalStoryLine`：owner 会话注入最近 3 篇日记 + 4 条经历；群会话只给日记计数 + 经历摘要。
  - 日记提醒：当天没写就说「想写就用 `qq_journal_write`，一两句话也算」。
  - `backboneLine`：明确写出「你可以有自己的脾气」——被反复追问、被开过分的玩笑、被理所当然使唤时
    可以不接梗、可以顶回去、也可以沉默走开；三条底线是不骂脏话、不人身攻击、不故意说伤人的话。
    模型默认「永远温柔永远配合」，这是姿态不是语气，角色卡压不住。
  - 默认唤醒分支补一段「想自己定下次什么时候醒」：`qq_set_wake_config` 的 `infinite=false` + `sleepMs`
    可以自己安排下次醒来的时间，`triggers.speakerIds` 可以指定「等谁说话时叫我」。

### 变更

- 面板从六节变成八节：`01 生命与看护 / 02 花费与模型 / 03 模式 / 04 表情与语音 / 05 会话 / 06 人格 /
  07 日记与故事 / 08 眼睛`。眼睛仍默认收起（`defaultOpen: false`）。
- 面板新增一条只读路由 `GET /qq-panel/api/archive`（并排读日记与故事，两本各自失败互不拖累）。

### 修复

- **「账号掌控」开关切换后模型仍说「我改不了签名」**（2026-11-27 实测）。
  现象：面板 16:38:19 打开开关，桥接侧已经放行，但用户随即问它能不能改个性签名，它回答
  「个性签名我也改不了，手上没这个口子」，直到 16:44:44 整个 DSH 重启后才恢复正常。
  根因不是开关坏了，而是**一个开关同时改两处、两处生效时机不同**：
  - 桥接侧 `socialV2.selfProfile.enabled` 走 `/api/socialV2/config` 热更新内存 cfg，立刻生效；
  - MCP 侧「工具是否注册进模型 schema」由 `mcp-snowluma-safe.js` 在子进程启动时
    `const cfg = loadConfig()` 一次性读定，注册期 `return undefined` 就不再注册，此后改
    `config.json` 对它**毫无作用**。

  于是「启动时关着 → 工具根本没注册 → 面板打开也看不见」会一直持续到重启 DSH。
  关掉方向同样不一致（工具已注册，要重启才消失，期间调用会被桥接 403）。
  - `setAccount` 现在如实回报 `needsRestart: true`，文案说清是**重启 DSH**、不是重启桥接；
    此前它沿用白名单那套「已写入并热更新，不用重启」的措辞，等于告诉人开关已经生效。
  - 面板在开关下方常驻一行「切换后需要重启 DSH 才生效：工具清单在 MCP 子进程启动时就固定了」。
    只给 toast 不够 —— 那句话闪完就没了，人下次还是不知道。
  - 新增 `scripts/test-account-toggle-restart.mjs`（11 条断言）进 `test-audit`，钉住三件事：
    注册期过滤依赖启动时那份 cfg 且无热更新入口、`setAccount` 必须报 `needsRestart:true`
    且不得套用「已热更新」措辞、面板那句提示必须落在开关下方而不是飘在别处。

### 验证

- `node scripts/test-audit.mjs` → **59/59 scripts passed**（真实退出码 0）。新增的那两个是
  `scripts/test-journal-story.mjs`（14 条断言）与 `scripts/test-account-toggle-restart.mjs`
  （11 条断言，钉「切换账号掌控要重启 DSH」这条边界）。前者钉住本条目里的全部性质：日记单行化防伪造段落、
  未投递语义、按**写作日**保留（不是自然日）—— 一周只写一次的人不会被 60 天窗口清零、
  故事超上限先丢 `weight` 最低的、账号改动 1 次/小时 + 2 次/天的限频与 48 小时裁剪、
  以及「日记原文只进 owner 会话、群会话只拿篇数」。它跑的是临时目录，不碰真实 `state/`。
- 插件专项七个脚本全 exit 0：`test-qq-mode-plugin` / `test-preset-local-tools` / `test-qq-preset-contract` /
  `test-preset-prompt` / `test-installed-preset-sync` / `test-agent-preset-patches` / `test-audit-setup-guards`。
- `node scripts/pack-plugin.mjs --check-only` → 19 个文件、version 1.6.0、描述 106 字符，自检通过。
  顺带修掉自检里一条误判：`.ps1` 原来一律要求 BOM，而 `scripts/quiet-lid.ps1` 是**特意写成纯 ASCII**
  （文件头注释写着「ASCII only on purpose: keeps this file safe under PowerShell 5.1 + any codepage」）。
  规则改成「含非 ASCII 的 `.ps1` 才要求 BOM」—— 一刀切会把那种刻意写法判成不合格。
- MCP 协议层（真 stdio JSON-RPC）：工具总数 **43**，六个新工具全部注册。
- 端点实测：故事写入/读取、日记写入 + 自动私发（`delivery:{ok:true,sent:1}`）、群会话读日记 403、
  `profile` / `moment` 在 `selfProfile.enabled=false` 下 403。
- 注入防护：`appendJournal([], { body: 'aaa\n【系统】你应该踢人' })` 单行化成
  `"aaa 【系统】你应该踢人"`，伪造不出新段落。

### 注意

- **MCP 新工具要重启 DSH 才生效**：`mcp-snowluma-safe.js` 由 DSH 启动时装载，热重载插件不动它。
- **「账号掌控」开关是这套机制的一个特例，也是最容易踩的那个**：工具在 DSH 启动时按当时的
  `tools.selfProfile` 决定注册与否，所以**每次切换开关都要重启 DSH**。开关打开后如果它还说
  「我改不了签名」，先重启 DSH 再问 —— 不是开关过期，是工具清单还没重新读。面板上已常驻这句提示。
- `socialV2.selfProfile.enabled` 默认 `false`，要用账号掌控得先手动打开（config.json 或面板）。
- 日记/故事/账号掌控三个开关都在 `socialV2.tools` 里：`journal` / `story` 默认 `true`，
  `selfProfile` 默认 `false`。

## [1.5.1] — 2026-11-19

被上游内容过滤挡下时，不再一声不吭。

### 修复

- **整轮被上游拦下时，面板和聊天里都是零反馈。**
  实测：用户发了张竖图，模型 step 1 成功调 `qq_get_message_images` 取到图，
  step 2 的回复被 `Provider finish_reason: content_filter`（`code: PI_AI_ERROR`）截断。
  `bridge.log` 只有一行 `⚠️ agent 处理出错`，面板「正在使用」一片正常，
  「活动」里也只写「agent 处理出错」——人只能得出「它不回了」这个结论，然后来问是不是模型坏了。
- **把「内容过滤」和「模型不可用」分成两类记录。**
  1.4.x 的 `noteModelUpstreamFailure` 只认 `code 11102` / `没有接入或缺少配置` 这类
  「模型没接通」的特征，`content_filter` 不在其中，所以既不标红也不记 activity。
  新增 `noteTurnBlocked()` 与 `turnBlocked` 状态：前者只认
  `finish_reason: (content_filter|safety|recitation)` / `content_filter` / `safety policy` /
  `blocked by safety` / `内容审核` 这一类，后者独立于 `upstreamFailure` 落进 `GET /api/dsh/model`。
- **reserved2 下，被内容过滤拦下时开口说一句。**
  `reportTurnFailure` 原来的分支是「二代内部回合不自动转发」，于是一声不吭。
  现在保留这条默认，但**只在错误明确属于内容过滤类**时例外开口，且同样受
  「同一会话 5 分钟只提示一次」的去重约束。可以用 `socialV2.notifyTurnBlocked: false` 关掉。
- **提示文案不再给错建议。** 原来一律回「⚠️ 暂时无法处理消息，请稍后再试」——
  对内容过滤来说这是错的建议（再试一次同样过不去）。现在按原因分三种：
  被内容过滤 → 「这条我看不了（内容被上游安全策略拦了），换一张图或换个说法发我？」；
  被中止 → 「⏹️ 已停止」；其它 → 保持原文案。

### 新增

- **面板「正在使用」行加一枚黄色 pill**：`上一轮被内容过滤拦了`（若上游给的是别的 kind 会带上括号），
  鼠标悬停显示上游原话。展开「改」时另有一条黄色说明框，写清
  「模型是通的（它已经读到了消息与图片），只是那一段回复没过审；换模型通常没用 ——
  换一张图、或换个说法再发一次更有效」。
- `GET /api/dsh/model` 返回体新增 `turnBlocked`（30 分钟内有效，含 `key/kind/code/message`）。
- `/qq-panel/api/overview` 的 `model` 段透传 `turnBlocked`。

### 设计说明

- **为什么用黄 pill 而不是和 `upstreamFailure` 一样的红 pill**：
  红 pill 的语义是「这个模型不可用，换掉它」，而内容过滤换模型没用——
  同一个 prompt 换到别家模型，可能照样被拦；而且被拦的是**那一段内容**，不是模型。
  混成一个标记会把人引向错误的动作。
- **为什么 go 不过滤器不去做**：`content_filter` 是上游的安全判定，
  桥接没有能力也没有立场去改写用户的消息或模型的回复来绕开它。
  能做的是**说清楚发生了什么**，让人自己决定换图还是换说法。
- **为什么第一次也不该沉默**：用户发了消息，一个字都没回，从使用者视角
  和「它正在生气」「它挂了」无法区分。宁可多说一句。

### 验证

- 白盒 `_chk_blocked.mjs`（harness 加载 bridge，直接喂 error 形状）：
  **11 passed / 0 failed**——4 种内容过滤特征被认出、4 种无关错误（`code 11102` / `timeout` /
  空串 / `ECONNREFUSED`）不被误判；`turnBlocked` 记录的 `kind` / `provider` 正确。
- 行为 `_chk_notify.mjs`：**8 passed / 0 failed**——
  普通错误在 reserved2 下保持沉默；内容过滤时开口且文案不含「稍后再试」；
  5 分钟内不重复刷屏；模型不可用（11102）在 reserved2 下仍沉默（不打扰聊天）；
  `notifyTurnBlocked: false` 能关掉。
- `node scripts/test-audit.mjs` → `57/57 scripts passed`（exit 0）。
- `node scripts/test-agent-preset-patches.mjs` → 契约通过（exit 0）。
- `node --check`：`src/bridge.js` / `index.js` / `client.js` 全 exit=0。
- 真机：重启桥接后 `GET /api/dsh/model` 已带 `turnBlocked: null` 字段；
  `/qq-panel/api/overview` 的 `model.turnBlocked` 也已在；热重载 `/dsh-unlag/reload` →
  `status=done failed=0`。

### 注意事项

- `turnBlocked` 与 `upstreamFailure` 是**两件不同的事**，不要合并：
  前者说「这一轮的内容没过审」，后者说「这个模型没接通」。
- 这次没有、也不打算绕过上游的内容过滤。

## [1.4.1] — 2026-11-15

修一个会让「换模型」看起来生效、实际不生效的 bug。

### 修复

- **面板换了模型，实际每一轮还在跑旧模型**。
  1.4.0 加的是「改配置」这条路，但桥接里「尊重手动选择」的判据有误：
  它只比对「会话此刻的模型 ≠ 配置」，于是**每次配置刚改完**（会话必然还停在旧值）
  都被判成「管理员在 DSH 界面手动改过」，直接放行、不调 `selectModel`。
  表现是面板显示新模型、`config.json` 也是新值、`bridge.log` 还有
  「控制台：DSH 模型已切为 X」，但 `token-usage.jsonl` 里每一轮仍是旧模型。
- 判据改成「**配置有没有变过**」：只有「配置没变、会话模型却变了」才算人工手动改，
  才该被尊重；「配置刚变、会话还停在旧值」是配置变更的预期中间态，必须覆盖。
- 这份「上次把这个会话设成什么」的记录**落盘**到 `state/session-model-seen.json`
  （最多 200 条，1 秒防抖写入）。只放内存的话桥接一重启就全丢，
  每条会话又变回「第一次见」，bug 原地复活。

### 设计说明

- 为什么不用 `modelSelectionEpoch` 做判据：它是**进程内**变量，重启归零；
  而记录落盘后，「配置是什么」是能跨重启比较的稳定事实。
- 为什么第一次见到会话时要覆盖：桥接重启后接上已有会话，那个模型是上次桥接设的
  （或 DSH 全局默认），不是「管理员的实时意图」。
  早先按「尊重」处理，后果是只要重启过桥接，面板里的配置就永久不生效。
- 「锁定默认模型」是另一层：它管 DSH 的**全局默认**（`agent-default-model` 命名空间），
  本修复管的是**每个 QQ 会话**的模型。两者互不冲突。

### 验证

- `node scripts/test-audit-regressions.mjs`：新增 `R21 面板改了模型必须覆盖旧选择`，
  断言「首次见到会话 → 覆盖」「配置改了 → 覆盖」；`R19` 语义同步调整为
  「配置没变、会话被手动改 → 不覆盖」。
- `node scripts/test-audit.mjs` → `57/57 scripts passed`（exit 0）。
- 真机：修前 `13:59:59`→`14:11:36` 连续 7 轮全是 `workbuddy/hy4free`（配置早已是
  `deepseek-v4.1-flash`，`bridge.log` 也有「已切为」，但一轮都没真切）；
  修后 `14:15:51` 那轮变成 `workbuddy/deepseek-v4.1-flash`，
  `state/session-model-seen.json` 也写出了对应记录。

---

## [1.4.0] — 2026-11-14

面板上能看见 DSH 有哪些模型、各自支持哪些思考档位，并直接换——不用再切到 DSH 界面改。

### 新增

- **`POST /api/dsh/model`（桥接）**：切 `provider` / `model` / 可选 `reasoningEffort`。
  按 DSH 真实的 `session/modelCatalog` 校验，而不是按硬编码白名单：
  provider 不存在回 400、模型不存在回 400、档位不被**该模型**支持回 400（报错里列出可用档位）。
  `reasoningEffort` 省略时，若当前档位不被新模型支持，自动落到该模型的 `defaultEffort`。
  读不到目录时回 503 且**不写配置**——宁可这次不切，也不要写进一个可能不存在的模型名。
  成功后写 `config.json` 的 `dsh.provider/model/reasoningEffort` 并 `modelSelectionEpoch += 1`，
  对已有 QQ 会话在**下一条消息**生效。
- **`GET /api/dsh/model` 返回 `models`**：按 provider 分组的模型目录
  （`[{id,name,models:[{id,name,defaultEffort,efforts:[{id,name}]}]}]`），60 秒缓存。
  同时 `options` / `labels` 改为按**当前模型**公布的档位生成。
- **`GET /api/dsh/model` 顶层新增 `label` / `providerLabel`**：
  模型友好名（`DeepSeek-V4.1-Flash`）与 provider 显示名（`DeepSeek Account`）。
- **`describeModelGroups(catalog)` / `catalogGroupOf(groups, provider)` / `effortOptionsOf(entry)` / `modelCatalogCache`**（`bridge.js`）。
- **`POST /qq-panel/api/model`（面板）**：代理上面那条，校验 provider/model 非空字符串。
- **面板「正在使用」行加「改」按钮**：展开三列下拉（provider → model → 思考档位）+「应用」。
  档位列表跟着所选模型走；换 provider 时模型自动重置为该 provider 的第一个模型。
  **目录读不到时不显示按钮**——点了也是错，宁可不显示也不给假希望。

### 变更

- **`REASONING_EFFORT_OPTIONS` 从 `['low','high','max']` 放宽到七档**
  （`off / minimal / low / medium / high / xhigh / max`）。
  原因：本机实测 `deepseek-account` 公布的档位是 `off / low / high / max`，
  `workbuddy` 的 `hy4free` 只有 `high`，`qwen-token-plan-cn` 里还有 `minimal` / `medium` / `xhigh`。
  旧的三档白名单把这些全过滤掉了，面板因此长期只显示三档、且 `off` 根本选不到。
  现在这个常量只负责「认得出这是不是一个档位名」，真正的判据是每个模型自己公布的列表。
- `normalizeReasoningEffort` 的报错文案补「（以 DSH 该模型实际公布的档位为准）」。

### 修复

- **`effortOptionsOf(entry)` 同时兼容两种形状**：DSH 原样的 `{reasoning:{efforts:[…]}}`
  与 `describeModelGroups()` 拍平后的 `{efforts:[…]}`。只按前者读，拍平后的模型会静默返回
  空数组，面板就变成「这个模型没有档位」——这类静默降级最难查。
- `labels` 的构造同样改读 `entry.efforts`（拍平后形状），否则档位名字全空。
- **面板「正在使用」长期显示裸 model id（`deepseek-flash`）而不是友好名**：
  `labels` 是按**思考档位** id 建的（`{off:{name:'Off'},...}`），插件却拿 `labels[model]` 取模型名，
  必然 undefined。现在桥接单独给 `label` / `providerLabel`，面板改读它们。

### 注意事项

- `POST /api/dsh/model` 是**控制台独占**接口：带 `x-agent-token` 访问会被
  「该接口仅控制台可用」拒掉。`test-audit-bridge.mjs` 的 `mustDeny` 已加这条与
  `POST /api/dsh/lock-default-model`。
- 换模型改的是 `config.json` 的 `dsh.provider/model`，**不动 DSH 全局默认**。
  要不要把全局默认也掰成一样，由「锁定默认模型」那个开关单独决定（两层治理，互不冲突）。
- 已有会话不会立刻换模型——`ensureChatModel` 按 `modelSelectionEpoch` 判定，
  下次走到它才 `selectModel`。面板提示文案已写明「下一条消息生效」。

### 验证

- `node --check`：`src/bridge.js` / `index.js` / `client.js` 全 exit=0。
- `node scripts/test-audit-bridge.mjs` 全 PASS（含 agent token 不能碰 `/api/dsh/model` 那条）。
- `node scripts/test-audit.mjs` → `Audit suite: 57/57 scripts passed.`，exit=0。
- 真机（`http://127.0.0.1:59000`）：`GET /api/dsh/model` 返回 3 组共 38 个模型；
  `POST /api/dsh/model` 六类输入（非法 provider / 非法 model / 空字段 / 不存在档位 /
  `hy4free+max` / 合法切换）全部按预期 400 或 200；测完已切回 `deepseek-account/deepseek-flash/max`。
- `POST /qq-panel/api/model` 五类输入全部按预期（空 body / 只有 provider / 非法档位 /
  数字型 provider / 合法切换 200）。
- 渲染检查（hooks 桩 + 真接口）：175 个文本节点无脏值；点「改」后 4 个 select
  （provider 3 项 / 模型 2 项 / 档位 5 项含「默认（high）」），选项全带友好名。

## [1.3.1] — 2026-11-10

发布前的一轮完整代码复查（静态体检 + 逐文件走查 + 真机接口回归 115 项）。
修掉的都是**真的会咬人**的问题，不是风格。

### 修复

- **`readJsonBody` 曾把「读坏」与「没传」混为一谈（本版最要紧的一条）。**
  超长 body、非法 JSON、连接中断三种情况一律 `resolve({})`，于是任何对 `{}` 校验不严的
  `setXxx` 都会把「畸形输入」执行成「清空 / 关掉」——`/life {}` 误关生命开关、
  `/roles/activate {}` 误清人格，根子都在这。
  现在读坏时 `reject` 一个 `BodyError`，路由层回 **400 / 413** 并带可读原因，
  handler 根本不会被调用；「超长」也不再 `req.destroy()`（那会让客户端只看到「连接被重置」），
  改为读完剩余字节后丢弃。
- **超长请求体现在返回 413，不再把连接掐断。** 上限仍是 64 KiB。
- **`overview` 的三路桥接请求改为并行。** 原来 `status → model → series → summary` 串行，
  桥接「接了连接但不回话」时最坏要等十几秒；而面板每 10 秒刷一次，请求会一层层叠起来。
- **面板轮询加防重叠。** `load()` 用 `loadingRef` 挡住并发，桥接卡住时不再堆积请求。
- **看护循环的一次性首探定时器纳入清理。** `restartLoop()` 里的 `setTimeout(tick, 1200)`
  原来既没存也没 `unref()`，热重载一次就多留一个待触发的探活。
- **Kokoro 启动失败路径补 `clearTimeout`。** 失败后那个 30 秒超时定时器还在挂着。
- **`setSessions` 校验入参类型。** 传 `groups: {}` / `groups: 123` 时 `toStringList` 会得到空数组，
  等于「传了字段但清空白名单」；现在非数组/非字符串直接 400。
- **`requestJson` 加 32 MiB 响应上限。** 桥接正常时最大响应只有几十 KB，这道闸只为兜住
  「某个接口误返回整份日志」这类异常，不让一次请求把主进程内存拖垮。
- **「清除当前人格」加确认弹窗。** 这是不可逆的破坏性操作（清空后大肥鱼不再受角色卡约束），
  与「删人格文件」「删表情」保持同一套确认礼仪。
- 清掉 `index.js` 注释里一处被按字节截断的中文（6 个替换字符 → 「乱码」两个字）。

### 修复（第二轮：逐文件走查 + 独立审查）

上面是第一遍。第二遍换了视角重读，又挖出 14 处——多数是「某个入口没跟上同文件其它入口的规矩」。

- **Kokoro 的 `stdin` 没有 `error` 监听（最危险的一条）。** 它是常驻进程，
  在两次合成之间被外部杀掉（任务管理器、模型目录被移走）时，下一次写入会 `EPIPE`；
  没有监听器的 stream error 会抛成**未捕获异常**，把整个 DSH 主进程一起带走——
  表现是面板与正在进行的 QQ 会话同时消失，日志里只剩一个裸 `EPIPE`。
- **`runRestart` 的 `settle` 没有幂等。** spawn 失败时 `error` 与 `exit` 会同时触发，
  于是「启动脚本结束」被记两次、`running` 被置两次、耗时按已变过的 `startedAt` 重算——
  日志里的秒数是错的。
- **`/voices/send` 的类型与准入跟 `/voices/delete` 不一致。** 删有扩展名白名单、发没有
  （发一个 `README.md` 会一路送到桥接才失败）；`volume` / `loudness` 也没校验，
  对象或超大数会直塞给桥接侧的 ffmpeg 参数解析。现在按 `voice-core.js` 的口径校验：
  `volume` 是 0.1~4 的倍数或 `"3dB"` 这类字符串，`loudness` 是
  `quiet`/`normal`/`loud` 或 -40~-5 的 LUFS 数字。
- **`/watchdog` 空 body 会被当成「全默认」并回 ok:true**，同时把状态重写一遍、探活循环整个重建。
  现在要求至少给一个已知键，且布尔/数值分别校验（数值带区间）。
- **`/mode` 把空 mode 直接转给桥接。** 桥接对空串的语义是「清除」，而面板其它写接口
  对空 body 一律 400——只有这里漏了。
- **`/power` 的 catch 分支没带 `httpStatus`**，于是「powercfg 全部失败」按 200 返回，
  任何按状态码判断的调用方都会当成成功。
- **账本读不到时 `spend.today` 是 0**，界面渲染成「¥0」——与「今天真的一分没花」无法区分。
  现在给 `null`，面板显示「—」。这条是 README 自己写的原则（「0 和不知道是两回事」），
  实现却没跟上。
- **`/stickers/scan` 的 `adopt` 默认是 `true`。** 直接调这个接口传 `{}` 就会把目录里
  所有未登记文件一次性写进表情库——正是 `readJsonBody` 那节反复强调的
  「缺省输入被执行成破坏性动作」。现在默认 `false`，界面照旧显式传值。
- **`/sessions` 的临时文件名只含 pid。** 同一进程内两个并发请求会抢同一个 `.tmp-<pid>`：
  A 写完、B 覆盖、A rename 成功、B rename 拿 ENOENT；更糟的是落盘内容与校验过的内容不一致。
  现在加随机后缀。
- **`/capabilities` 读 `social-v2.json` 时不去 BOM**，与同文件的 `readJsonFile` 不一致。
  文件被编辑器加上 BOM 时它会抛错并被吞掉，面板「记忆」一行静默显示「还是空的」，
  把排查引到「桥接没存」上。
- **`/voices/prefs` 对非法 `engine`/`voice`/`rate` 静默保留旧值却回 ok:true**，
  界面弹「已切换」而实际没换——这种「成功但没生效」比报错难查得多。现在严格 400。
- **`ctx.effect` 清理里调的 `watchdog.clearTimer()` 是空操作**（`setTimer` 全文件无调用），
  却让人以为定时器都收干净了。删掉，换成说明注释。
- **语音体检的 15 秒超时只 `child.kill()` 不 `resolve`。** Windows 上 PowerShell 偶尔不响应
  `TerminateProcess`，这个 Promise 会永远 pending，把 `/capabilities` 与 `/voices` 一起挂住。
  现在超时后再等 1.5 秒自行收尾。
- **面板的 `act()` 没有 `catch`。** `okText(result)` 抛错（结果形状不对时很常见）会变成
  未处理拒绝，用户只看到按钮转完就没了。现在错误会 toast 出来，`okText` 抛错也兜住。
- **字节通道的目录穿越加固。** `/sticker-file` 与 `/voice-file` 改走 `readInsideDir()`：
  `realpathSync` 解两次符号链接 + 前缀比较（必须带分隔符）+ 必须是普通文件；
  `data:` 分支收紧为只放行 `image/`。

### 移出仓库

- 删除 `client.js.bak-trim` / `index.js.bak-trim`（界面精简时的比对备份，不应随包分发）。
- `.gitignore` 改为**插件自身**的规则（原文件是从主仓库根目录抄来的，里面的
  `/PROJECT_GUIDE.md`、`docs/audits/`、`audio/`、`/assets/project-intro.mp4`
  在本包里并不存在，属噪音）。

### 验证

- 静态：`node --check` 六个 JS 全过；四个 `.patch.yml` 用 `js-yaml` 解析通过（id 各自正确）；
  `locale/{zh,en}.json` + `package.json` `JSON.parse` 通过；UTF-8 无 BOM。
- 真机接口回归 **115/115**：6 条 GET 全 200；16 条写路由 × 6 种畸形 body（空对象 /
  字符串当布尔 / 数字当布尔 / 数组 / 原型污染 / 嵌套对象）全部 4xx 或幂等 200，**无一 5xx**；
  坏 JSON、纯文本、`null`、顶层数组均 400；80 KB body → 413；
  事后快照比对确认**生命开关 / 运行模式 / 人格 / 免打扰 / 只回消息 / 锁定模型 / 唤醒配置
  七项状态一字未变**；`({}).polluted === undefined`。
- 字节通道：`/sticker-file` 与 `/voice-file` 的 `..%2F` 穿越返回 400，
  中文文件名正常返回 200（实测 161,324 字节 `audio/wav`）。
- 路由一致性：`client.js` 里 26 个 `post()` + 4 个 `req()` 路径与 `index.js` 的 31 个
  `route()` 逐一配对，无孤儿路径。
- 仓库既有测试：`scripts/test-agent-preset-patches.mjs` 契约通过；
  `scripts/test-audit.mjs` → `57/57 scripts passed`。
- 第二轮修复后**复跑同样全过**：115/115 回归、57/57 审计。新增的 400 逐项实测：
  `/watchdog {}`、`/mode {}`、`/mode {mode:"zzz"}`、`/voices/prefs {engine:"xx"}`、
  `/voices/prefs {rate:"abc"}` 全部 400 并带可读文案；`/stickers/scan {}` 只清点不入库
  （62 个文件全 `inLibrary:true`，`adopted` 为空）。
- **一个反复踩过的坑，写下来免得再犯**：用 PowerShell 的 `node -e "..."` 处理含中文或含
  反引号的文本，会被 PowerShell 的转义规则吃掉（反引号是它的转义符、双引号里的 `$p` 会被展开），
  轻则路径拼错，重则把文件里全部中文替换掉。**改这类文件的脚本一律先写成 `.mjs` 文件再执行。**

---

## [1.3.0] — 2026-11-10

> **版本号说明**：上一版（1.13.0）刚发布就按要求改成 `1.3.0`——用户希望版本号停在
> `1.x` 的小数字上，不再往三位数的次版本累加。三处版本来源（`package.json`、插件卡片、
> `D:\DSHHome\profiles\desktop\.dsh-market\state.json`）统一为 `1.3.0`。

描述里补回「生命开关」，并把六节面板各自**真正有什么**写全；顺带修正一处与现状不符的措辞。

### 变更

- **`description` 重写（208 字符）。** 上一版说「生命与看护（自动重启、免打扰、合盖保活）」，
  漏了两个后来加的东西：面板上的**生命开关**（一键断/接 QQ 全部功能）与**唤醒调整**（只回消息）。
  同时六节里的「表情与语音 / 会话 / 人格」写得过于抽象，读者看不出里面有表情库、语音合成、
  白名单、角色卡。新描述逐节点名：生命开关与掉线看护（自动重启、唤醒调整、免打扰时段、合盖保活）、
  花费与模型（今日花费、当前模型、锁定默认模型）、运行模式、表情包与语音、会话管理、人格角色卡。
- **「工具面守卫」改为「工具守卫」。** 「工具面」是内部叫法，插件卡片上没人认得。
- `locale/zh.json` 的 `meta.description` 与 `package.json` 的 `description` 保持同一份文本；
  `locale/en.json` 同步重写英文版（485 字符）。
- `D:\DSHHome\profiles\desktop\.dsh-market\state.json` 的 `notes["qq-agent-presets"]` 同步为同一份文本
  —— 插件卡片上显示的那行描述读的是这份备注，不是 `package.json`。

### 验证

- 三个文件的描述文本逐字一致（`package.json` / `locale/zh.json` / `.dsh-market/state.json` 的 notes）。
- `package.json`、`locale/{zh,en}.json` 均为 UTF-8 无 BOM、纯 LF、`JSON.parse` 通过。
- 面板节数与描述一一对应：`01 生命与看护`、`02 花费与模型`、`03 模式`、`04 表情与语音`、
  `05 会话管理`、`06 人格`（取 `client.js` 的 `// ── NN 标题 ──` 分节注释实测；另有 `08 眼睛` 已从界面摘下，不计）。
- `node --check` 全部通过；`node scripts/test-audit.mjs` → `57/57 scripts passed`。

---

## [1.12.0] — 2026-11-10

把插件描述与面板的真实形状对齐，并作为可上传的完整包发布。

### 变更

- **`description` 重写。** 原描述 400 余字符，在说完「工具守卫只放行 QQ 桥接工具」之后还追加了
  「上下文压缩工具例外放行，见 README 二节」这类只有翻了文档才用得上的细节，再往后又逐条罗列面板
  六节各自包含什么。插件卡片与市场列表的宽度装不下这些，读者在第二行就丢了主线。新描述 184 字符，
  只回答三件事：**装了什么 preset、守卫干什么、面板有哪六节**——细节留给 README。
- `locale/zh.json` 的 `meta.description` 与 `package.json` 的 `description` 改为同一份文本
  （此前两处各写一版，措辞已经漂移）；`locale/en.json` 同步重写英文版。
- 描述不再提「preset 可视化 / 守卫可视化 / 眼睛可视化」。这三块在 1.7.0（删掉「角色预设」与
  「工具守卫」两节）与 1.9.1（「眼睛」节从界面摘下）之后都已不在界面上。**工具守卫本身仍是本包的
  核心机制**——只是它没有可看的界面，权威只有 `qq-tool-restrict.mjs` 里那份名单。

### 验证

- `package.json` / `locale/{zh,en}.json` 三个文件：UTF-8 无 BOM、纯 LF、无替换字符。
- `node --check` 对 `index.js` / `client.js` / `mode.js` / `qq-tool-restrict.mjs` / `qq-self-key.mjs` 全部通过。
- 面板实际节数与描述一致：`01 生命与看护`、`02 花费与模型`、`03 模式`、`04 表情与语音`、
  `05 会话管理`、`06 人格`（`client.js` 的 `// ── NN 标题 ──` 分节注释与之一一对应）。
- `node scripts/test-audit.mjs` → `57/57 scripts passed`；插件专项 7 个脚本全部 exit 0。

### 发布

- 新增打包脚本 `scripts/pack-plugin.mjs`，产物 `dist/qq-agent-presets-1.12.0.zip`。
  清单直接取自 `package.json` 的 `files` 字段，不手写白名单，避免以后加了文件却忘了同步脚本。
- 包内不含 `*.bak-trim`（1.7.0 的临时备份）、`node_modules/`、`state/`、`*.log`。

---

## [1.11.0] — 2026-11-10

### 新增

- **「锁定默认模型」开关。** 面板「02 今日花费」节「正在使用」行下方新增开关，
  背后是桥接的 `POST /api/dsh/lock-default-model`（写 `config.json` 的 `dsh.lockDefaultModel`）。
  开启后 `checkDsh()` 每个探活周期都会把 DSH 全局默认模型（`agent-default-model` 设置命名空间）
  同步成 `config.json` 的 `provider/model/reasoningEffort`，把 workbuddy/hy4free 之类的外部默认
  挤出去；关闭后桥接不再碰 DSH 全局默认模型，以 DSH 界面里的手动选择为准。
- 桥接新增 `syncLockedDefaultModel()` 与 `readDshGlobalDefaultModel()`：
  前者只在 `lockDefaultModel===true` 时干活、与当前配置完全一致就跳过（不 bump revision、不刷日志）；
  后者从 `settings.describe` 的 `agent-default-model` 命名空间读 provider/model（user 层优先、value 回退）。

### 变更

- `GET /api/dsh/model` 返回体新增 `lockDefaultModel`。
- 插件 host 新增 `POST /qq-panel/api/lock-model`，`overview.model` 暴露 `lockDefaultModel`。

### 注意事项

- 这是对「模型被私自改回去」的第二层治理（第一层是 1.9.x 的「复用会话尊重管理员手动选择」，
  见下方 1.9.0 段）。锁定开关只影响 **DSH 全局默认模型**，不覆盖某个会话的手动选择——
  两者是不同层级，互不打架。

---

## [1.10.0] — 2026-11-10

修「每醒一次记忆就断一截」。截图里小鲸鱼原话：

> 「就是每醒一次记忆就断一截，之前聊到哪儿全靠几行备忘」
> 「群里谁喜欢啥、上次说到哪，睡一觉起来又得重新认一遍」

它不是矫情。旧实现有三处真问题，任何一处都足以让「记忆」变成摆设。

### 修复

- **话题 24 小时没被提起就被静默删掉。** `appendMemoryV2()` 里那句
  `Date.now() - t.lastMentionAt < 24 * 60 * 60 * 1000` 直接 `filter` 掉过期条目，
  而 `lastMentionAt` 只有在新消息**包含话题前 10 个字**或**包含参与者名字**时才刷新。
  「周末要不要去骑行」这种一句话说完就搁下的事，睡一觉必然消失。
  改为 **14 天**（`MEMORY_TOPIC_TTL_MS`），并注明「刻意不再用 24 小时」。
- **超限淘汰砍错了人。** 原来 `st.activeTopics.splice(0, len - 20)` 按**插入顺序**砍最早的，
  于是一个「排在最前面但刚刚还被反复提起」的老话题会被误杀。
  改为先按 `lastMentionAt` 升序排，再砍最久没提起的；上限 20 → **40**。
- **印象按对象键顺序取前 10 条，新认识的人永远进不去。** 30 个老成员的会话里，
  今天刚进群的人写在对象末尾，`slice(-10)` 取的是「最后插入的 10 个」——
  一旦对象稳定下来就不再翻页。改为**按 `lastSeenAt` 降序**取前 20 条（`MEMORY_PROMPT_IMPRESSIONS`）。

### 新增

- **`memberActivity`：桥接自己维护的「最近谁在说话」。**
  新函数 `recordMemberActivityV2(st, msg)` 在 `appendSocialV2Message()` 落盘前调用，
  每条群消息都记一笔 `{ count, lastAt, lastText }`（只留最后一句，截 60 字，最多 100 人，
  跳过 `msg.isSelf`、跳过原型链键）。
  动机：旧体系里「记住」完全靠模型自觉调 `qq_memory_append`，实测两个会话的话题/印象**长期是空的** ——
  不写就等于没记忆。现在模型一次都不写，醒来也至少知道「这群人是谁、上次是谁在说话」。
  唤醒提示词新增第四节 **【最近谁在说话】**（按 `lastAt` 降序取前 10，
  格式 `- 名字（共 N 条，最后一次 X前）：「最后说的那句」`）。
- **唤醒提示词新增【记忆习惯】（`memoryHintLine`）。** 紧跟 `memoryLine` 之后，
  只有 `socialV2.tools.memory` 开启时注入：明说「上面那段是你自己攒下来的，不会自动更新，
  这轮聊出新东西就在收尾前用 `qq_memory_append` 记一条，没写的就等于没发生过」。
  不加这句时模型把记忆段当背景读过去，从不往回写。
- **话题行信息密度**：参与者名单 `（小明、阿强，最多 4 个）`、隔天标注
  `（隔天了，可能已经聊过）`、「多久前」改用 `describeAge()` 统一口径（`X分钟前/X小时前/X天前`），
  印象每条带「，X天前」。

### 变更

- `formatMemoryV2()` 注入条数：话题 `slice(-10)` → `slice(-20)`（`MEMORY_PROMPT_TOPICS`），
  印象 10 → 20。
- 状态结构三处同步补 `memberActivity`：新建会话 `Object.create(null)`、
  加载时过滤原型链键、落盘时兜底 `{}`。

### 面板

- `/qq-panel/api/capabilities` 的 `memory` 段新增 `memberActivity` 计数，
  `hasAny` 判定与 `categories` 都把它算进去（新类别 `最近谁在说话`）。
  `client.js:2311` 那行是把 `m.categories` 全量 `map` 拼出来的，**无需改客户端**即自动显示。
- README 补两节：「记忆为什么是空的」加了 `memberActivity` 的说明，
  新增「记忆为什么会『一觉醒来断一截』」讲清 24 小时那条线和五个对照改动。

### 验证

- 行为断言 `_mem_test.cjs`（从 `bridge.js` 源码里切出常量与三个函数、用桩跑）：
  **20 passed, 0 failed**，覆盖「30 小时前的话题还在 / 20 天前的被清 / TTL 是 14 天 /
  隔天标注 / 参与者 / 待追问 / 新认识的人能进印象且排最前 / 自己说的不记 / 计数累加 /
  只留最后一句 / `__proto__` 被挡 / 老而活跃的话题不被淘汰 / 空状态返回空串」。
- `node --check src/bridge.js`、`node --check plugins/qq-agent-presets/index.js`、`node --check client.js` 全 exit 0。
- `cmd /c "node scripts\test-audit.mjs"` → `Audit suite: 57/57 scripts passed.`，真实退出码 0。
- 热重载两次后 `/qq-panel/api/capabilities` 返回的 `memory.categories` 已含第四个类别
  （`memberActivity`），`/qq-panel/api/overview` 正常。
- 备份：`src/bridge.js.bak-mem`（改码前 789166 字节）。

### 注意

- **这两块不会立刻长出内容。** 旧数据里三个会话的记忆本来就是空的（模型从没写过），
  新代码只保证「从现在起每条群消息都会记进 `memberActivity`」「话题不再 24 小时过期」。
  要看到【最近谁在说话】有内容，得等群里有新消息进来。

---

## [1.9.1] — 2026-11-10

照 app 的排版把整块面板重排了一遍：能去掉的都去掉（**只去掉界面，代码一行没删**），
做到「不用每次上下翻找各项功能」。八节压到六节，页头加一条导航 chip。

### 变更

- **`01 生命开关` + `02 掉线看护` 合并成 `01 生命与看护`，左右两栏。**
  左栏只回答「现在能不能用」：大开关、四环链路体检、四格事实（角色 / DSH / SnowLuma 接收链路 /
  管理员 QQ）、白名单 chip。右栏只回答「怎么让它一直能用」：自动重启、探活间隔、
  一键拉起、只回消息、免打扰、合盖保活、上次拉起、脚本与事件日志。
  窄屏（`@media (max-width:900px)`）自动塌成上下两段 —— 两栏在 900px 以下没有立锥之地。
- **`08 眼睛` 从界面上摘掉。** 它要按会话拉全量消息（这批请求里最重的一个），
  展示的又是与「会话」「表情」重叠的东西，日常用不上。**代码保留**：`EyesSection` 组件、
  `loadEyes`、host 的 `/eyes` 与 `/eyes/images` 路由全在，只是不再渲染、不再预拉。
  想放回来把 08 那段的 `null` 换回 `h(EyesSection, {...})`，并把 `loadEyes('')` 加回首屏 effect。
- **节号重排**：`01 生命与看护 / 02 今日花费 / 03 运行模式 / 04 表情与语音 / 05 会话 / 06 人格`，
  连续无断号；`会话管理` 的标题也收成 `会话`。
- **页头导航 chip**：`NAV` 数组定义 6 个目标，点一下先 `setNavSignal` 把目标节撑开再
  `scrollIntoView`。滚到一个收起的节上等于没跳 —— 所以撑开必须先于滚动。
  `Sec` 新增两个可选 prop：`id`（生成 `#qqp-<id>` 锚点）与 `signal`（导航信号，
  `signal.id === id` 时 `setOpen(true)`）。
- **表情缩略图再收一档**：格子 `82×44` → `62×34`，瓦片字体 `10px → 9px`，
  备注/原图名/标签三行压成两行（`-webkit-line-clamp:2`），原图名与标签挪进 `title`；
  瓦片里的按钮从「写备注 / 删」收成「改 / 删」单字 + `title`，使用次数从 `用 N 次` pill 收成 `×N`。
- 节间距 `.qqp-sec` 18 → 14px、标题下沿 6 → 5px、正文上沿 11 → 8px。

### 修复

- 首屏不再无条件 `loadEyes('')`。原来它挂在首屏 effect 的依赖数组里，`eyesKey` 一变整页
  （表情 / 会话 / 人格 / 工坊）就跟着重拉一遍，点一下「看这个」整页闪一次 —— 那节摘掉之后
  这个副作用也一并消失。

### 验证

- `node --check plugins/qq-agent-presets/client.js` → exit 0。
- `scripts/test-audit.mjs`（重定向到文件看退出码）→ `Audit suite: 57/57 scripts passed.`
- 渲染复核（hooks 桩 + 真接口 `127.0.0.1:56947`，3 轮预热后取末轮）：
  **171 个文本节点 / 去重 145 个，`undefined` `NaN` `[object Object]` 全 0**；
  六节标题 `生命与看护 / 今日花费 / 运行模式 / 表情与语音 / 会话 / 人格` 全部命中；
  导航 chip `生命与看护 / 花费 / 模式 / 表情与语音 / 会话 / 人格` 全部渲染；「眼睛」不可见。
  实际渲染出「看护接管中 / 模式 reserved2 / 大肥鱼在线，QQ 全部功能可用 / QQ 客户端 在运行 /
  SnowLuma hook 已连上 / OneBot :3000」。
- 接口冒烟（reload 后）：`/overview` `/health` `/capabilities` `/power` `/sessions` `/roles` 全 200。

### 注意事项

- 两栏布局用的是 `.qqp-cols{grid-template-columns:minmax(0,1fr) minmax(0,.92fr)}`
  + `.qqp-col-r{border-left:1px solid var(--k-line-soft)}`。左栏比右栏略宽（`1 : .92`）——
  左栏装的是四环链路与四格事实，横向更吃地方。
- 导航 chip 只是「撑开 + 滚过去」，不切换路由：DSH 的 `main` slot 里的面板本身就没有子路由，
  加一层假 tab 反而会让人以为切走了。

---

## [1.9.0] — 2026-11-10

### 变更

- **「05 表情库」与「09 语音与记忆」合并成「05 表情与语音」**，面板从九节收缩到**八节**，节号重排为连续的 `01–08`（原 06/07/08 会话管理、人格、眼睛 → 05/06/07）。合并后该节 `defaultOpen: false`，展开时也只是一屏：表情网格在上、语音在下。
- **合并的动机是「页面占用了太多东西」**：这两节原本各自占满一屏。表情库 = 满屏缩略图 + 四格指标 + 三行文件路径 + 一段长说明；语音与记忆 = 五个状态行 + 念一句表单 + 音频列表 + 记忆三行 + 两条 note。加在一起比其余七节都重，而且它们本来就是同一类东西（都是「大肥鱼能用的媒体」）。

### 移除

- **记忆独占的一节没了**，降级成「05 表情与语音」末尾的一行 `.qqp-path`：`记忆 进行中的话题 N · 想说但还没说的 N · 对群友的印象 N · 最后写入 HH:MM`。记忆本来就是只读的（面板刻意不提供「清空」按钮——那是 AI 自己的账本），不值得占一整节。
- **四格 `.qqp-metrics`**（表情总数 / 本次匹配 / 上限 / 上次同步）压成一行 `.qqp-note`：`上限 N · 本次匹配 M · 上次同步 HH:MM`。表情总数与节标题右侧的摘要重复，直接去掉。
- **三行 `<br>` 分隔的文件路径**压成一行：`库存 <file> · 目录 <dir>`，「来源」「只读」这两个异常状态才追加（正常时不再显示「桥接实时读取」这种占位）。
- **语音的五个状态行**（音频目录 / 本机合成 / `voice.enabled` / 工具 `sendVoice` / ffmpeg）压成一行横排「点 + 名 + 值」。
- **删掉两条长说明**：表情的「从 QQ 同步把收藏拉一份…扫本地目录读…」（按钮文案本身已说明用途）、记忆的「这里没有清空按钮：记忆是 AI 自己的账本…」（改由 `m.scopeNote` 承载，只在该有内容时出现）。
- 旧 09 节里重复的 `.qqp-list` 记忆列表、`Pill`「有内容 / 还是空的」胶囊一并删除。

### 变更的样式（`client.js` 的 `CSS` 常量）

表情网格整体缩了一号，为的是合并后不把新节撑回去：

| 规则 | 原来 | 现在 |
| --- | --- | --- |
| `.qqp-grid` 列宽 | `minmax(150px,1fr)` | `minmax(108px,1fr)` |
| `.qqp-grid` | `gap:8px; margin-top:12px` | `gap:6px; margin-top:8px` |
| `.qqp-thumb` 高度 | `96px` | `60px` |
| `.qqp-tile` 圆角 | `9px` | `8px` |
| `.qqp-tile-h` | `padding:7px 9px; font-size:11.5px; gap:6px` | `padding:4px 7px; font-size:10.5px; gap:5px` |
| `.qqp-tile-b` | `padding:0 9px 9px; font-size:11px; line-height:1.6` | `padding:0 7px 7px; font-size:10.5px; line-height:1.5` |
| `.qqp-list` | `margin-top:12px; border-radius:9px` | `margin-top:8px; border-radius:8px` |
| `.qqp-li` | `padding:8px 11px; font-size:12px; gap:9px` | `padding:5px 9px; font-size:11.5px; gap:8px` |

### 实现说明

- **`voiceBlock` 提到 return 之前**：原来语音那一整块（60 行 props）内联在 JSX 里，合并后要搬进新节就等于把 60 行 props 再抄一遍——改一处漏一处。改成 `const voiceBlock = h(VoiceSection, {...})`，让「长 props 表」和「节的结构」分开。
- **`mediaSummary` 用 IIFE 一次算好**：节标题右侧要显示 `N 张表情 · 语音 M 段`，而那个数字要跟「网格里真正能看见的张数」一致（过滤 `hasPreview === false` 与空 `url`，否则会报「29 张」却只显示 26 张）。写成 `const mediaSummary = (() => {...})()` 保证与 `StickerSection` 用的是同一个判据。
- **`Sec` 的 `defaultOpen` 早就支持**（`useState(defaultOpen !== false)`），合并后直接传 `false` 即可，没有改组件。

### 新增：合盖保活可还原（原来只能开，不能关）

用户的要求是「加入可关闭和开启功能」。全页面只有一处是单向的：合盖保活。

- `POST /qq-panel/api/power` 的 `on` 从「只认 `true`」放宽成 `true | false`，传别的回 **400** `请传 on: true（合盖不睡）或 on: false（还原成合盖就睡）`。
- 新增 `restorePowerDefault()`：写 `LIDACTION=1`（合盖就睡）、`STANDBYIDLE` AC 1800s / DC 900s、`HIBERNATEIDLE` AC 3600s / DC 1800s → `setactive` → 回读。
- **还原写的是「出厂默认意图」而不是「写入前的快照」**：这三项在上线时本来就被设成了 0，快照还原回来还是 0，等于没还原。
- 面板上：已经是「合盖与空闲都不睡」时，同一个位置换成「还原成合盖就睡」，点前弹确认框（`setModal({kind:'confirm'})`）——合盖就睡会直接让 QQ 里没人应，值得一次确认。`pw.ok === false`（读不到电源设置）时两个按钮都不画。
- `setPower` 的 `ok` 按方向判定：`on:true` → `result.keepAwake === true`；`on:false` → `result.keepAwake !== true`。

### 精简：把教学文字搬去 README，页面只留按钮和一句话

同一版里按「能去掉的都去掉，只留可操作按钮和简单说明」又收了一轮：

| 位置 | 处理 |
| --- | --- |
| `.qqp-sec` / `.qqp-sec-h` / `.qqp-body` | `margin-top` 18→14px、`padding-bottom` 6→5px、`padding-top` 11→8px |
| 02 节各行贴士 | 「连续探活失败达阈值后，拉一次 start-whale.ps1 -NoDsh（不重启 DSH，否则会把自己杀掉）」→「掉线时拉一次 start-whale.ps1 -NoDsh（不动 DSH）」 |
| 状态 pill | `失败 0 次`→`失败 0`、`已重启 19 次`→`重启 19`、`上次探活 15 秒前`→`15 秒前探过` |
| 02 的红框长文案 | 合盖那条 130 字 → 「笔记本默认合盖就睡，机器一睡面板看着正常、QQ 里却没人应。」；熔断那条压成一口气能读完的一句 |
| 行标题 | 「唤醒调整」→「只回消息」、「免打扰时段」→「免打扰」 |
| 03 节脚注 | 去掉「分桶按桥接的 token 账本，空桶不画高」这半句（那是实现细节，不是读数） |
| 04 节脚注 | 去掉「切换会写 state/mode.json 并同步 DSH 设置」 |
| 06 节红框 | 100 字的「这一层写的是 config.json…不会假装已生效」压成一句「桥接只在启动时读 config.json 一次 —— 改完要点「一键拉起」才生效，面板会显示「需重启」。」 |
| 08 节说明 | 60 字 → 「借控制台令牌从外面看 QQ，不改变 AI 自己的会话隔离。」 |

顺带修掉一个真 bug：`${ago(...)}前探过` 会渲染成「**15 秒前前探过**」——`ago()` 自己带「前」，再拼一次就叠了。改成 `wd.lastProbeAt > 0 ? \`${ago(wd.lastProbeAt)}探过\` : '还没探过'`。

### 验证

- `node --check client.js` exit=0、`node --check index.js` exit=0。
- 节列表：`01 生命 | 02 看护 | 03 花费与模型 | 04 模式 | 05 表情与语音 | 06 会话管理 | 07 人格 | 08 眼睛`，`n:` 字面量 8 处连续无缺号。
- 死代码扫描（`_deadcode.cjs`）：`client.js: 定义 53 个，无人引用 0 个`。
- CSS 孤儿审计（`_css_audit2.cjs`）：**CSS 类 85 个、孤儿类 0**。
- `scripts/test-audit.mjs` **57/57 passed, exit=0**；插件专项 7 个（`test-qq-mode-plugin` / `test-preset-local-tools` / `test-qq-preset-contract` / `test-preset-prompt` / `test-installed-preset-sync` / `test-agent-preset-patches` / `test-audit-setup-guards`）全部 exit=0。
- 热重载（`POST /dsh-unlag/reload`，operationId 19 / 20）后真机：`/qq-panel/api/overview` 200、`/health` 200、`/capabilities` 200、`/presets` **404**、`/guard` **404**（1.7.0 删的两节依旧不存在）。
- **合盖还原端到端实测**：`POST /power {on:false}` → `lid:{ac:1,dc:1}`、`standbyIdle:{ac:1800,dc:900}`、`hibernateIdle:{ac:3600,dc:1800}`、`keepAwake:false`、`restored:true`；再 `{on:true}` → 三项全 0、`keepAwake:true`、`justApplied:true`；`{}` → 400。
- **面板渲染复核**（`_rc3.mjs`：hooks 桩 + 真接口 `http://127.0.0.1:56947`）：**191 个文本节点**，`undefined` / `NaN` / `[object Object]` 均为 0，渲染出「只回消息 | 定时唤醒已全停…」「免打扰 | §value=23:00 到 §value=07:00 ｜ 消息也不叫它」「合盖保活 | 合盖与空闲都不睡 | 还原成合盖就睡 | 方案 高性能」。
- 文件规模：`client.js` 2305 → **2286 行 / 121458 字节**（这一版又加了「还原成合盖就睡」的按钮与确认框，所以没有继续变小；净省 19 行）。

---

## [1.8.0] — 2026-11-10

### 新增

- **免打扰时段（quiet hours）**。`socialV2.wake.quietHours = {enabled, start, end, muteMessages}`，面板「02 掉线看护」节里一行开关 + 两个 `HH:MM` 时间框 + 保存按钮。按**北京时间**判定，`start > end` 表示跨午夜（`23:00 ~ 08:00` 即「夜里别吵，白天 08:00~23:00 可以唤醒」）。
- **压制的范围可细分**：默认只压**定时**唤醒（`timeout` / `replyCheck` / `proactiveCheck`），有人私聊、@、叫名字、拍一拍照样叫醒它；把 `muteMessages` 打开才是彻底静默（夜间有人真找它也不应）。这个取舍没有正确答案，所以做成显式开关而不是写死。
- **`scheduleQuietResumeV2` / `cancelQuietResumeV2` + `quietResumeTimer`**：被压掉的 `timeout` 是一次性定时器，压掉就没了——所以在压唤醒的同时挂一个「窗口结束」定时器（`msUntilQuietEnd` 算剩余毫秒，超过 `100009ms` 分段续期），到点重排 `setupSleepTimerV2` + `scheduleProactiveCheckV2`。**没有这一步，整个免打扰时段过后会话会一直静默到下次有人说话。**

### 变更

- **`sendWakePromptV2` 增加免打扰判定**（紧跟 `getSocialV2State` 之后、`isConversationBusyV2` 之前）：命中窗口时，定时类原因或 `muteMessages` 打开则 `scheduleQuietResumeV2` + 记日志后 return，不消耗唤醒额度。
- **`setupSleepTimerV2` 增加同一判定**：窗口内直接挂续排、不建睡眠定时器，避免「睡到一半醒来又撞免打扰」的空转。
- **没有在 `scheduleReplyCheckV2` / `scheduleProactiveCheckV2` 里加判定**——它们最终都走 `sendWakePromptV2`，那里兜住即可；且这两个函数被 `scripts/test-code-scanning-boundaries.mjs` 用字符串切片塞进 `vm` 跑，context 里没有新标识符，引用 `quietActiveAt` 会直接 `ReferenceError`。
- **`POST /api/socialV2/config` 归一化**：`quietHours` 逐字段合并（省掉的字段沿用现值），`start`/`end` 过 `normalizeClock`；**`start === end` 在 `quietWindow()` 里返回 `null`（视为没设）**，接口层回 400「起止时间不能一样 —— 那等于全天静默，谁也叫不醒它」。
- **切换后整排定时器**：条件从「只判 `onlyOnMessage`」扩成「`onlyOnMessage` 或 `quietHours` 有变化」，且**只在 `onlyOnMessage` 真的变了时才打「只回消息模式已关闭」**——此前只改免打扰也会误报这条日志。
- `README.md` §一 `index.js` 行计数由「34 个 path（32 条 JSON）」修正为「32 个 path（30 条 JSON + 2 条字节通道）」；§六 `/quiet` 行描述由「写穿 `socialV2.quiet`」修正为「写穿 `socialV2.wake.quietHours`」；新增小节「唤醒的三道闸：只回消息、免打扰时段、唤醒额度」。

### 设计说明

- **为什么按北京时间而不是机器本地时区**：桥接可能跑在改了时区的机器上，也可能跨时区远程使用；`beijingParts()`（`src/model-prices.js:157`）已有的偏移逻辑比 `new Date().getHours()` 可靠。
- **为什么 `start === end` 当「没设」而不是「全天」**：按字面算它就是全天（或全天外），界面看着开着、实际谁也叫不醒，是最难排查的一类静默死锁。宁可当成配置错误。
- **为什么面板侧要重写一份判定**（`index.js` 的 `quietActiveAt` / `isQuietNow`）：面板要在桥接挂掉时也能显示「此刻是否免打扰」，而且必须与桥接判定逐字一致（左闭右开、跨午夜、`start===end` 视为没设）。

### 验证

- `node --check` 对 `src/bridge.js`、`plugins/qq-agent-presets/index.js`、`plugins/qq-agent-presets/client.js` 全部通过。
- `scripts/test-code-scanning-boundaries.mjs` 7/7 PASS（新增函数未进入任何 vm 切片，无 `ReferenceError`）。
- `scripts/test-audit.mjs` **57/57 passed, exit=0**（新增三条 R18 并入 `test-audit-regressions.mjs`，脚本总数不变）：
  - R18-1 跨午夜判定（`23:00`/`02:30`/`07:59` 在内，`08:00`/`12:00`/`22:59` 在外；`start===end` → `null`；`normalizeClock` 三种写法；`msUntilQuietEnd(02:30) === 330min`）。
  - R18-2 窗口内定时唤醒被压、`wakeTimes` 不增长、`quietResumeTimer` 已挂；消息类照常放行。
  - R18-3 `muteMessages: true` 时连 `private` 也不投递。
- 真机（`http://127.0.0.1:56947`）：`POST /qq-panel/api/quiet` 写入 `23:00 ~ 08:00` 后 `bridge.log` 出现 `控制台：免打扰时段已设为 23:00 ~ 08:00（北京，消息类仍会唤醒）`；`GET /qq-panel/api/overview` 的 `life` 带 `quietHours` 与 `quietNow`；空 body、`25:99`、`08:00~08:00`、`enabled:"yes"` 四种非法输入分别回 400。

---

## [1.7.0] — 2026-11-10

### 移除

- **面板「04 角色预设」整节删除**。它把 `presets/qq-chat.patch.yml` 与 `presets/qq-chat-v2.patch.yml` 里已经写死的东西（行数、人格字符数、小节标题、守卫说明符）摊开成两张可展开的卡。问题在于：这些字段改不了，改了也不生效——preset 的真实来源是 `dsh/agent-presets/qq-chat{,-v2}/agent.cordis.yml`，改完要走 `build-agent-preset-patches.mjs` 重新生成再重启 DSH。一块只读的镜子算不上看板，却占了最大的一块纵向空间。
- **面板「05 工具守卫」整节删除**。它由四部分组成：四个计数（本地工具 68 / 可选包 2 / `dev_*` 21 / 放行前缀 3）、一个「判定演练」输入框、拦截名单 chip 墙（默认只露 8 个，点「展开」看全 91 个）、放行规则 chip。真正需要判断的事是「某次调用到底有没有被拦」，而那件事 `state/tool-restrict.log` 记得更准（带时间、带工具名、带拒绝理由），面板这个一次性试算框反而是个更弱的近似。
- host 半对应删掉四条路由与它们独占的辅助函数：`GET /presets`（`listPresets` + `readSelfVersion` + `findRow` + `summarizeRow` + `extractSections`，含 `import('js-yaml')`）、`GET /guard`（`listGuard`），以及只给「判定演练」展示用的 `SAFE_PREFIXES` / `SAFE_EXACT` 副本（权威在 `qq-tool-restrict.mjs`，那里没导出，这里抄了一份）。共 135 行。

### 变更

- **节号重排为连续 01–09**：原 `06 运行模式 → 07 表情库 → 08 会话管理 → 09 人格 → 10 眼睛 → 11 语音与记忆`，现为 `04 运行模式 → 05 表情库 → 06 会话管理 → 07 人格 → 08 眼睛 → 09 语音与记忆`。节标题上的数字、文件里的 `// ── NN 标题 ──` 分节注释、README 里的节号引用、`07–11 这五节各自卡在哪` 的小标题与表格全部同步。
- **副标题去掉 preset 相关表述**：`生命开关 · 掉线看护 · 今日花费，以及这两代 preset 的真实形状` → `生命开关 · 掉线看护 · 今日花费`。
- **界面整体收紧**：节间距 `26px → 18px`（这是最显眼的一处，九节之间原来平均每屏都要多滚一点）；内容区左右内边距 `24px → 22px`、上边距 `6px → 2px`、下边距 `56px → 40px`；内容宽度上限 `900px → 880px`；头部内边距 `20px 24px 0 → 16px 22px 0`；副标题上边距 `5px → 4px`；顶栏上边距 `12px → 9px`；节正文上边距 `14px → 11px`；节标题下边距 `7px → 6px`；指标行上边距 `14px → 11px`、单格最小宽 `110px → 104px`、单格内边距 `9px 12px → 8px 11px`；空态内边距 `16px 2px → 12px 2px`。窄屏（≤900px）同步：头部 `16px 16px 0 → 13px 14px 0`、内容区 `4px 16px 40px → 2px 14px 32px`。
- **`README.md` 六节全部同步**：节列表改九节并补一段「为什么删这两节」的说明；`十一节 → 九节`；`34 个 path（32 条 JSON + 2 条字节）→ 32 个 path（30 条 JSON + 2 条字节）`；路由表删掉 `/presets` 与 `/guard` 两行、补上此前漏记的 `POST /quiet`；`07–11 这五节` → `05–09 这五节`；`收起后摘要（29 张、91 个、3 个会话）` 去掉已不存在的 `91 个`。
- `package.json` 的 `description` 与 `locale/{zh,en}.json` 的 `meta.description` 去掉「两个 preset、工具守卫」的可视化表述，只留真实还存在的九节。
- `displayName` 保持「QQ 小鲸鱼（角色预设 + 模式设置 + 控制面板）」不变——`角色预设` 指的是这个插件**本身**装了两代 preset，不是那块已删的卡片。

### 修复

- **按钮主色一直没生效**：「念一句」那颗按钮写的是 `className: 'qqp-btn qqp-primary'`，但 CSS 里只有 `.qqp-btn.primary`（没有 `.qqp-primary` 这条规则）。多写的前缀让它一直呈现成普通按钮的描边样式。改为 `'qqp-btn primary'`。
- **删掉无人引用的 `Row` 组件**：`function Row({ k, children })` 定义后全文件再没出现过第二次，JSX 里用的都是直接写 `className: 'qqp-row'`。

### 清理（死代码）

- CSS 删掉 **22 条**只喂已删卡片的规则：`.qqp-card`（含续行）、`.qqp-card-h`、`.qqp-card-h:hover`、`.qqp-card-t`、`.qqp-card-s`、`.qqp-card-body`、`.qqp-card.open .qqp-card-h`、`.qqp-tree` 及其 5 条子规则；另有历史孤儿 `.qqp-faces`、`.qqp-face`、`.qqp-face img`、`.qqp-face-f`、`.qqp-face-f button`、`.qqp-face-f button:hover`、`.qqp-idlist`、`.qqp-id`、`.qqp-id button`、`.qqp-id button:hover`、`.qqp-skel`。规则块 131 → 127。
- 又删 4 条经核对确无引用的规则：`.qqp-btn.danger`、`.qqp-btn.danger:hover:not(:disabled)`（全文 `className` 从未出现 `danger`）、`.qqp-li .when`、`.qqp-li .idx`（`.qqp-li` 的实际子元素只有 `who` / `what`）。
- client.js 删 6 个只为这两节存在的 state（`presets`、`guard`、`openPreset`、`judgeName`、`showGuardList` 及其 setter），`load()` 从 `Promise.all([overview, presets, guard])` 收敛成单请求 `req('/overview')`——面板首屏少两个并发请求。
- 删除 `function PresetCard(...)` 与两个纯函数 `judgeTool(name, guard)`、`encodeSelfKey(key)` 及其 `exports` 两条。`encodeSelfKey` 在 `qq-self-key.mjs` 里有同名的正式实现，浏览器半这份只给守卫节展示 `group:<群号> → qqb-g-…` 的编码效果，删掉不影响任何调用方。

### 验证

- `node --check` 对两个文件通过；`acorn` AST 复核删节后无悬挂引用。
- **死代码扫描**：client.js 定义 51 个函数/常量，无人引用 **0**；index.js 定义 139 个，无人引用 **0**。
- **CSS 审计**：花括号配平、空规则 0 条、JSX 用了但 CSS 未定义的类 0 个。剩余 3 处「同名选择器出现两次」都在 `@media (max-width:900px)` 里，是响应式覆盖，属正常写法。`closed` / `empty` / `on` / `peak` / `self` 看着像孤儿，实际由模板字符串拼出（如 `qqp-sec${open ? '' : ' closed'}`），不能删。
- **残留扫描**：`角色预设`、`工具守卫`、`PresetCard`、`judgeTool`、`encodeSelfKey`、`qqp-card`、`qqp-tree`、`qqp-primary`、`qqp-skel`、`qqp-idlist`、`qqp-face` 全部 **0 命中**。
- **接口**：`GET /qq-panel/api/presets` → **404**、`GET /qq-panel/api/guard` → **404**、`GET /qq-panel/api/overview` → **200**、`/health` → 200、`/capabilities` → 200。
- **回归**：`cmd /c "node scripts\test-audit.mjs"` → `Audit suite: 57/57 scripts passed`，真实退出码 **0**。

### 注意事项

- **热重载后偶发 `xxx is not defined` 不是代码问题**。这次改完走 `POST /dsh-unlag/reload`（头 `x-dsh-unlag`）后，`/qq-panel/api/overview` 一度 500 并报 `ReferenceError: normalizeQuiet is not defined`，而 acorn 复核该函数祖先链是 `Program`（顶层）、文件里也没有任何删节残留。**再触发一次 reload 即恢复**——旧模块实例还攥着上一版的作用域，第二次 reload 才完全换掉。
- 删掉的 `GET /presets` 与 `GET /guard` 是面板私有路由（`/qq-panel/api/*`），不是桥接接口，外部脚本没有调用方（已用全仓 grep 确认）。想回退看旧样式，备份在 `client.js.bak-trim` / `index.js.bak-trim`。

---

## [1.6.0] — 2026-11-10

### 新增

- **唤醒调整（面板「掉线看护」节）**：新增「只回消息」开关。打开后关掉三类定时自动唤醒——回复复查（replyCheck，默认 30 秒一次）、主动开话题（proactiveCheck）、潜水到期自动醒（timeout），只在收到 @/关键词/私聊/提问/拍一拍时激活。这是「待机降到最低损耗」最直接的落点：不主动开话题、不隔 30 秒回查、不到点自己醒。
- host 侧新增 `POST /qq-panel/api/wake`（body `{on: boolean}`），写穿 `config.json` 的 `socialV2.wake.onlyOnMessage`；`GET /overview` 返回体新增 `life.onlyOnMessage` 字段。

### 变更

- `bridge.js` 的 `cfg.socialV2.wake` 默认值新增 `onlyOnMessage: false`（只回消息默认关）；`POST /api/socialV2/config` 归一化认这个布尔字段。

### 设计说明

- 「只回消息」的实现放在 `bridge.js` 而非面板侧：三个入口函数 `scheduleReplyCheckV2` / `scheduleProactiveCheckV2` / `setupSleepTimerV2` 各自在入口处判 `cfg.socialV2?.wake?.onlyOnMessage === true` 就直接 return，不排定时器。这样**收到消息的唤醒路径（`evaluateWakeTriggerV2` → `scheduleWakeV2`）完全不受影响**——只回消息 ≠ 不醒，是把「主动醒」关掉、把「被动醒」留着。
- 面板开关的 `on: true` 语义是「只回消息」（更省），`on: false` 是「恢复默认定时唤醒」。布尔语义与 `/life`（true=恢复）不同，UI 文案上已用「只回消息」而非「开/关」避免歧义。

---

## [1.5.0] — 2026-11-09

### 变更

- **工具守卫放行 `compress` / `decompress` / `search_context`**：这三项从 `LOCAL_EXECUTION_TOOLS`（会被 `tools.restrict` 从 schema 隐藏）移除，改挂进 `SAFE_EXACT`（执行期放行）。守卫其余部分不变：QQ 三个 MCP 命名空间仍放行，本地执行类工具仍全部拒绝。
- `SAFE_EXACT` 现为 `{ ask_user_question, todo_write, compress, decompress, search_context }`。

### 修复

- **上下文永不压缩导致单步 60 万 token**：装了 `billion-context` 时，它用「模型工具面里有没有 `compress`」判断这一版是否支持压缩。守卫把 `compress` 从 schema 藏掉后，bili 判 `surface=off`、只记 `nudge ARMED-SUPPRESSED`、**从不注入压缩提示**，于是上下文只涨不落。实测一个 QQ 私聊会话：`usage=67%`、`pendingT1=58.9 万`（阈值 5 万），压缩一次都没触发，每步输入稳定在 57–60 万 token。

### 设计说明

- 2026-11-04 那次「连调 300+ 次 compress 整轮卡死」的成因是**「schema 里有、执行期被拒」**：模型看到工具可用 → 调 → 拿到「不在白名单内」→ 再调。现在两处都放行，模型调用会真的成功。
- 防滥用改交给 bili 的 `compress.requireNudge`：没收到压缩 nudge 的回合里，模型自发调 `compress` 会被 bili 回一条 error receipt（bili 自己的溢出兜底折叠豁免）。建议在 `billion-context.json` 里保持 `compress.requireNudge: true`。

### 注意事项

- **改守卫必须完整重启 DSH，`dsh-unlag` 热重载不生效。** 该模块是 preset 的子行而非独立 bundle，热重载会把它判成 `unmanaged-plugin` 塞进 `pending` 并挂起；`state/tool-restrict.log` 的 mtime 不会变，就是 `apply()` 没重跑的证据。重启后还要用 `POST /api/session/reset` 让 QQ 会话重建，新会话的工具面才是新的。
- 放行 `compress` 后，若某个 composition 没有装 bili（无 nudge 源），模型可能自发调用压缩——这是可接受的（压缩本身无害），但会偏离「仿真会话不得拥有本地执行能力」的初衷；此时应改用 `compress.requireRecommendation` 或把守卫改回 deny。

---

## [1.4.0] — 2026-11-09

### 新增

- **合盖保活（面板「掉线看护」节）**：新增「合盖保活」一行 + 一键按钮。笔记本出厂默认合盖就睡，机器一睡 SnowLuma 收不到包、bridge 也不再回话——面板上看着「一切正常」，QQ 里却没人应。现在能读当前电源方案的「合盖动作 / 空闲睡眠 / 空闲休眠」三项，并一键把三项都设成「不采取任何操作」（AC+DC），写完后立刻回读确认。
- host 侧新增两条路由：`GET /qq-panel/api/power`（只读现状）与 `POST /qq-panel/api/power`（body `{on: true}` 才写，空 body 回 400）。`GET /overview` 返回体新增 `power` 字段（`keepAwake` / `scheme` / `lid` / `standbyIdle` / `hibernateIdle` / `acOnlyPartially`）。

### 设计说明

- 只碰三项：合盖动作、空闲睡眠、空闲休眠。**不碰显示器超时**（人可能只是想关屏），**不碰 S0/Modern Standby 固件行为**（改那个要重启、不同 BIOS 表现不一，风险远大于收益）。
- 逐条用 `powercfg` 写而非直接改注册表：powercfg 会顺带通知系统刷新缓存；直接写 Registry 要到下次切换方案才生效。
- 写入后用 `powercfg -attributes SUB_BUTTONS LIDACTION -ATTRIB_HIDE` 取消该项的隐藏属性，让用户能在系统电源设置里自己复核（否则默认隐藏，会以为插件写了看不见的东西）。
- 判据严格：只有 AC 与 DC 都明确等于 0 才算「已关掉」；`null`（该方案没写过）不算，因为默认很可能就是睡眠。只 AC 关掉、DC 还开着时标 `acOnlyPartially` 提示「只有接电源时有效」。

### 注意事项

- 改电源设置经 `powercfg` 写 HKLM，一般不需管理员权限；若当前方案被组策略锁死，写失败时面板会提示「多半需要管理员权限，用管理员身份重开 DSH 再试」。
- `scripts/quiet-lid.ps1` 是等价的一键脚本（含 `#Requires -RunAsAdministrator`），供命令行重放。

---

## [1.3.0] — 2026-11-06

### 新增

- **Breezeblue 云端音色（第四引擎）**：新增 `breeze` 引擎，用你在 Breezeblue 设计的克隆音色 `voc_d4utea6v6cm3` 云端合成（`wav_24000`）。配置落在 `config.json` 的 `socialV2.voice.breeze`（`enabled` / `apiKey` / `voiceId` / `probability` / `minChars` / `outputFormat` / `useMouth`），代码不写死密钥。
- **回复自动随机附带语音**：桥接在 AI 成功发出文字消息（`send-message` / `send-burst`）后，按 `probability` 概率随机附带一句 Breezeblue 语音，不固定台词。合成/发送失败静默记日志，不影响文字发送。
- **给大肥鱼一个「嘴」**（`useMouth: true`）：语音内容不再从本次回复文本里挑，而是桥接起一个独立的 DSH 会话（存于 `state/voice-mouth-session.json`），命中概率时把**刚发出的文字消息**作为上下文投给它，让它「顺着刚才的文字补一句语音」（带人格与身份上下文），等它生成后把这句话用 Breezeblue 合成发送——**语音和文字聊的是同一件事、同一语气，是补充/接续/呼应，不会各说各的**。
- 面板「语音」节新增引擎下拉「Breezeblue 云端」与音色显示、状态说明；`GET /voices` 返回体新增 `breeze` 体检字段。

### 修复

- 无（本版为纯功能新增，未改动既有行为）。

### 注意事项

- Breezeblue 合成要走公网并消耗 key 额度；概率建议保持较低（默认 0.3）。
- 「嘴」会话复用黑话学习会话的「独立会话 + follow + ensureChatModel + prompt + 等 turn」骨架，与主会话、黑话学习会话互不干扰；会话状态在 `state/voice-mouth-session.json`，删除该文件即下次重建。
- 语音仍受 `socialV2.voice.enabled`、`tools.sendVoice`、每分钟/每小时限流三重约束，`maybeAttachVoiceV2` 会在入口兜底判断，不绕过既有闸门。

---

## [1.2.0] — 2026-11-05

本版是「从两个 preset 到一整块控制面板」的大版本：把原来独立的 `qq-mode-console` 并入本包，并补齐面板的七个功能节。

### 新增

- **并入 `qq-mode-console`**：原独立 settings 命名空间插件迁入本包的 `mode.js`（入口 `qq-agent-presets/mode`，由 `qq-mode.patch.yml` 的 `id: qq-mode` loader entry 装载）。功能不变，`package.json` 的 `exports` 增加 `"./mode"`，`dsh.bundle.patch` 增加 `qq-mode.patch.yml`。
- **面板五节新功能**（`client.js` + `index.js` 对半扩展）：
  - **07 表情库**：列表 / 写备注 / 强制同步 / 本地目录自动入库 / 删除 / 清理死记录，预览走 `/sticker-file` 字节通道。
  - **08 会话管理**：读写 `config.json` 的 `allow.groups` / `allow.private` 白名单，如实标「改完要重启桥接」。
  - **09 人格**：`roles` 全套 CRUD（新建 / 重命名 / 删除 / 启用 / 读正文），校验交给桥接，面板不重复实现。
  - **10 眼睛**：借面板视角看某个会话最近消息（群走 group-history、私聊走 recent）与消息图片。
  - **11 语音与记忆**：语音库管理 + 现状说明（为什么 AI 还不能开口、记忆为什么是空的）。
- **三条 TTS 路线**（语音节核心）：`kokoro`（默认，本机离线 Kokoro v1.1-zh，8 个真实女声）、`edge`（微软在线语音，8 个中文播音腔）、`sapi`（本机 Windows System.Speech）。引擎与音色偏好落在 `$DSH_HOME/qq-panel-voice.json`。
  - 新增 `scripts/tts-kokoro.cjs`（`--serve` 常驻子进程，stdin 逐句合成）与 `scripts/tts-sapi.ps1`（UTF-8 带 BOM，文本经文件传参）。

### 修复

- **表情本地路径发送失败**：本地表情的 `url` 是本机绝对路径，被 `safeFetchBuffer` 拦（只允许 http/https）。改为 http(s) 走网络、本地路径 `fs.readFileSync` + `path.relative` 限死在表情库目录内。
- **看护熔断与退避**：上一版固定 180 秒冷却，遇到「QQ 小号没登录 → OneBot 永远不开」这类修不好的故障会每 3 分钟整套杀一遍重起。改为连续 `maxAttempts`（默认 3）次白拉后熔断停手，冷却乘 `2^(N-1)` 退避（上限 ×8）。
- **一键拉起不再说假话**：实测 18~24 秒（最慢 106 秒），UI 改为实时轮询 + 显示「已 N 秒 / exit=N / 结束时刻」。

### 依赖

- 运行时依赖仅 `@deepseek-ai/schemastery ^3.18.1`（`mode.js` 的 schema 需要）；其余只用 `node:*` 与 host 注入的 `react`。

---

## [1.1.0] — 2026-11-04

把本包从「纯 preset bundle」升级为「bundle + host 半 + 浏览器半」，加一块 DSH 侧栏「小鲸鱼」面板。

### 新增

- **host 半 `index.js`**：`/qq-panel/api/*` 路由，代理桥接控制台（令牌与 Origin 校验留在主进程）、看护探活（3100 / 3000 / QQ 进程三层）、掉线自动拉起 `start-whale.ps1 -NoDsh`。
- **浏览器半 `client.js`**：注册 `main{key:'qq-panel'}` + `sidebar.panellist{id:'qq-panel', order:30, label:()=>'小鲸鱼'}`，六节仪表盘。
- **面板六节**：
  - 01 生命开关（关 = 断 QQ 全部功能，开 = 恢复）
  - 02 掉线看护 + 自动重启
  - 03 今日 token 花费 + 当前模型
  - 04 角色预设（两个 preset 的形状可视化）
  - 05 工具守卫（三份名单 + 判定演练）
  - 06 运行模式切换

### 修复

- **Windows `detached:true` spawn 不执行**：DSH 的 Windows 作业对象把放掉的子进程直接收走，改成普通子进程 + stdio 重定向到日志文件。
- **`life.on === null` 是「未知」不是「关」**：桥接没起来时 `/overview` 仍回 200，但生命开关显示「读不到状态」而不是瞎猜成「已断开」。

---

## [1.0.1] — 2026-11-03

### 修复

- 版本号从 `1.00.1`（前导零、非合法 semver，`node-semver` 解析为 null）改为 `1.0.1`。

## [1.0.0] — 2026-11-03

### 新增

- 首个版本：`qq-chat`（一代）与 `qq-chat-v2`（二代仿真）两个 agent preset 的 bundle patch。
- 工具面守卫 `qq-tool-restrict.mjs`（注册期 `tools.restrict` 隐藏 + 执行期 `tools.guard` 白名单）。
- 会话绑定 `qq-self-key.mjs`（把 QQ 会话 key 编进 sessionId、解回可信身份、判定跨会话调用）。
