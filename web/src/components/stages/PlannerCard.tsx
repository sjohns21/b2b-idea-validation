import type { PlannerOutput, PlannerQuestions } from '@/lib/types'

const TRACK_QUESTION_ROWS: { key: keyof PlannerQuestions; label: string }[] = [
  { key: 'market', label: 'Market' },
  { key: 'economics', label: 'Economics' },
  { key: 'rules', label: 'Rules' },
  { key: 'competition', label: 'Competition' },
  { key: 'distribution', label: 'Distribution' },
  { key: 'community', label: 'Community' },
  { key: 'customers', label: 'Customers' },
]

const TAG_COLORS: Record<string, string> = {
  physical: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  digital:  'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  service:  'bg-purple-500/20 text-purple-400 border border-purple-500/30',
  B2B:      'bg-brand-muted text-brand-text border border-brand-ring',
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
  const qs = output.questions
  const tailoredQuestionRows =
    qs == null
      ? []
      : TRACK_QUESTION_ROWS.map(({ key, label }) => ({
          key,
          label,
          text: qs[key]?.trim() ?? '',
        })).filter((r) => r.text.length > 0)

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

      {/* Tailored questions — fed to Stage 2 executor per track */}
      {tailoredQuestionRows.length > 0 && (
        <div className="border-t border-zinc-800 pt-5">
          <div className="mb-3">
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Tailored research questions</p>
            <p className="text-xs text-zinc-500 mt-1">
              One sceptical, falsifiable question per track—these anchor Stage 2.
            </p>
          </div>
          <ul className="space-y-3">
            {tailoredQuestionRows.map(({ key, label, text }) => (
              <li
                key={key}
                className="flex gap-3 text-sm rounded-xl bg-zinc-800/40 border border-zinc-800/80 px-3.5 py-3"
              >
                <span className="shrink-0 w-24 text-xs font-medium text-brand-text pt-0.5">{label}</span>
                <p className="text-zinc-200 leading-snug">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
