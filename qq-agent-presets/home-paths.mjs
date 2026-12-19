// home-paths.mjs —— 小窝子目录位置。
//
// bridge 仍只认 <home>/album、<home>/ledger、<home>/files。这里用 Windows 目录 junction
// 把某个子目录接到用户指定的真实位置：bridge、MCP、白饭账本、相册都不需要改协议，
// 桌面宠只需要知道“现在每个抽屉实际在哪”。
//
// 安全边界：
//   · 只允许 album / ledger / files 三个槽位，绝不碰 home 根之外的系统目录；
//   · 目标必须是绝对路径、可写、不能是当前目录的父子链；
//   · 先复制并逐文件校验，再把旧目录改名/摘链，失败时回滚；
//   · 旧目标在自定义位置时保留原目录，不静默删用户文件。
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

export const HOME_SLOTS = ['album', 'ledger', 'files']
export const HOME_SLOT_LABEL = {
  album: '相册',
  ledger: '账本',
  files: '抽屉资料',
}

function inside(root, target) {
  const r = path.resolve(root)
  const t = path.resolve(target)
  return t === r || t.startsWith(r + path.sep)
}

function walk(root, max = 20000) {
  const out = []
  if (!fs.existsSync(root)) return out
  const stack = ['']
  while (stack.length > 0 && out.length < max) {
    const rel = stack.pop()
    const dir = path.join(root, rel)
    let entries
    try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { continue }
    for (const entry of entries) {
      const childRel = rel ? path.join(rel, entry.name) : entry.name
      const abs = path.join(root, childRel)
      if (entry.isDirectory()) {
        stack.push(childRel)
      } else if (entry.isFile()) {
        try {
          const stat = fs.statSync(abs)
          out.push({ rel: childRel, abs, bytes: stat.size, mtime: stat.mtimeMs })
        } catch { /* 读不到的跳过 */ }
      }
    }
  }
  return out
}

function sha1(file) {
  const hash = crypto.createHash('sha1')
  hash.update(fs.readFileSync(file))
  return hash.digest('hex')
}

function sameFile(a, b, bytes) {
  try {
    const stat = fs.statSync(b)
    return stat.isFile() && stat.size === bytes && sha1(a) === sha1(b)
  } catch {
    return false
  }
}

function safeTarget(input, homeRoot, currentReal) {
  const raw = String(input ?? '').trim()
  if (!raw) return { ok: false, message: '目标路径不能为空' }
  if (!path.isAbsolute(raw)) return { ok: false, message: '目标路径必须是绝对路径' }
  const target = path.resolve(raw)
  const parsed = path.parse(target)
  if (parsed.root === target) return { ok: false, message: '不能把抽屉放到磁盘根目录' }
  if (target.length < parsed.root.length + 2) return { ok: false, message: '路径太短，请换一个具体文件夹' }
  if (inside(homeRoot, target) || inside(target, homeRoot)) {
    return { ok: false, message: '抽屉目标不能在小窝根目录内部，也不能把整个小窝装进去' }
  }
  if (currentReal && (inside(currentReal, target) || inside(target, currentReal))) {
    return { ok: false, message: '目标不能和当前抽屉目录互相嵌套' }
  }
  try {
    fs.mkdirSync(target, { recursive: true })
    const stat = fs.lstatSync(target)
    if (stat.isSymbolicLink()) return { ok: false, message: '目标不能是符号链接' }
    if (!stat.isDirectory()) return { ok: false, message: '目标不是目录' }
    const probe = path.join(target, `.qq-slot-probe-${process.pid}-${Date.now()}`)
    fs.writeFileSync(probe, 'ok', { flag: 'wx' })
    fs.unlinkSync(probe)
  } catch (error) {
    return { ok: false, message: `目标目录不可写：${error?.message ?? error}` }
  }
  return { ok: true, target }
}

function copyAndVerify(source, target) {
  const files = walk(source)
  const conflicts = []
  for (const item of files) {
    const dest = path.join(target, item.rel)
    if (fs.existsSync(dest) && !sameFile(item.abs, dest, item.bytes)) {
      conflicts.push(item.rel)
      if (conflicts.length >= 8) break
    }
  }
  if (conflicts.length > 0) {
    return { ok: false, message: `目标目录已有同名不同内容的文件：${conflicts.join('、')}` }
  }
  let bytes = 0
  for (const item of files) {
    const dest = path.join(target, item.rel)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    if (!fs.existsSync(dest)) fs.copyFileSync(item.abs, dest)
    bytes += item.bytes
  }
  for (const item of files) {
    const dest = path.join(target, item.rel)
    if (!fs.existsSync(dest) || fs.statSync(dest).size !== item.bytes) {
      return { ok: false, message: `复制校验失败：${item.rel}` }
    }
  }
  return { ok: true, files: files.length, bytes }
}

function makeLink(target, link) {
  const type = process.platform === 'win32' ? 'junction' : 'dir'
  fs.symlinkSync(target, link, type)
}

export function inspectHomePaths(home) {
  if (!home?.dir) return { ok: false, message: '小窝还没有路径' }
  const root = path.resolve(String(home.dir))
  const slots = {}
  for (const slot of HOME_SLOTS) {
    const link = path.join(root, slot)
    let exists = false
    let isLink = false
    let real = link
    try {
      const stat = fs.lstatSync(link)
      exists = true
      isLink = stat.isSymbolicLink()
      if (isLink) real = fs.realpathSync(link)
    } catch { /* 还没建出来 */ }
    slots[slot] = {
      slot,
      label: HOME_SLOT_LABEL[slot],
      link,
      dir: real,
      exists,
      custom: isLink && path.resolve(real) !== path.resolve(link),
    }
  }
  return { ok: true, root, slots }
}

export function relocateHomeSlot({ home, slot, target, log = () => {} }) {
  const key = String(slot ?? '').trim()
  if (!HOME_SLOTS.includes(key)) {
    return { ok: false, message: `只支持相册/账本/抽屉资料三个位置：${HOME_SLOTS.join(', ')}` }
  }
  if (!home?.dir) return { ok: false, message: '还没有小窝路径，先打开小窝面板读一次' }
  const root = path.resolve(String(home.dir))
  const current = inspectHomePaths(home)
  if (!current.ok) return current
  const before = current.slots[key]
  if (!before.exists) return { ok: false, message: `${before.label}目录还不存在，先打开一次小窝` }
  const check = safeTarget(target, root, before.dir)
  if (!check.ok) return check
  const to = check.target
  if (path.resolve(to) === path.resolve(before.dir)) {
    return { ok: true, unchanged: true, slot: key, from: before.dir, to, paths: current }
  }

  const copied = copyAndVerify(before.dir, to)
  if (!copied.ok) return copied

  let backup = ''
  let linkRemoved = false
  try {
    const stat = fs.lstatSync(before.link)
    if (stat.isSymbolicLink()) {
      fs.unlinkSync(before.link)
      linkRemoved = true
    } else {
      backup = `${before.link}.qq-relocate-${Date.now()}`
      fs.renameSync(before.link, backup)
      linkRemoved = true
    }
    makeLink(to, before.link)
    const landed = fs.realpathSync(before.link)
    if (path.resolve(landed) !== path.resolve(fs.realpathSync(to))) {
      throw new Error(`目录链接指向不对：${landed}`)
    }
    if (backup) log(`旧${before.label}目录已备份：${backup}`)
    const after = inspectHomePaths(home)
    return {
      ok: true,
      slot: key,
      label: before.label,
      from: before.dir,
      link: before.link,
      to: after.slots[key]?.dir || to,
      backup: backup || null,
      files: copied.files,
      bytes: copied.bytes,
      paths: after,
    }
  } catch (error) {
    // 尽量把原来的抽屉放回去；自定义目标的老目录本身仍在磁盘上，最坏情况只是临时少了链。
    try {
      if (fs.existsSync(before.link)) {
        try { fs.unlinkSync(before.link) } catch { /* ignore */ }
      }
      if (backup && fs.existsSync(backup)) fs.renameSync(backup, before.link)
      else if (linkRemoved) makeLink(before.dir, before.link)
    } catch (rollbackError) {
      log(`小窝位置回滚失败：${rollbackError?.message ?? rollbackError}`)
    }
    return { ok: false, message: `切换${before.label}位置失败：${error?.message ?? error}` }
  }
}