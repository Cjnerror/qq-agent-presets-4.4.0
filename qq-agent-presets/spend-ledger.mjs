// 每日 token/花费账本：只保存聚合结果，不保存对话正文。
// 数据来源是 bridge 的 /api/tokens/series（分桶）和 /api/tokens/summary（累计）。
import fs from 'node:fs'
import path from 'node:path'

const KEEP_DAYS = 400

function dateKey(value) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function num(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function emptyDay(date) {
  return {
    date,
    cost: 0,
    tokens: 0,
    turns: 0,
    steps: 0,
    inputTokens: 0,
    cacheHit: 0,
    cacheMiss: 0,
    cacheWrite: 0,
    outputTokens: 0,
    updatedAt: null,
  }
}

function normalizeDay(raw, date) {
  const day = emptyDay(date)
  if (!raw || typeof raw !== 'object') return day
  for (const key of ['cost', 'tokens', 'turns', 'steps', 'inputTokens', 'cacheHit', 'cacheMiss', 'cacheWrite', 'outputTokens']) {
    day[key] = num(raw[key])
  }
  day.updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : null
  return day
}

function trimDays(days) {
  const keys = Object.keys(days).sort()
  while (keys.length > KEEP_DAYS) delete days[keys.shift()]
  return days
}

function maxDay(a, b) {
  const next = emptyDay(b.date)
  for (const key of ['cost', 'tokens', 'turns', 'steps', 'inputTokens', 'cacheHit', 'cacheMiss', 'cacheWrite', 'outputTokens']) {
    next[key] = Math.max(num(a?.[key]), num(b?.[key]))
  }
  next.updatedAt = b.updatedAt || a?.updatedAt || null
  return next
}

function emptyState() {
  return {
    version: 1,
    updatedAt: null,
    days: {},
    lifetime: { cost: 0, tokens: 0, turns: 0, cacheHitRate: 0, updatedAt: null },
  }
}

function normalizeState(raw) {
  const next = emptyState()
  if (!raw || typeof raw !== 'object') return next
  next.updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : null
  if (raw.lifetime && typeof raw.lifetime === 'object') {
    next.lifetime = {
      cost: num(raw.lifetime.cost),
      tokens: num(raw.lifetime.tokens),
      turns: num(raw.lifetime.turns),
      cacheHitRate: num(raw.lifetime.cacheHitRate),
      updatedAt: typeof raw.lifetime.updatedAt === 'string' ? raw.lifetime.updatedAt : null,
    }
  }
  if (raw.days && typeof raw.days === 'object') {
    for (const [key, value] of Object.entries(raw.days)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key)) next.days[key] = normalizeDay(value, key)
    }
  }
  trimDays(next.days)
  return next
}

export function createSpendLedger({ bridgeHome, log = () => {} } = {}) {
  const stateDir = path.join(bridgeHome, 'state')
  const file = path.join(stateDir, 'spend-ledger.json')
  let state = readState()
  // 面板 overview 每次刷新都会调 record()，但账本数字多数时候没变；原来每次都
  // fsync + 备份复制，等于每 10 秒写一次盘。这里加一道 30 秒的最短写盘间隔，
  // 把「每刷一次面板就落一次盘」压成「最多每半分钟一次」。
  let lastSavedAt = 0
  const SAVE_MIN_INTERVAL_MS = 30000

  function readState() {
    for (const candidate of [file, `${file}.bak`]) {
      try {
        return normalizeState(JSON.parse(fs.readFileSync(candidate, 'utf8')))
      } catch {
        /* 主文件坏了就试上一版 .bak */
      }
    }
    return emptyState()
  }

  function save() {
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
    try {
      fs.mkdirSync(stateDir, { recursive: true })
      const fd = fs.openSync(tmp, 'w', 0o600)
      try {
        fs.writeFileSync(fd, JSON.stringify(state, null, 2), 'utf8')
        fs.fsyncSync(fd)
      } finally {
        fs.closeSync(fd)
      }
      try {
        // 主文件损坏时不要拿坏内容覆盖上一份好备份。
        if (fs.existsSync(file)) {
          JSON.parse(fs.readFileSync(file, 'utf8'))
          fs.copyFileSync(file, `${file}.bak`)
        }
      } catch {
        /* 备份失败不阻塞主写入 */
      }
      fs.renameSync(tmp, file)
    } catch (error) {
      try { fs.rmSync(tmp, { force: true }) } catch { /* ignore */ }
      log(`spend ledger save failed: ${String(error?.message || error)}`)
    }
  }

  function addBucket(day, bucket) {
    day.cost += num(bucket?.cost)
    day.tokens += num(bucket?.tokens)
    day.turns += num(bucket?.turns)
    day.steps += num(bucket?.steps)
    day.inputTokens += num(bucket?.cacheHit) + num(bucket?.cacheMiss)
    day.cacheHit += num(bucket?.cacheHit)
    day.cacheMiss += num(bucket?.cacheMiss)
    day.cacheWrite += num(bucket?.cacheWrite)
    day.outputTokens += num(bucket?.output)
  }

  function record({ series, summary, fallbackToday } = {}) {
    const buckets = Array.isArray(series?.buckets) ? series.buckets : []
    const grouped = new Map()
    for (const bucket of buckets) {
      const key = dateKey(bucket?.t)
      if (!key) continue
      if (!grouped.has(key)) grouped.set(key, emptyDay(key))
      addBucket(grouped.get(key), bucket)
    }

    // 如果 series 恰好跨过本地零点，只覆盖它实际包含的日期；
    // 其余日期保留之前记录的聚合，避免把没有数据的天清空。
    for (const [key, day] of grouped) {
      day.updatedAt = new Date().toISOString()
      const previous = state.days[key] || emptyDay(key)
      // 24h 分桶跨过本地零点时，昨天的桶只是部分窗口；账本取历史最大值，
      // 避免刚过零点时把昨天已经记好的完整数字覆盖成残缺数字。
      state.days[key] = maxDay(previous, day)
    }

    const todayKey = dateKey(new Date())
    const fallback = fallbackToday || null
    if (fallback && todayKey) {
      const current = state.days[todayKey] || emptyDay(todayKey)
      if (num(fallback.cost) > 0 || current.cost === 0) current.cost = Math.max(current.cost, num(fallback.cost))
      if (num(fallback.tokens) > 0 || current.tokens === 0) current.tokens = Math.max(current.tokens, num(fallback.tokens))
      if (num(fallback.turns) > 0 || current.turns === 0) current.turns = Math.max(current.turns, num(fallback.turns))
      current.updatedAt = new Date().toISOString()
      state.days[todayKey] = current
    }

    const totals = summary?.totals || null
    if (totals) {
      state.lifetime = {
        cost: num(totals.cost),
        tokens: num(totals.totalTokens),
        turns: num(totals.turns),
        cacheHitRate: num(totals.cacheHitRate),
        updatedAt: new Date().toISOString(),
      }
    }
    state.updatedAt = new Date().toISOString()
    trimDays(state.days)
    if (Date.now() - lastSavedAt >= SAVE_MIN_INTERVAL_MS) {
      lastSavedAt = Date.now()
      save()
    }
    return snapshot()
  }

  function dayView(day) {
    const input = day.inputTokens || (day.cacheHit + day.cacheMiss)
    return {
      date: day.date,
      cost: Math.round(day.cost * 10000) / 10000,
      tokens: Math.round(day.tokens),
      turns: Math.round(day.turns),
      steps: Math.round(day.steps),
      cacheHitRate: input > 0 ? Math.round((day.cacheHit / input) * 1000) / 1000 : 0,
      inputTokens: Math.round(input),
      outputTokens: Math.round(day.outputTokens),
      updatedAt: day.updatedAt,
    }
  }

  function snapshot(days = 30) {
    const limit = Math.max(1, Math.min(90, Number(days) || 30))
    const list = Object.values(state.days)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, limit)
      .map(dayView)
    const total30 = list.reduce((sum, day) => sum + day.cost, 0)
    const tokens30 = list.reduce((sum, day) => sum + day.tokens, 0)
    const activeDays = list.filter((day) => day.cost > 0 || day.tokens > 0).length
    return {
      ok: true,
      today: list.find((day) => day.date === dateKey(new Date())) || dayView(emptyDay(dateKey(new Date()))),
      days: list,
      last30Cost: Math.round(total30 * 10000) / 10000,
      last30Tokens: Math.round(tokens30),
      activeDays,
      lifetime: state.lifetime,
      updatedAt: state.updatedAt,
      note: '只记录 DeepSeek Harness 的 token 用量与费用，不记录对话内容。',
    }
  }

  return { record, snapshot, file }
}

export const __test = { dateKey, emptyDay, normalizeDay }
