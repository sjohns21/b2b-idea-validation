import type { DistributionTrack } from '@/lib/types'
import Signals from '@/components/ui/Signals'
import CitedText from '@/components/ui/CitedText'

const COST_STYLE = {
  low:  'bg-green-500/20 text-green-400',
  med:  'bg-amber-500/20 text-amber-400',
  high: 'bg-red-500/20 text-red-400',
}

const SPEED_STYLE = {
  fast: 'bg-teal-500/20 text-teal-400',
  med:  'bg-blue-500/20 text-blue-400',
  slow: 'bg-zinc-500/20 text-zinc-400',
}

export default function DistributionTab({ data }: { data: DistributionTrack }) {
  const scoreColor = data.overallScore >= 70 ? '#22c55e' : data.overallScore >= 45 ? '#f59e0b' : '#ef4444'
  return (
    <div className="space-y-5">
      <CitedText text={data.summary} sources={data.sources ?? []} />
      <Signals signals={data.signals} />

      <div className="pt-2 space-y-4">
        {/* Overall score */}
        <div className="p-3 bg-zinc-800/60 rounded-xl flex items-center gap-4">
          <div className="text-3xl font-black" style={{ color: scoreColor }}>{data.overallScore}</div>
          <div>
            <p className="text-xs text-zinc-400">Accessibility score</p>
            <div className="mt-1 w-32 h-1.5 bg-zinc-700 rounded-full overflow-hidden">
              <div style={{ width: `${data.overallScore}%`, background: scoreColor }} className="h-full rounded-full" />
            </div>
          </div>
        </div>

        {/* Channel list */}
        {data.channels.map((ch) => (
          <div key={ch.name} className="p-3 bg-zinc-800/40 rounded-xl space-y-2">
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-medium text-white">{ch.name}</span>
              <div className="flex gap-1.5 shrink-0">
                <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${COST_STYLE[ch.cost]}`}>{ch.cost} cost</span>
                <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${SPEED_STYLE[ch.speed]}`}>{ch.speed}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[{ label: 'Reach', value: ch.reach }, { label: 'Scalability', value: ch.scalability }].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-zinc-500 mb-1">{label}</p>
                  <div className="h-1.5 bg-zinc-700 rounded-full overflow-hidden">
                    <div style={{ width: `${value}%`, background: '#8b5cf6' }} className="h-full rounded-full" />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-zinc-400">{ch.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
