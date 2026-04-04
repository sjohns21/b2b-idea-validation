import type { RulesTrack } from '@/lib/types'
import Signals from '@/components/ui/Signals'
import CitedText from '@/components/ui/CitedText'

const SENTIMENT_COLOR = { positive: '#22c55e', neutral: '#a1a1aa', negative: '#ef4444' }
const SENTIMENT_LABEL = { positive: '✓', neutral: '–', negative: '✕' }

function ScoreArc({ score }: { score: number }) {
  const color = score >= 70 ? '#22c55e' : score >= 45 ? '#f59e0b' : '#ef4444'
  return (
    <div className="flex items-center gap-3">
      <div className="text-3xl font-black" style={{ color }}>{score}</div>
      <div className="text-xs text-zinc-500">/100<br />difficulty</div>
      <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div style={{ width: `${score}%`, background: color }} className="h-full rounded-full" />
      </div>
    </div>
  )
}

export default function RulesTab({ data }: { data: RulesTrack }) {
  return (
    <div className="space-y-5">
      <CitedText text={data.summary} sources={data.sources ?? []} />
      <Signals signals={data.signals} />
      <div className="pt-2 space-y-4">
        <div className="p-3 bg-zinc-800/60 rounded-xl">
          <p className="text-xs text-zinc-400 mb-2">Overall regulatory difficulty</p>
          <ScoreArc score={data.overallScore} />
        </div>
        <div className="space-y-3">
          {data.regulations.map((reg) => (
            <div key={reg.name} className="p-3 bg-zinc-800/40 rounded-xl">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-sm font-medium text-white">{reg.name}</span>
                <span
                  className="text-xs font-bold w-4 text-center"
                  style={{ color: SENTIMENT_COLOR[reg.sentiment] }}
                >
                  {SENTIMENT_LABEL[reg.sentiment]}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-1.5">
                <div className="flex-1 h-1.5 bg-zinc-700 rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${reg.difficulty}%`,
                      background: reg.difficulty >= 70 ? '#ef4444' : reg.difficulty >= 45 ? '#f59e0b' : '#22c55e',
                    }}
                    className="h-full rounded-full"
                  />
                </div>
                <span className="text-xs text-zinc-500 tabular-nums w-6">{reg.difficulty}</span>
              </div>
              <div className="flex gap-3 text-xs text-zinc-400">
                <span>⏱ {reg.timeline}</span>
                <span>💰 {reg.cost}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
