import { extractJsonObject } from '@/lib/planner/parse'
import type {
  ChartSpec,
  CompetitorRow,
  OrchestratorTab,
  ResearchLensOutput,
  SignalBar,
  TabKind,
} from './types'

export function parseOrchestratorTabs(text: string): OrchestratorTab[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(extractJsonObject(text))
  } catch {
    throw new Error('Orchestrator returned invalid JSON.')
  }
  const o = parsed as { tabs?: unknown }
  if (!Array.isArray(o.tabs) || o.tabs.length === 0) {
    throw new Error('Orchestrator returned no tabs.')
  }
  const out: OrchestratorTab[] = []
  const seen = new Set<string>()
  for (const item of o.tabs.slice(0, 10)) {
    if (!item || typeof item !== 'object') continue
    const t = item as Record<string, unknown>
    const id = typeof t.id === 'string' ? t.id.trim().toLowerCase().replace(/\s+/g, '-') : ''
    const label = typeof t.label === 'string' ? t.label.trim() : ''
    const kindRaw = t.kind === 'competition' ? 'competition' : 'general'
    if (!id || !label || seen.has(id)) continue
    seen.add(id)
    out.push({ id, label, kind: kindRaw as TabKind })
  }
  if (out.length < 1) throw new Error('Need at least one research tab.')
  return out.slice(0, 8)
}

function clampTone(t: unknown): SignalBar['tone'] {
  if (t === 'green' || t === 'orange' || t === 'purple' || t === 'red' || t === 'zinc') return t
  return undefined
}

function parseSignals(v: unknown): SignalBar[] {
  if (!Array.isArray(v)) return []
  const out: SignalBar[] = []
  for (const x of v) {
    if (!x || typeof x !== 'object') continue
    const s = x as Record<string, unknown>
    const label = typeof s.label === 'string' ? s.label.trim() : ''
    const value = typeof s.value === 'number' && Number.isFinite(s.value) ? Math.max(0, Math.min(100, s.value)) : 0
    if (!label) continue
    out.push({ label, value, tone: clampTone(s.tone) })
    if (out.length >= 8) break
  }
  return out
}

function parseCompetitors(v: unknown, kind: TabKind): CompetitorRow[] {
  if (kind !== 'competition' || !Array.isArray(v)) return []
  const out: CompetitorRow[] = []
  for (const x of v) {
    if (!x || typeof x !== 'object') continue
    const c = x as Record<string, unknown>
    const name = typeof c.name === 'string' ? c.name.trim() : ''
    if (!name) continue
    const fundingStage = typeof c.fundingStage === 'string' ? c.fundingStage.trim() : 'Unknown'
    const inv = Array.isArray(c.investors)
      ? c.investors
          .filter((i): i is string => typeof i === 'string')
          .map((i) => i.trim())
          .filter(Boolean)
      : []
    const notes = typeof c.notes === 'string' ? c.notes.trim() : undefined
    out.push({ name, fundingStage, investors: inv.slice(0, 12), notes })
    if (out.length >= 12) break
  }
  return out
}

function parseChart(v: unknown): ChartSpec | null {
  if (v === null || v === undefined) return null
  if (typeof v !== 'object') return null
  const c = v as Record<string, unknown>
  const type = typeof c.type === 'string' ? c.type : ''
  if (type === 'none') return { type: 'none' }

  if (type === 'line') {
    const seriesRaw = Array.isArray(c.series) ? c.series : []
    const series = seriesRaw
      .map((s) => {
        if (!s || typeof s !== 'object') return null
        const o = s as Record<string, unknown>
        const name = typeof o.name === 'string' ? o.name : 'Series'
        const pts = Array.isArray(o.points)
          ? o.points
              .map((p) => {
                if (!p || typeof p !== 'object') return null
                const q = p as Record<string, unknown>
                const x = typeof q.x === 'string' ? q.x : String(q.x ?? '')
                const y = typeof q.y === 'number' && Number.isFinite(q.y) ? q.y : 0
                return { x, y }
              })
              .filter((x): x is { x: string; y: number } => x !== null)
          : []
        return { name, color: typeof o.color === 'string' ? o.color : undefined, points: pts }
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.points.length > 0)
    if (series.length === 0) return { type: 'raw', title: typeof c.title === 'string' ? c.title : 'Line chart', payload: { ...c } }
    return {
      type: 'line',
      title: typeof c.title === 'string' ? c.title : undefined,
      xLabel: typeof c.xLabel === 'string' ? c.xLabel : undefined,
      yLabel: typeof c.yLabel === 'string' ? c.yLabel : undefined,
      series,
    }
  }

  if (type === 'bar') {
    const categories = Array.isArray(c.categories)
      ? c.categories.filter((x): x is string => typeof x === 'string').map((x) => x.trim())
      : []
    const seriesRaw = Array.isArray(c.series) ? c.series : []
    const series = seriesRaw
      .map((s) => {
        if (!s || typeof s !== 'object') return null
        const o = s as Record<string, unknown>
        const name = typeof o.name === 'string' ? o.name : 'Series'
        const values = Array.isArray(o.values)
          ? o.values.map((v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0))
          : []
        return { name, color: typeof o.color === 'string' ? o.color : undefined, values }
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.values.length === categories.length && categories.length > 0)
    if (series.length === 0)
      return { type: 'raw', title: typeof c.title === 'string' ? c.title : 'Bar chart', payload: { ...c } }
    return { type: 'bar', title: typeof c.title === 'string' ? c.title : undefined, categories, series }
  }

  if (type === 'radar') {
    const axes = Array.isArray(c.axes)
      ? c.axes.filter((x): x is string => typeof x === 'string').map((x) => x.trim())
      : []
    const seriesRaw = Array.isArray(c.series) ? c.series : []
    const series = seriesRaw
      .map((s) => {
        if (!s || typeof s !== 'object') return null
        const o = s as Record<string, unknown>
        const name = typeof o.name === 'string' ? o.name : 'Series'
        const values = Array.isArray(o.values)
          ? o.values.map((v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0))
          : []
        return { name, color: typeof o.color === 'string' ? o.color : undefined, values }
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.values.length === axes.length && axes.length >= 3)
    if (series.length === 0)
      return { type: 'raw', title: typeof c.title === 'string' ? c.title : 'Radar chart', payload: { ...c } }
    return { type: 'radar', title: typeof c.title === 'string' ? c.title : undefined, axes, series }
  }

  if (type === 'scatter') {
    const seriesRaw = Array.isArray(c.series) ? c.series : []
    const series = seriesRaw
      .map((s) => {
        if (!s || typeof s !== 'object') return null
        const o = s as Record<string, unknown>
        const name = typeof o.name === 'string' ? o.name : 'Series'
        const points: { x: number; y: number; label?: string }[] = []
        if (Array.isArray(o.points)) {
          for (const p of o.points) {
            if (!p || typeof p !== 'object') continue
            const q = p as Record<string, unknown>
            const x = typeof q.x === 'number' && Number.isFinite(q.x) ? q.x : 0
            const y = typeof q.y === 'number' && Number.isFinite(q.y) ? q.y : 0
            const pt: { x: number; y: number; label?: string } = { x, y }
            if (typeof q.label === 'string' && q.label.trim()) pt.label = q.label.trim()
            points.push(pt)
          }
        }
        return { name, color: typeof o.color === 'string' ? o.color : undefined, points }
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.points.length > 0)
    if (series.length === 0) return { type: 'raw', title: typeof c.title === 'string' ? c.title : 'Scatter', payload: { ...c } }
    return { type: 'scatter', title: typeof c.title === 'string' ? c.title : undefined, series }
  }

  if (type === 'pie') {
    const slicesRaw = Array.isArray(c.slices) ? c.slices : []
    const slices = slicesRaw
      .map((sl) => {
        if (!sl || typeof sl !== 'object') return null
        const p = sl as Record<string, unknown>
        const name = typeof p.name === 'string' ? p.name : ''
        const value = typeof p.value === 'number' && Number.isFinite(p.value) ? p.value : 0
        if (!name) return null
        return { name, value, color: typeof p.color === 'string' ? p.color : undefined }
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
    if (slices.length === 0) return { type: 'raw', title: typeof c.title === 'string' ? c.title : 'Pie', payload: { ...c } }
    return { type: 'pie', title: typeof c.title === 'string' ? c.title : undefined, slices }
  }

  if (type === 'table') {
    const columns = Array.isArray(c.columns)
      ? c.columns.filter((x): x is string => typeof x === 'string').map((x) => x.trim())
      : []
    const rowsRaw = Array.isArray(c.rows) ? c.rows : []
    const rows = rowsRaw
      .map((row) => {
        if (!Array.isArray(row)) return null
        return row.map((cell) => {
          if (cell === null || cell === undefined) return null
          if (typeof cell === 'string' || typeof cell === 'number' || typeof cell === 'boolean') return cell
          return String(cell)
        }) as (string | number | boolean | null)[]
      })
      .filter((x): x is (string | number | boolean | null)[] => x !== null && x.length === columns.length)
    if (columns.length === 0 || rows.length === 0)
      return { type: 'raw', title: typeof c.title === 'string' ? c.title : 'Table', payload: { ...c } }
    return { type: 'table', title: typeof c.title === 'string' ? c.title : undefined, columns, rows }
  }

  if (type === 'raw' && c.payload && typeof c.payload === 'object') {
    return {
      type: 'raw',
      title: typeof c.title === 'string' ? c.title : undefined,
      note: typeof c.note === 'string' ? c.note : undefined,
      payload: c.payload as Record<string, unknown>,
    }
  }

  return { type: 'raw', title: 'Chart', note: 'Unrecognized chart type; showing raw payload.', payload: { ...c } }
}

export function parseLensJson(text: string, tab: OrchestratorTab): Omit<ResearchLensOutput, 'id' | 'label' | 'kind'> {
  let parsed: unknown
  try {
    parsed = JSON.parse(extractJsonObject(text))
  } catch {
    throw new Error('Lens agent returned invalid JSON.')
  }
  const o = parsed as Record<string, unknown>
  const summary = typeof o.summary === 'string' ? o.summary.trim() : ''
  const dot = o.statusDot === 'orange' || o.statusDot === 'red' ? o.statusDot : 'green'
  const signals = parseSignals(o.signals)
  const chart = parseChart(o.chart)
  const competitors = parseCompetitors(o.competitors, tab.kind)

  return {
    status: 'complete',
    statusDot: dot,
    summary: summary || 'No summary returned.',
    signals: signals.length > 0 ? signals : [{ label: 'Signal density', value: 50, tone: 'zinc' }],
    chart: chart?.type === 'none' ? null : chart,
    competitors,
  }
}
