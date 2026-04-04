'use client'

import type { ChartSpec } from '@/lib/executor/types'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'

const COLORS = ['#34d399', '#fb923c', '#a78bfa', '#f87171', '#38bdf8', '#fbbf24', '#e879f9']

function toneBarClass(tone?: string): string {
  switch (tone) {
    case 'green':
      return 'bg-emerald-500/90'
    case 'orange':
      return 'bg-orange-400/90'
    case 'purple':
      return 'bg-violet-500/90'
    case 'red':
      return 'bg-red-500/85'
    default:
      return 'bg-zinc-500/80'
  }
}

export function SignalBars(props: { items: { label: string; value: number; tone?: string }[] }) {
  return (
    <div className="space-y-3">
      <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Signals</h4>
      <ul className="space-y-2.5">
        {props.items.map((s) => (
          <li key={s.label}>
            <div className="flex justify-between text-xs text-zinc-400 mb-1">
              <span>{s.label}</span>
              <span className="text-zinc-300 tabular-nums">{Math.round(s.value)}</span>
            </div>
            <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${toneBarClass(s.tone)}`}
                style={{ width: `${Math.min(100, Math.max(0, s.value))}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function DynamicChart({ chart }: { chart: ChartSpec | null }) {
  if (!chart || chart.type === 'none') {
    return <p className="text-xs text-zinc-600">No chart for this lens.</p>
  }

  if (chart.type === 'raw') {
    return (
      <div className="space-y-2">
        {chart.title && <h4 className="text-sm font-medium text-zinc-300">{chart.title}</h4>}
        {chart.note && <p className="text-xs text-zinc-500">{chart.note}</p>}
        <pre className="text-[11px] text-zinc-400 overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950/80 p-3 max-h-64 overflow-y-auto">
          {JSON.stringify(chart.payload, null, 2)}
        </pre>
      </div>
    )
  }

  if (chart.type === 'table') {
    return (
      <div className="space-y-2 overflow-x-auto">
        {chart.title && <h4 className="text-sm font-medium text-zinc-300">{chart.title}</h4>}
        <table className="w-full text-left text-xs border border-zinc-800 rounded-lg overflow-hidden">
          <thead className="bg-zinc-900/80 text-zinc-400">
            <tr>
              {chart.columns.map((c) => (
                <th key={c} className="px-3 py-2 font-medium border-b border-zinc-800">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chart.rows.map((row, ri) => (
              <tr key={ri} className="border-b border-zinc-800/80 last:border-0">
                {row.map((cell, ci) => (
                  <td key={ci} className="px-3 py-2 text-zinc-300">
                    {cell === null ? '—' : String(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (chart.type === 'pie') {
    return (
      <div className="h-[280px] w-full min-w-0">
        {chart.title && <h4 className="text-sm font-medium text-zinc-300 mb-2">{chart.title}</h4>}
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={chart.slices} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
              {chart.slices.map((entry, i) => (
                <Cell key={entry.name} fill={entry.color ?? COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #3f3f46' }} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (chart.type === 'scatter') {
    return (
      <div className="h-[280px] w-full min-w-0">
        {chart.title && <h4 className="text-sm font-medium text-zinc-300 mb-2">{chart.title}</h4>}
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
            <XAxis type="number" dataKey="x" name="x" stroke="#71717a" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
            <YAxis type="number" dataKey="y" name="y" stroke="#71717a" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
            <ZAxis range={[60, 60]} />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={{ background: '#18181b', border: '1px solid #3f3f46' }}
            />
            <Legend />
            {chart.series.map((s, i) => (
              <Scatter
                key={s.name}
                name={s.name}
                data={s.points.map((p) => ({ x: p.x, y: p.y, label: p.label }))}
                fill={s.color ?? COLORS[i % COLORS.length]}
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (chart.type === 'radar') {
    const data = chart.axes.map((axis, idx) => {
      const row: Record<string, string | number> = { subject: axis }
      chart.series.forEach((s) => {
        row[s.name] = s.values[idx] ?? 0
      })
      return row
    })
    return (
      <div className="h-[300px] w-full min-w-0">
        {chart.title && <h4 className="text-sm font-medium text-zinc-300 mb-2">{chart.title}</h4>}
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} cx="50%" cy="50%" outerRadius="75%">
            <PolarGrid stroke="#3f3f46" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#a1a1aa', fontSize: 10 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#71717a', fontSize: 10 }} />
            {chart.series.map((s, i) => (
              <Radar
                key={s.name}
                name={s.name}
                dataKey={s.name}
                stroke={s.color ?? COLORS[i % COLORS.length]}
                fill={s.color ?? COLORS[i % COLORS.length]}
                fillOpacity={0.35}
              />
            ))}
            <Legend />
            <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #3f3f46' }} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (chart.type === 'bar') {
    const rows = chart.categories.map((cat, i) => {
      const row: Record<string, string | number> = { name: cat }
      chart.series.forEach((s) => {
        row[s.name] = s.values[i] ?? 0
      })
      return row
    })
    return (
      <div className="h-[280px] w-full min-w-0">
        {chart.title && <h4 className="text-sm font-medium text-zinc-300 mb-2">{chart.title}</h4>}
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" vertical={false} />
            <XAxis dataKey="name" stroke="#71717a" tick={{ fill: '#a1a1aa', fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={60} />
            <YAxis stroke="#71717a" tick={{ fill: '#a1a1aa', fontSize: 10 }} />
            <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #3f3f46' }} />
            <Legend />
            {chart.series.map((s, i) => (
              <Bar key={s.name} dataKey={s.name} fill={s.color ?? COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (chart.type === 'line') {
    const keys = new Set<string>()
    chart.series.forEach((s) => s.points.forEach((p) => keys.add(p.x)))
    const ordered = Array.from(keys)
    const rows = ordered.map((x) => {
      const row: Record<string, string | number> = { x }
      chart.series.forEach((s) => {
        const pt = s.points.find((p) => p.x === x)
        row[s.name] = pt ? pt.y : 0
      })
      return row
    })
    return (
      <div className="h-[280px] w-full min-w-0">
        {chart.title && <h4 className="text-sm font-medium text-zinc-300 mb-2">{chart.title}</h4>}
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
            <XAxis dataKey="x" stroke="#71717a" tick={{ fill: '#a1a1aa', fontSize: 10 }} label={chart.xLabel ? { value: chart.xLabel, fill: '#71717a', fontSize: 10 } : undefined} />
            <YAxis stroke="#71717a" tick={{ fill: '#a1a1aa', fontSize: 10 }} label={chart.yLabel ? { value: chart.yLabel, angle: -90, fill: '#71717a', fontSize: 10 } : undefined} />
            <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #3f3f46' }} />
            <Legend />
            {chart.series.map((s, i) => (
              <Line
                key={s.name}
                type="monotone"
                dataKey={s.name}
                stroke={s.color ?? COLORS[i % COLORS.length]}
                strokeWidth={2}
                dot={{ r: 2 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  return null
}
