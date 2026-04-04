import type {
  TrackName,
  MarketTrack,
  EconomicsTrack,
  RulesTrack,
  CompetitionTrack,
  DistributionTrack,
  CommunityTrack,
  CustomersTrack,
  Signal,
  PlatformSignal,
  CustomerChannel,
  CitationSource,
} from '@/lib/types'

type ExecutorRaw = {
  summary?: string
  signals?: unknown
  sources?: unknown
  trackData?: unknown
}

function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {}
}

function coerceSignals(raw: unknown): Signal[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((s) => {
      if (!s || typeof s !== 'object') return null
      const o = s as Record<string, unknown>
      const label = typeof o.label === 'string' ? o.label : ''
      const value = typeof o.value === 'number' && Number.isFinite(o.value) ? Math.max(0, Math.min(100, o.value)) : 0
      const c = o.color === 'green' || o.color === 'amber' || o.color === 'red' || o.color === 'blue' ? o.color : 'blue'
      if (!label) return null
      return { label, value, color: c }
    })
    .filter((x): x is Signal => x !== null)
    .slice(0, 8)
}

function coerceSources(raw: unknown): CitationSource[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined
  const out: CitationSource[] = []
  for (const item of raw.slice(0, 24)) {
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    const title = typeof o.title === 'string' ? o.title.trim() : ''
    const url = typeof o.url === 'string' ? o.url.trim() : ''
    if (!title || !url) continue
    const snippet = typeof o.snippet === 'string' ? o.snippet : undefined
    out.push({ title, url, snippet })
  }
  return out.length > 0 ? out : undefined
}

function defaultSignals(): Signal[] {
  return [
    { label: 'Evidence quality', value: 45, color: 'amber' },
    { label: 'Data completeness', value: 40, color: 'amber' },
    { label: 'Source independence', value: 35, color: 'amber' },
    { label: 'Recency', value: 50, color: 'blue' },
  ]
}

function coercePlatforms(td: Record<string, unknown>, summary: string): PlatformSignal[] {
  let arr: unknown = td.platforms
  if (!Array.isArray(arr)) arr = td.platform
  if (!Array.isArray(arr)) arr = td.communities
  if (!Array.isArray(arr)) return [{ platform: 'Parse fallback', strength: 0, note: summary.slice(0, 280) || 'Model omitted trackData.platforms; use a structured JSON response.' }]

  const out: PlatformSignal[] = []
  for (const item of arr) {
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    const platform =
      typeof o.platform === 'string'
        ? o.platform
        : typeof o.name === 'string'
          ? o.name
          : typeof o.label === 'string'
            ? o.label
            : ''
    if (!platform) continue
    const strength =
      typeof o.strength === 'number' && Number.isFinite(o.strength) ? Math.max(0, Math.min(100, o.strength)) : 50
    const note = typeof o.note === 'string' ? o.note : typeof o.description === 'string' ? o.description : '—'
    out.push({ platform, strength, note })
  }
  return out.length > 0
    ? out.slice(0, 10)
    : [{ platform: 'Parse fallback', strength: 0, note: summary.slice(0, 280) || 'Empty platforms array.' }]
}

function coerceCustomerChannels(td: Record<string, unknown>, summary: string): CustomerChannel[] {
  let arr: unknown = td.channels
  if (!Array.isArray(arr)) arr = td.tactics
  if (!Array.isArray(arr))
    return [{ name: 'Parse fallback', score: 0, tactic: summary.slice(0, 280) || 'Model omitted trackData.channels.' }]

  const out: CustomerChannel[] = []
  for (const item of arr) {
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    const name = typeof o.name === 'string' ? o.name : typeof o.channel === 'string' ? o.channel : ''
    if (!name) continue
    const score = typeof o.score === 'number' && Number.isFinite(o.score) ? Math.max(0, Math.min(100, o.score)) : 50
    const tactic = typeof o.tactic === 'string' ? o.tactic : '—'
    out.push({ name, score, tactic })
  }
  return out.length > 0
    ? out.slice(0, 10)
    : [{ name: 'Parse fallback', score: 0, tactic: summary.slice(0, 280) || 'Empty channels array.' }]
}

/** Maps parsed executor JSON to a track payload; never throws — fills fallbacks if the model omits fields. */
export function mapExecutorJsonToTrack(track: TrackName, parsed: unknown): MarketTrack | EconomicsTrack | RulesTrack | CompetitionTrack | DistributionTrack | CommunityTrack | CustomersTrack {
  const raw = parsed as ExecutorRaw
  const summary = typeof raw.summary === 'string' && raw.summary.trim() ? raw.summary.trim() : 'No summary returned.'
  let signals = coerceSignals(raw.signals)
  if (signals.length < 4) {
    const merged = [...signals, ...defaultSignals()]
    signals = merged.slice(0, 4)
  } else {
    signals = signals.slice(0, 4)
  }

  const td = asRecord(raw.trackData)
  const sources = coerceSources(raw.sources)

  switch (track) {
    case 'market':
      return {
        summary,
        signals,
        chartData: Array.isArray(td.chartData) ? (td.chartData as MarketTrack['chartData']) : [],
        ...(sources ? { sources } : {}),
      } as MarketTrack
    case 'economics':
      return {
        summary,
        signals,
        chartData: Array.isArray(td.chartData) ? (td.chartData as EconomicsTrack['chartData']) : [],
        ...(sources ? { sources } : {}),
      } as EconomicsTrack
    case 'rules':
      return {
        summary,
        signals,
        overallScore: typeof td.overallScore === 'number' ? td.overallScore : 50,
        regulations: Array.isArray(td.regulations) ? (td.regulations as RulesTrack['regulations']) : [],
        ...(sources ? { sources } : {}),
      } as RulesTrack
    case 'competition':
      return {
        summary,
        signals,
        competitors: Array.isArray(td.competitors) ? (td.competitors as CompetitionTrack['competitors']) : [],
        yourRadar: Array.isArray(td.yourRadar) ? (td.yourRadar as number[]) : [50, 50, 50, 50, 50],
        ...(sources ? { sources } : {}),
      } as CompetitionTrack
    case 'distribution':
      return {
        summary,
        signals,
        overallScore: typeof td.overallScore === 'number' ? td.overallScore : 50,
        channels: Array.isArray(td.channels) ? (td.channels as DistributionTrack['channels']) : [],
        ...(sources ? { sources } : {}),
      } as DistributionTrack
    case 'community':
      return {
        summary,
        signals,
        platforms: coercePlatforms(td, summary),
        ...(sources ? { sources } : {}),
      }
    case 'customers':
      return {
        summary,
        signals,
        channels: coerceCustomerChannels(td, summary),
        ...(sources ? { sources } : {}),
      }
  }
}
