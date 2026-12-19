// Regression guard for the host tool registration and DSH compatibility surface.
// Run with: node tool-contract.test.mjs
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { name, inject } from './index.js'
import { buildPcTools } from './pc-operator.mjs'
import { RESTRICTED_TOOL_NAMES } from './qq-tool-restrict.mjs'
import { routeAuthFor, parseVersion, compareVersions, isAtLeast } from './dsh-compat.mjs'

assert.equal(name, 'qq-agent-presets')
assert.ok(inject.includes('webServer'), 'host must inject webServer')
assert.ok(!inject.includes('tools'), 'tools must be optional so a DSH service rename cannot block mount')
const hostSource = fs.readFileSync(new URL('./index.js', import.meta.url), 'utf8')
assert.ok(hostSource.includes("ctx.get('tools')"), 'host should resolve tools via ctx.get')
assert.ok(hostSource.includes('typeof webServer.register !=='), 'host should feature-detect webServer.register')
const clientSource = fs.readFileSync(new URL('./client.js', import.meta.url), 'utf8')
assert.ok(clientSource.includes('__DSH_MODULE_LOADER__'), 'client should try alternative DSH module loaders')
assert.ok(clientSource.includes('未找到 DSH 客户端模块加载器'), 'client should not throw when the loader is missing')

// Manifest 必须显式声明 DSH 版本范围，DSH 用它决定是否装载；
// 覆盖 0.2.2-rc.5 / 0.2.3 预发布 / 0.3.0-alpha / 0.3.0-rc，0.4 才要求重新升级插件。
const manifest = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
assert.equal(manifest.engines?.dsh, '>=0.2.2-rc.5 <1.0.0-0', 'engines.dsh must accept future 0.x releases')

// 0.2.2-rc.5 / 0.2.3-alpha.x / 0.3.0-alpha.1 工具名兼容网。
// 这些名字来自 DSH 的 changelog：cordis_inspect 替代旧的两个 inspect 工具，
// enter/exit_worktree 替代 create_worktree，schedule_view 是 0.2.2-alpha.2 后的新名字；
// codebuddy_ask 是本机 dsh-connect-workbuddy 启用了 CLI 路由后出现在全局层的执行口子。
for (const required of [
  'cordis_inspect',
  'enter_worktree',
  'exit_worktree',
  'schedule_view',
  'codebuddy_ask',
  'working_directory',
  // 0.3.0-rc.1 新出现/仍然存在的本地能力
  'apply_patch',
  'unlag_refresh',
  'user_terminal_list',
  'user_terminal_read',
]) {
  assert.ok(RESTRICTED_TOOL_NAMES.includes(required), `qq-tool-restrict should deny ${required}`)
}

// 面板路由全部走宿主默认鉴权（同源 Web UI），不再声明 anonymous。
assert.equal(routeAuthFor('/qq-panel/api/health'), undefined)
assert.equal(routeAuthFor('/qq-panel/api/pc/desktop/organize'), undefined)

// 版本比较要能区分预发布，否则「下次 DSH 升级」时兼容层会判断错。
assert.equal(parseVersion('v0.3.0-alpha.1')?.major, 0)
assert.ok(compareVersions('0.2.2-rc.5', '0.2.3-alpha.1') < 0)
assert.ok(compareVersions('0.3.0-alpha.1', '0.3.0') < 0)
assert.ok(isAtLeast('0.3.0-alpha.1', '0.2.3-alpha.1'))
assert.equal(isAtLeast('0.2.2-rc.5', '0.2.3-alpha.1'), false)

const tools = buildPcTools({ dshHome: 'D:/DSHHome' })
const names = tools.map((tool) => tool.name).sort()
const expected = [
  'pc_desktop_list', 'pc_desktop_organize', 'pc_desktop_undo',
  'pc_look', 'pc_open_folder', 'pc_screenshot', 'pc_senses',
].sort()
assert.deepEqual(names, expected)
for (const tool of tools) {
  assert.equal(typeof tool.description, 'string')
  assert.equal(typeof tool.execute, 'function')
  assert.equal(tool.parameters?.type, 'object')
  assert.equal(typeof tool.output?.render, 'function')
}

// DSH 的 image ContentBlock 只接受 attachments 服务签发的 durable ref。
// pc_look/pc_screenshot 不能把裸 base64 放进 render，否则会话日志里出现
// {type:'image', data}；下一轮 dsh-llm 读 version.attachment.attachmentId 抛异常，
// 整个 QQ 私聊从此每轮都失败。这里锁住 render 的输出形状。
const ref = { attachmentId: 'sha256:test', mediaType: 'image/png', bytes: 1, width: 1, height: 1 }
for (const toolName of ['pc_look', 'pc_screenshot']) {
  const tool = tools.find((item) => item.name === toolName)
  const value = toolName === 'pc_look'
    ? { ok: true, screenshot: { ok: true, file: 'x.png', attachment: ref } }
    : { ok: true, file: 'x.png', attachment: ref }
  const blocks = tool.output.render({}, value)
  assert.equal(blocks[0].type, 'text')
  const image = blocks.find((block) => block.type === 'image')
  assert.ok(image, `${toolName} should expose a durable image block`)
  assert.equal(image.attachment.attachmentId, ref.attachmentId)
  assert.equal('data' in image, false, `${toolName} must not put raw base64 in the image block`)

  const withoutAttachment = tool.output.render({}, {
    ...value,
    ...(toolName === 'pc_look'
      ? { screenshot: { ok: true, file: 'x.png' } }
      : { attachment: undefined }),
  })
  assert.equal(withoutAttachment.some((block) => block.type === 'image'), false,
    `${toolName} must fall back to text without a durable attachment`)
}
console.log(`ok ${name}: inject=${inject.join(',')} tools=${names.length}`)
