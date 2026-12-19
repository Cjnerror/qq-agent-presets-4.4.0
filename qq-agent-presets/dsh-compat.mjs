// DSH 兼容层：把版本判断、WebServer auth 规则、迁移期工具名集中在这里。
//
// 为什么单独一层：
//   1) index.js 只关心「怎么注册路由」，不再把 DSH 版本差异散落在业务代码里；
//   2) 下次 DSH 升级时先跑 `node scripts/check-dsh-compat.mjs`，再只改本文件/检查表；
//   3) 所有函数都不依赖 DSH 运行时，测试可以直接 import 断言。
import fs from 'node:fs'
import path from 'node:path'

/**
 * 解析版本号为 { major, minor, patch, prerelease }。
 * @param {unknown} text 版本字符串，可带 v 前缀
 * @returns {{major:number,minor:number,patch:number,prerelease:string}|null}
 */
export function parseVersion(text) {
  const match = String(text ?? '').trim().match(/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/)
  if (match === null) return null
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ?? '',
  }
}

/**
 * SemVer 预发布优先级比较：release > prerelease；数字段按数字比，其他按字典序。
 * @param {string} a
 * @param {string} b
 * @returns {number} -1 / 0 / 1
 */
function comparePrerelease(a, b) {
  if (a === b) return 0
  if (a === '') return 1
  if (b === '') return -1
  const left = a.split('.')
  const right = b.split('.')
  const length = Math.max(left.length, right.length)
  for (let index = 0; index < length; index += 1) {
    if (left[index] === undefined) return -1
    if (right[index] === undefined) return 1
    const leftNumber = Number(left[index])
    const rightNumber = Number(right[index])
    const bothNumeric = Number.isInteger(leftNumber) && Number.isInteger(rightNumber)
    if (bothNumeric) {
      if (leftNumber !== rightNumber) return leftNumber < rightNumber ? -1 : 1
      continue
    }
    if (left[index] !== right[index]) return left[index] < right[index] ? -1 : 1
  }
  return 0
}

/**
 * 比较两个 DSH 版本（支持预发布）。
 * @param {string} left
 * @param {string} right
 * @returns {number} -1 / 0 / 1；不可解析时返回 0
 */
export function compareVersions(left, right) {
  const a = parseVersion(left)
  const b = parseVersion(right)
  if (a === null || b === null) return 0
  if (a.major !== b.major) return a.major < b.major ? -1 : 1
  if (a.minor !== b.minor) return a.minor < b.minor ? -1 : 1
  if (a.patch !== b.patch) return a.patch < b.patch ? -1 : 1
  return comparePrerelease(a.prerelease, b.prerelease)
}

/**
 * 当前 DSH 是否至少为指定版本。
 * @param {string} version
 * @param {string} minimum
 * @returns {boolean}
 */
export function isAtLeast(version, minimum) {
  return compareVersions(version, minimum) >= 0
}

/**
 * 读取当前 DSH 版本：优先读安装目录清单，其次读 DSH_CLIENT_VERSION。
 * 在 Desktop 的 app.asar 里普通 Node/Electron 的 fs 都能读 asar。
 * @returns {string} 版本；读不到时为空字符串
 */
export function readDshVersion() {
  const installDir = String(process.env.DSH_INSTALL_DIR ?? '').trim()
  if (installDir !== '') {
    try {
      const manifest = JSON.parse(fs.readFileSync(path.join(installDir, 'package.json'), 'utf8'))
      if (typeof manifest?.version === 'string' && manifest.version !== '') return manifest.version
    } catch {
      /* 安装目录不可读时退回环境变量 */
    }
  }
  return String(process.env.DSH_CLIENT_VERSION ?? '').trim()
}

/**
 * 当前版本的兼容性摘要，只用于诊断日志，不参与业务分支。
 * @param {string} [version]
 * @returns {{version:string,authRoutes:'new'|'legacy'|'unknown',node:string}}
 */
export function describeDshCompat(version = readDshVersion()) {
  const authRoutes = version === ''
    ? 'unknown'
    : isAtLeast(version, '0.2.3-alpha.1') ? 'new' : 'legacy'
  return {
    version,
    authRoutes,
    node: String(process.versions?.node ?? ''),
  }
}

/**
 * 生成 WebServer 路由的 auth 规则。
 *
 * DSH 0.2.3+/0.3.x 的 `webServer.register()` 默认 `auth: 'required'`；0.2.2-rc.5
 * 还没有 auth 字段，额外传入会被忽略。当前面板的所有路由都只服务同源 Web UI，
 * 因此统一沿用宿主的默认策略；需要跨进程调用时再在这里加显式例外。
 *
 * @returns {undefined}
 */
export function routeAuthFor() {
  return undefined
}
