import type { Signal } from '@/lib/types'

const FILL: Record<Signal['color'], string> = {
  green: '#22c55e',
  amber: '#f59e0b',
  red:   '#ef4444',
  blue:  '#3b82f6',
}

export default function Signals({ signals }: { signals: Signal[] }) {
  return (
    <div className="space-y-2.5 mt-4">
      {signals.map((s) => (
        <div key={s.label} className="flex items-center gap-3">
          <span className="text-xs text-zinc-400 w-44 shrink-0">{s.label}</span>
          <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div style={{ width: `${s.value}%`, background: FILL[s.color] }} className="h-full rounded-full transition-all duration-700" />
          </div>
          <span className="text-xs text-zinc-500 w-7 text-right tabular-nums">{s.value}</span>
        </div>
      ))}
    </div>
  )
}
