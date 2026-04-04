import type { PlannerOutput } from '@/lib/types'

const TAG_COLORS: Record<string, string> = {
  physical: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  digital:  'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  service:  'bg-purple-500/20 text-purple-400 border border-purple-500/30',
  B2B:      'bg-violet-500/20 text-violet-400 border border-violet-500/30',
  B2C:      'bg-pink-500/20 text-pink-400 border border-pink-500/30',
  B2B2C:    'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30',
  'pure idea':        'bg-zinc-500/20 text-zinc-400 border border-zinc-500/30',
  'early validation': 'bg-teal-500/20 text-teal-400 border border-teal-500/30',
  'has traction':     'bg-green-500/20 text-green-400 border border-green-500/30',
}

function Tag({ label }: { label: string }) {
  const cls = TAG_COLORS[label] ?? 'bg-zinc-700/40 text-zinc-300 border border-zinc-700'
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls}`}>{label}</span>
}

export default function PlannerCard({ output }: { output: PlannerOutput }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Stage 1 — Planner</h2>
        <span className="text-xs text-green-400 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
          Complete
        </span>
      </div>

      {/* Classification tags */}
      <div className="flex flex-wrap gap-2">
        <Tag label={output.type} />
        <Tag label={output.model} />
        <Tag label={output.stage} />
        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-zinc-700/40 text-zinc-300 border border-zinc-700">
          {output.geography}
        </span>
      </div>

      {/* Parsed idea */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: 'Product', value: output.product },
          { label: 'Customer', value: output.customer },
          { label: 'Problem', value: output.problem },
        ].map(({ label, value }) => (
          <div key={label} className="p-3 bg-zinc-800/50 rounded-xl">
            <p className="text-xs text-zinc-500 mb-1">{label}</p>
            <p className="text-sm text-zinc-200 leading-snug">{value}</p>
          </div>
        ))}
      </div>

      {/* Assumptions */}
      <div>
        <p className="text-xs text-zinc-500 mb-2">Implicit assumptions to test</p>
        <div className="flex flex-wrap gap-2">
          {output.assumptions.map((a, i) => (
            <span
              key={i}
              className="text-xs text-zinc-300 bg-zinc-800 border border-zinc-700 px-2.5 py-1 rounded-full leading-snug"
            >
              {a}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
