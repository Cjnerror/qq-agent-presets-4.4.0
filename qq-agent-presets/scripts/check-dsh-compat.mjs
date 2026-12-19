// DSH 升级自检：只读检查，不加载 DSH 代码，不改 profile。
//
// 用法：
//   node scripts/check-dsh-compat.mjs
//   node scripts/check-dsh-compat.mjs --dsh "D:\\DeepSeek Harness\\resources\\app.asar\\dsh\\node_modules\\@deepseek-ai\\dsh"
//   node scripts/check-dsh-compat.mjs --json
//
// 检查的是插件依赖的 DSH 表面：WebServer auth、tools restrict/guard、preset scope、
// prompt 变量、工具名和工作目录工具。升级 DSH 后先跑它，再决定是否需要改 dsh-compat.mjs。
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { compareVersions } from '../dsh-compat.mjs'

const PLUGIN_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function argValue(name) {
  const index = process.argv.indexOf(name)
  return index >= 0 ? String(process.argv[index + 1] ?? '').trim() : ''
}

const installDir = argValue('--dsh') !== ''
  ? path.resolve(argValue('--dsh'))
  : String(process.env.DSH_INSTALL_DIR ?? '').trim() !== '' ? path.resolve(process.env.DSH_INSTALL_DIR) : ''
const jsonMode = process.argv.includes('--json')

// Desktop 的 DSH 在 app.asar 里，普通 Node 的 fs 读不到。若当前进程不是 Electron
// 且安装目录在 asar 里，自动用 DSH 自带的 Electron（ELECTRON_RUN_AS_NODE=1）重跑一遍。
if (process.versions.electron === undefined && installDir.includes('app.asar')) {
  const electron = String(process.env.DSH_NODE_EXECUTABLE ?? '').trim()
  if (electron !== '' && fs.existsSync(electron)) {
    const result = spawnSync(electron, [fileURLToPath(import.meta.url), ...process.argv.slice(2)], {
      stdio: 'inherit',
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
      windowsHide: true,
    })
    process.exit(result.status ?? 1)
  }
}

function readText(file) {
  try { return fs.readFileSync(file, 'utf8') } catch { return '' }
}

function readJson(file) {
  try { return JSON.parse(readText(file)) } catch { return null }
}

function findPackageFile(pkg, candidates) {
  if (installDir === '') return { file: '', text: '' }
  const dshRoot = path.resolve(installDir, '../../..')
  const pkgDir = path.join(dshRoot, 'node_modules', '@deepseek-ai', pkg)
  for (const candidate of candidates) {
    const file = path.join(pkgDir, candidate)
    if (!fs.existsSync(file)) continue
    return { file, text: readText(file) }
  }
  return { file: '', text: '' }
}

const results = []
function check(id, level, detail) { results.push({ id, level, detail }) }
function pass(id, detail) { check(id, 'pass', detail) }
function warn(id, detail) { check(id, 'warn', detail) }
function fail(id, detail) { check(id, 'fail', detail) }

const version = installDir === '' ? '' : String(readJson(path.join(installDir, 'package.json'))?.version ?? '')
if (installDir === '') {
  fail('install-dir', 'DSH_INSTALL_DIR 为空；请在 DSH 会话内运行，或用 --dsh 指向 @deepseek-ai/dsh 目录')
} else {
  pass('install-dir', installDir)
  pass('version', version || '(manifest 无 version)')
  if (installDir.includes('app.asar') && process.versions.electron === undefined && version === '') {
    fail('asar-access', '当前 Node 不读 app.asar；Desktop 请用 ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" 重跑（见 README「DSH 升级检查」）')
  }
}

// 0. engines.dsh：DSH 用它决定装载/拒绝。范围必须显式覆盖当前版本，且不能用 workspace:。
const pluginManifest = readJson(path.join(PLUGIN_DIR, 'package.json'))
const dshRange = pluginManifest?.engines?.dsh
if (typeof dshRange !== 'string' || dshRange.trim() === '' || dshRange.startsWith('workspace:')) {
  fail('engines-dsh', 'package.json 缺少有效的 engines.dsh；DSH 升级后可能装载到不兼容版本')
} else {
  const rangeMatch = /^>=\s*(\S+)\s+<\s*(\S+)$/.exec(dshRange.trim())
  const accepted = rangeMatch !== null && version !== ''
    ? compareVersions(version, rangeMatch[1]) >= 0 && compareVersions(version, rangeMatch[2]) < 0
    : null
  if (accepted === false) fail('engines-dsh', `${dshRange} 不接受当前 DSH ${version}；升级 DSH 前先核对并更新范围`)
  else pass('engines-dsh', `${dshRange}（当前 ${version || 'unknown'} 在范围内）`)
}

// 1. WebServer auth：0.2.3+/0.3.x 默认 required，路由需要显式 auth。
const web = findPackageFile('dsh-host-webserver', ['src/index.ts', 'lib/index.js'])
if (web.text === '') {
  warn('webserver-auth', '找不到 dsh-host-webserver 源码/构建产物，无法核对 auth')
} else if (/auth\?\s*:\s*WebAuthenticationRule/.test(web.text) && /authPolicy\(/.test(web.text)) {
  pass('webserver-auth', '支持 auth；未声明时默认 required')
} else {
  warn('webserver-auth', '未检测到 auth 字段；可能是 0.2.2 及更早版本（本插件的 auth 会被忽略）')
}

// 2. tools 兼容：restrict 必须有 scoped context，guard 仍是执行期白名单。
const tools = findPackageFile('dsh-tools', ['src/index.ts', 'lib/index.js'])
if (tools.text === '') {
  warn('tools-api', '找不到 dsh-tools，无法核对 restrict/guard')
} else {
  if (/restrict\(filter\s*:\s*ToolRestriction\)/.test(tools.text)) pass('tools-restrict', 'restrict(filter) 存在')
  else fail('tools-restrict', 'restrict(filter) 签名变化')
  if (/guard\(guard\s*:\s*ToolGuard\)/.test(tools.text)) pass('tools-guard', 'guard(guard) 存在')
  else fail('tools-guard', 'guard(guard) 签名变化')
  if (/requires a scoped context/.test(tools.text)) pass('tools-scope', 'restrict 仍要求 scoped context')
  else warn('tools-scope', '没看到 scoped context 限制，需人工确认')
}

// 3. agent preset 挂载：mountPreset 需要 scope；插件守卫是 preset 子行。
const preset = findPackageFile('dsh-agent-preset-registry', ['src/mount.ts', 'lib/index.js'])
if (preset.text === '') {
  warn('preset-mount', '找不到 dsh-agent-preset-registry')
} else if (/mountPreset/.test(preset.text) && /scopeOf\(ctx\)\s*===\s*undefined/.test(preset.text)) {
  pass('preset-mount', 'mountPreset 要求 scope；preset 子行 ctx 是 scoped')
} else {
  warn('preset-mount', 'mountPreset/scope 检查未命中，需人工确认 preset 挂载方式')
}

// 4. 提示词变量：插件 preset 只能使用 {{model}} / {{provider}}。
const presetDir = path.join(PLUGIN_DIR, 'presets')
const presetFiles = fs.existsSync(presetDir)
  ? fs.readdirSync(presetDir).filter((name) => name.endsWith('.patch.yml'))
  : []
const allowedVariables = new Set(['model', 'provider'])
const badVariables = []
for (const name of presetFiles) {
  const text = readText(path.join(presetDir, name))
  for (const match of text.matchAll(/\{\{([^{}]+)\}\}/g)) {
    const variable = match[1].trim()
    if (!allowedVariables.has(variable)) badVariables.push(`${name}: {{${variable}}}`)
  }
}
if (badVariables.length === 0) pass('prompt-variables', `preset 只使用 ${[...allowedVariables].map((v) => `{{${v}}}`).join(' / ')}`)
else fail('prompt-variables', `发现不受支持的变量：${badVariables.join(', ')}`)

// 5. 工具名：0.2.2-rc.3+ 的 cordis_inspect、worktree、schedule。
const restrict = readText(path.join(PLUGIN_DIR, 'qq-tool-restrict.mjs'))
for (const [id, name] of [
  ['tool-cordis-inspect', 'cordis_inspect'],
  ['tool-enter-worktree', 'enter_worktree'],
  ['tool-exit-worktree', 'exit_worktree'],
  ['tool-schedule-view', 'schedule_view'],
  ['tool-codebuddy-ask', 'codebuddy_ask'],
  ['tool-apply-patch', 'apply_patch'],
  ['tool-unlag-refresh', 'unlag_refresh'],
  ['tool-user-terminal-list', 'user_terminal_list'],
  ['tool-user-terminal-read', 'user_terminal_read'],
]) {
  if (restrict.includes(`'${name}'`)) pass(id, `qq-tool-restrict 已覆盖 ${name}`)
  else fail(id, `qq-tool-restrict 缺少 ${name}`)
}

// 6. working-directory：0.2.2-rc.3+ 已删除 tool-working-directory。
const workingTool = findPackageFile('dsh-tool-working-directory', ['package.json'])
if (workingTool.text === '') pass('working-directory-tool', 'tool-working-directory 不存在（0.2.2-rc.3+ 已移除）')
else warn('working-directory-tool', 'tool-working-directory 仍存在；插件保留 deny 兼容 0.2.2-rc.5')

// 7. 路由 auth 规则自检（纯函数，不启动 DSH）。
try {
  const compat = await import(pathToFileURL(path.join(PLUGIN_DIR, 'dsh-compat.mjs')).href)
  if (compat.routeAuthFor('/qq-panel/api/health') === undefined) {
    pass('route-auth', 'dsh-compat.routeAuthFor 可用')
  } else {
    fail('route-auth', 'routeAuthFor 行为异常')
  }
} catch (error) {
  fail('route-auth', `dsh-compat.mjs 加载失败：${error?.message ?? error}`)
}

const failures = results.filter((item) => item.level === 'fail')
const warnings = results.filter((item) => item.level === 'warn')

if (jsonMode) {
  process.stdout.write(`${JSON.stringify({ installDir, version, results, failures: failures.length, warnings: warnings.length }, null, 2)}\n`)
} else {
  console.log(`DSH compat check  ·  version=${version || 'unknown'}`)
  console.log(`install=${installDir || '(missing)'}`)
  for (const item of results) {
    const mark = item.level === 'pass' ? 'PASS' : item.level === 'warn' ? 'WARN' : 'FAIL'
    console.log(`[${mark}] ${item.id}: ${item.detail}`)
  }
  console.log(`\n${failures.length} failed, ${warnings.length} warned, ${results.length} checked`)
}
process.exitCode = failures.length === 0 ? 0 : 1
