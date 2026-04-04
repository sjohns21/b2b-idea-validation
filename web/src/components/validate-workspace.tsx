'use client'

import { useCallback, useState } from 'react'
import { runPlannerAction } from '@/app/actions/planner'
import { ExecutorResearchStep } from '@/components/executor-research-step'
import type { PlannerResult } from '@/lib/planner/types'

const TRY_IDEAS = [
  'Paper cups sold direct to cafes, Bay Area',
  'AI Slack plugin for incident summaries',
  'Monthly sourdough subscription box',
  'B2B SaaS helping logistics firms track driver fatigue',
]

type LogEntry = { id: string; at: string; message: string }

function nowLabel() {
  return new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function ArrowUpRightIcon(props: { className?: string }) {
  return (
    <svg className={props.className} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7 17L17 7M17 7H9M17 7V15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ValidateWorkspace() {
  const [idea, setIdea] = useState('A B2B SaaS tool helping logistics companies track driver fatigue')
  const [log, setLog] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [planner, setPlanner] = useState<PlannerResult | null>(null)

  const pushLog = useCallback((message: string) => {
    setLog((prev) => [...prev, { id: `${Date.now()}-${Math.random()}`, at: nowLabel(), message }])
  }, [])

  const runValidation = useCallback(async () => {
    setError(null)
    setLoading(true)
    pushLog('Started validation run')
    pushLog('Planner agent invoked (InsForge AI)')

    const res = await runPlannerAction(idea)

    if (!res.ok) {
      setError(res.error)
      pushLog(`Planner error: ${res.error}`)
      setLoading(false)
      return
    }

    setPlanner(res.data)
    pushLog('Planner finished — parse & frame complete')
    pushLog(`Captured ${res.data.assumptions.length} assumptions and ${res.data.researchQuestions.length} research questions`)
    setLoading(false)
  }, [idea, pushLog])

  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-[minmax(300px,420px)_1fr] lg:grid-rows-1">
      {/* Left — prompt + activity (Lovable-style sidebar) */}
      <aside className="flex flex-col border-b border-zinc-800 lg:border-b-0 lg:border-r border-zinc-800 bg-[#141414] lg:min-h-screen lg:max-h-screen lg:sticky lg:top-0">
        <div className="p-5 sm:p-6 flex flex-col flex-1 min-h-0">
          <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">Your idea</p>
          <h1 className="mt-1 text-lg font-semibold text-white tracking-tight">Describe what to validate</h1>
          <p className="mt-2 text-sm text-zinc-500 leading-relaxed">
            The planner runs on InsForge (server-side). No sign-in required on this page.
          </p>

          <label htmlFor="idea" className="sr-only">
            Your idea
          </label>
          <textarea
            id="idea"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            rows={6}
            placeholder="Describe what you want to validate…"
            className="mt-5 w-full resize-y rounded-2xl border border-zinc-700/90 bg-[#1a1a1a] px-4 py-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/50 min-h-[140px]"
          />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-500 shrink-0">Try:</span>
            {TRY_IDEAS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setIdea(t)}
                className="text-left text-xs rounded-full border border-zinc-700 bg-zinc-900/80 px-3 py-1.5 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-800 transition-colors"
              >
                {t}
              </button>
            ))}
          </div>

          {error && (
            <p className="mt-3 text-xs text-red-400 leading-relaxed border border-red-500/20 bg-red-500/5 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={loading || !idea.trim()}
            onClick={() => void runValidation()}
            className="mt-4 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-100 text-zinc-900 px-5 py-2.5 text-sm font-medium hover:bg-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            Run validation
            <ArrowUpRightIcon className="opacity-80" />
          </button>

          <div className="mt-8 pt-6 border-t border-zinc-800/80 flex flex-col flex-1 min-h-0">
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">Activity</p>
            <p className="mt-1 text-sm text-zinc-600 mb-3">Events for this session</p>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[120px] max-h-[40vh] lg:max-h-none lg:flex-1">
              {log.length === 0 && !loading && (
                <p className="text-sm text-zinc-600">Run validation to see the log.</p>
              )}
              {log.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-3 py-2.5 text-sm"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-500 mb-0.5">
                    <span>Event</span>
                    <time dateTime={entry.at}>{entry.at}</time>
                  </div>
                  <p className="text-zinc-200 text-xs leading-relaxed">{entry.message}</p>
                </div>
              ))}
              {loading && (
                <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 px-3 py-2.5 text-xs text-violet-200/90 flex items-center gap-2">
                  <span className="inline-block size-1.5 rounded-full bg-violet-400 animate-pulse shrink-0" />
                  Planner running…
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Right — planner / executor cards */}
      <main className="bg-[#121212] p-6 sm:p-8 lg:p-10 overflow-y-auto flex-1">
        <div className="max-w-4xl mx-auto lg:mx-0 space-y-8">
          {/* Step 1 — Planner */}
          <section className="rounded-2xl border border-zinc-800 bg-[#1e1e1e] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-[#d8b4fe] px-3 py-1 text-xs font-semibold text-zinc-900">
                Step 1 — Planner
              </span>
              <h2 className="text-base font-semibold text-white">Parse &amp; frame</h2>
            </div>

            {!planner && !loading && (
              <p className="text-sm text-zinc-500 leading-relaxed">
                The planner classifies your idea, extracts product / customer / problem / distribution, lists assumptions to
                test, and drafts research questions. Run validation to populate this card.
              </p>
            )}

            {loading && !planner && (
              <p className="text-sm text-zinc-400">Waiting for structured planner output…</p>
            )}

            {planner && (
              <>
                <div className="flex flex-wrap gap-2">
                  {planner.classificationChips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-zinc-700/90 bg-zinc-900/60 px-3 py-1 text-xs text-zinc-300"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">Parsed idea</h3>
                  <p className="text-sm font-semibold text-white leading-snug">{planner.parsedSummary}</p>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{planner.parsedDetailLine}</p>
                </div>

                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                    Assumptions to test
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {planner.assumptions.map((a) => (
                      <span
                        key={a}
                        className="rounded-full border border-zinc-700/90 bg-zinc-900/60 px-3 py-1.5 text-xs text-zinc-300 leading-snug max-w-full"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                    Tailored research questions
                  </h3>
                  <ul className="space-y-3">
                    {planner.researchQuestions.map((rq, i) => (
                      <li key={`${rq.lens}-${i}`} className="text-sm text-zinc-300 leading-relaxed">
                        <span className="text-xs font-medium text-teal-400/90 mr-2">{rq.lens}</span>
                        {rq.question}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </section>

          <ExecutorResearchStep idea={idea} planner={planner} onLog={pushLog} />
        </div>
      </main>
    </div>
  )
}
