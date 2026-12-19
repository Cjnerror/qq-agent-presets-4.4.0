# DSH 兼容性矩阵与升级检查

本文件是 `qq-agent-presets` 对 DeepSeek Harness（DSH）的兼容边界与兜底策略。

## 兼容矩阵

| DSH 版本 | 状态 | WebServer `auth` | 工具面 | 备注 |
| --- | --- | --- | --- | --- |
| `0.3.0-rc.2`（当前 Desktop） | 已对账 | 默认 `required` | 新工具已纳入 deny | `engines.dsh = >=0.2.2-rc.5 <1.0.0-0` |
| `0.2.3-alpha.x` | 已适配 | 默认 `required` | `cordis_inspect` 合并、`working_directory` 移除 | 插件按新接口实现 |
| `0.2.2-rc.5` | 保留兼容 | 无 auth 字段（传入被忽略） | 旧工具仍在，deny 保留 | 可回退 |
| `0.4.x ~ 0.9.x` | **预期可用** | 未知 | 运行时探测 + 降级 | 版本范围已放行，无需改 `engines` |
| `1.0.x+` | 需重新核对 | 未知 | 未知 | 超出 `engines`，升级前跑检查并扩大范围 |

## 兼容性兜底（4.4.0 起）

目标：**DSH 小版本更新不会让插件整体装载失败**。任何一块 API 变化只影响对应能力，不影响 QQ 聊天 preset。

- **版本门槛**：`engines.dsh = >=0.2.2-rc.5 <1.0.0-0`。0.x 的更新不会再因为范围被拒绝装载。
- **服务获取**：`webServer` / `tools` / `attachments` 全部用 `ctx.get(...)` 软获取；`tools` 不再设为必需注入。
- **能力探测**：
  - `ctx.effect` 缺失或签名变化 → 退回直接执行，不抛错；
  - `webServer.register` 缺失 → 跳过面板路由并写日志，preset 仍可用；
  - `tools.register` 缺失 → 跳过 `pc_*` 工具并写日志，面板与聊天不受影响。
- **路由注册**：每条路由独立 try/catch；注册失败只跳过该条，并清理旧路由残留（`sweepStaleRoutes`）。
- **客户端加载器**：依次尝试 `__ModuleLoader__` / `__DSH_MODULE_LOADER__` / `moduleLoader` / `DSH.moduleLoader`；都找不到时只告警，不抛错（面板不显示，宿主功能不受影响）。
- **诊断**：`state/qq-panel.log` 会记录 `DSH 版本 / authRoutes / node` 与 `API 能力：webServer.register / tools.register / effect`。

## 兼容层职责

`dsh-compat.mjs` 只放跨版本、无副作用的能力：

- `parseVersion` / `compareVersions` / `isAtLeast`：支持预发布比较。
- `readDshVersion`：从 `DSH_INSTALL_DIR/package.json` 或 `DSH_CLIENT_VERSION` 读取。
- `describeDshCompat`：输出 `version / authRoutes / node`。
- `routeAuthFor`：面板路由使用 DSH 默认鉴权（同源 Web UI），保留为未来跨进程路由的扩展点。

业务代码不要直接判断 DSH 版本；需要分支时在兼容层加具名能力函数并补测试。

## 升级检查流程

```powershell
# Desktop（app.asar 里的 DSH）
$env:ELECTRON_RUN_AS_NODE = '1'
& "$env:DSH_NODE_EXECUTABLE" scripts/check-dsh-compat.mjs

# 普通 Node 安装
node scripts/check-dsh-compat.mjs

# 插件自带
pnpm run check:dsh
```

`0 failed` 视为表面兼容；`WARN` 项人工确认（旧版无 auth、旧工具仍在、asar 访问等）。

## 一次 DSH 升级的固定动作

1. 跑上面的检查，记录版本与 `WARN/FAIL`。
2. 若 DSH 仍是 `0.x`，`engines.dsh` 不需要改；**只有 1.0+** 才需要重新核对并扩大范围。
3. 只看插件实际用到的表面：
   - `webServer.register`（路由/鉴权）
   - `ctx.get('tools')` 与 `tools.register`
   - `ctx.effect`
   - agent preset 的 patch 行与子行 scope
   - 客户端模块加载器与 `slots.register`
4. 只改 `dsh-compat.mjs`、兼容垫片与 deny 名单；不要动业务逻辑。
5. 跑 `node tool-contract.test.mjs` + `node scripts/check-dsh-compat.mjs`。
6. 在 DSH 重启后确认：面板 `/qq-panel/api/health` 正常；QQ 群/私聊各发一条消息，确认 preset 没有 `turn/start` 后立即 error。

## 已知薄弱点

- 若 DSH 1.0 改了 preset patch 格式或客户端 slots 协议，面板/预设仍可能需要适配；这些属于大版本升级的预期工作，不属于“小版本更新即失效”。
- 客户端 UI 的 React 版本若发生大版本变化（如 19→20），需要复核 `require('react')` 与标准 props。