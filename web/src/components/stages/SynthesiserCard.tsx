import type { SynthesiserOutput, Verdict } from '@/lib/types'
import RadarChart from '@/components/charts/RadarChart'
import LineChart from '@/components/charts/LineChart'

const VERDICT_STYLE: Record<Verdict, { bar: string; pill: string; label: string }> = {
  'GO':      { bar: 'bg-green-500/10 border-green-500/30',  pill: 'bg-green-500 text-white',   label: 'GO' },
  'CAUTION': { bar: 'bg-amber-500/10 border-amber-500/30',  pill: 'bg-amber-500 text-white',    label: 'CAUTION' },
  'NO-GO':   { bar: 'bg-red-500/10 border-red-500/30',      pill: 'bg-red-500 text-white',      label: 'NO-GO' },
}

const STEP_COLORS = ['#8b5cf6', '#14b8a6', '#f59e0b']

const RADAR_LABELS = ['Market size', 'Margins', 'Competition', 'Distribution', 'Regulation']

export default function SynthesiserCard({ output }: { output: SynthesiserOutput }) {
  const vs = VERDICT_STYLE[output.verdict]

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Stage 3 — Synthesiser</h2>
        <span className="text-xs text-green-400 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
          Complete
        </span>
      </div>

      {/* Verdict bar */}
      <div className={`flex items-center gap-4 p-4 rounded-xl border ${vs.bar}`}>
        <span className={`text-sm font-black px-3 py-1 rounded-lg ${vs.pill}`}>{vs.label}</span>
        <p className="text-sm text-zinc-200 leading-snug flex-1">{output.verdict_reason}</p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'TAM',              value: output.metrics.tam },
          { label: 'Target customers', value: output.metrics.targetCustomers },
          { label: 'Gross margin',     value: output.metrics.grossMargin },
          { label: 'Payback period',   value: output.metrics.paybackPeriod },
        ].map(({ label, value }) => (
          <div key={label} className="bg-zinc-800/60 rounded-xl p-3 text-center">
            <p className="text-xs text-zinc-500 mb-1">{label}</p>
            <p className="text-sm font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* 2-column layout */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Left: risks / opportunities / unknowns */}
        <div className="space-y-4">
          {[
            { title: 'Risks', items: output.risks, color: '#ef4444', icon: '⚠' },
            { title: 'Opportunities', items: output.opportunities, color: '#22c55e', icon: '✦' },
            { title: 'Unknowns', items: output.unknowns, color: '#f59e0b', icon: '?' },
          ].map(({ title, items, color, icon }) => (
            <div key={title}>
              <p className="text-xs font-semibold mb-2" style={{ color }}>{icon} {title}</p>
              <ul className="space-y-1.5">
                {items.map((item, i) => (
                  <li key={i} className="text-sm text-zinc-300 flex gap-2">
                    <span className="text-zinc-600 mt-0.5 shrink-0">·</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Right: radar + market line */}
        <div className="space-y-4">
          <RadarChart
            labels={output.radarData.labels.length ? output.radarData.labels : RADAR_LABELS}
            you={output.radarData.you}
            incumbentAvg={output.radarData.incumbentAvg}
          />
          <LineChart data={output.marketGrowth} compact />
        </div>
      </div>

      {/* First 10 customers */}
      <div>
        <p className="text-xs font-semibold text-violet-400 mb-2">First 10 customers</p>
        <ul className="space-y-1.5">
          {output.first_customers.map((c, i) => (
            <li key={i} className="text-sm text-zinc-300 flex gap-2">
              <span className="text-violet-500 shrink-0">{i + 1}.</span>
              {c}
            </li>
          ))}
        </ul>
      </div>

      {/* Validation plan */}
      <div>
        <p className="text-xs font-semibold text-zinc-400 mb-3">Validation plan — 3 steps, ≤2 weeks, ≤£500</p>
        <div className="space-y-3">
          {output.validation_plan.map((step, i) => (
            <div key={i} className="flex gap-3">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                style={{ background: STEP_COLORS[i], color: '#fff' }}
              >
                {i + 1}
              </div>
              <p className="text-sm text-zinc-300 leading-snug">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
