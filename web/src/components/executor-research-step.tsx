'use client'

import { useCallback, useState } from 'react'
import { runExecutorResearchAction } from '@/app/actions/executor'
import type { ExecutorResearchBundle } from '@/lib/executor/types'
import type { PlannerResult } from '@/lib/planner/types'
import { DynamicChart, SignalBars } from '@/components/research-charts'

function dotClass(dot: 'green' | 'orange' | 'red'): string {
  switch (dot) {
    case 'green':
      return 'bg-emerald-400'
    case 'orange':
      return 'bg-orange-400'
    default:
      return 'bg-red-400'
  }
}

export function ExecutorResearchStep({
  idea,
  planner,
  onLog,
}: {
  idea: string
  planner: PlannerResult | null
  onLog?: (msg: string) => void
}) {
  const [bundle, setBundle] = useState<ExecutorResearchBundle | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(async () => {
    if (!planner) return
    setError(null)
    setLoading(true)
    onLog?.('Step 2: orchestrator choosing dynamic research tabs…')
    const res = await runExecutorResearchAction(idea, planner)
    if (!res.ok) {
      setError(res.error)
      onLog?.(`Step 2 error: ${res.error}`)
      setLoading(false)
      return
    }
    setBundle(res.data)
    const first = res.data.tabs[0]?.id ?? null
    setActiveId(first)
    onLog?.(`Step 2: ${res.data.tabs.length} parallel agents finished`)
    setLoading(false)
  }, [idea, planner, onLog])

  const active = bundle?.tabs.find((t) => t.id === activeId) ?? bundle?.tabs[0]

  if (!planner) {
    return (
      <section className="rounded-2xl border border-zinc-800 bg-[#1e1e1e] p-5 sm:p-6 space-y-3 opacity-60">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-full bg-[#5eead4] px-3 py-1 text-xs font-semibold text-zinc-900">
            Step 2 — Executor
          </span>
          <h2 className="text-base font-semibold text-white">Research</h2>
        </div>
        <p className="text-sm text-zinc-500">Complete Step 1 first, then run parallel research agents.</p>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-zinc-800 bg-[#1e1e1e] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-full bg-[#5eead4] px-3 py-1 text-xs font-semibold text-zinc-900">
            Step 2 — Executor
          </span>
          <h2 className="text-base font-semibold text-white">Research</h2>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => void run()}
          className="shrink-0 rounded-xl border border-zinc-600 bg-zinc-800/80 px-4 py-2 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:opacity-40"
        >
          {loading ? 'Running parallel agents…' : bundle ? 'Re-run research' : 'Run parallel research'}
        </button>
      </div>

      <p className="text-xs text-zinc-500 leading-relaxed">
        An orchestrator picks dynamic tabs for your idea; each tab is filled by a dedicated agent in parallel. Charts are
        agent-generated (line, bar, radar, scatter, pie, or table) with a safe fallback for novel shapes.
      </p>

      {error && <p className="text-sm text-red-400 border border-red-500/20 rounded-lg px-3 py-2 bg-red-500/5">{error}</p>}

      {loading && (
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-8 w-24 animate-pulse rounded-full bg-zinc-800" />
          ))}
        </div>
      )}

      {bundle && bundle.tabs.length > 0 && (
        <>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
            {bundle.tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  (activeId ?? bundle.tabs[0].id) === t.id
                    ? 'border-zinc-200 bg-zinc-800 text-white'
                    : 'border-zinc-700 bg-zinc-900/60 text-zinc-400 hover:border-zinc-600'
                }`}
              >
                <span className={`size-1.5 rounded-full ${dotClass(t.statusDot)}`} />
                {t.label}
              </button>
            ))}
          </div>

          {active && (
            <div className="space-y-6 pt-2 border-t border-zinc-800/80">
              {active.status === 'error' ? (
                <p className="text-sm text-red-400">{active.summary}</p>
              ) : (
                <p className="text-sm text-zinc-300 leading-relaxed">{active.summary}</p>
              )}

              {active.status === 'complete' && active.signals.length > 0 && <SignalBars items={active.signals} />}

              {active.kind === 'competition' && active.competitors.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Competitors</h4>
                  <div className="overflow-x-auto rounded-lg border border-zinc-800">
                    <table className="w-full text-left text-xs min-w-[520px]">
                      <thead className="bg-zinc-900/80 text-zinc-400">
                        <tr>
                          <th className="px-3 py-2 font-medium">Company</th>
                          <th className="px-3 py-2 font-medium">Funding stage</th>
                          <th className="px-3 py-2 font-medium">Investors</th>
                          <th className="px-3 py-2 font-medium">Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {active.competitors.map((c) => (
                          <tr key={c.name} className="border-t border-zinc-800/80">
                            <td className="px-3 py-2 text-zinc-200 font-medium">{c.name}</td>
                            <td className="px-3 py-2 text-zinc-400">{c.fundingStage}</td>
                            <td className="px-3 py-2 text-zinc-400">
                              {c.investors.length ? c.investors.join(', ') : '—'}
                            </td>
                            <td className="px-3 py-2 text-zinc-500">{c.notes ?? '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {active.status === 'complete' && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Chart</h4>
                  <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-4 min-h-[120px]">
                    <DynamicChart chart={active.chart} />
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}
