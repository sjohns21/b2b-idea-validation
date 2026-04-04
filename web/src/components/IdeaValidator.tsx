'use client'

import { useState, useTransition } from 'react'
import type { PipelineState, TrackName, PlannerOutput, ExecutorOutput, SynthesiserOutput } from '@/lib/types'
import { EXAMPLE_IDEAS } from '@/lib/demo'
import PlannerCard from '@/components/stages/PlannerCard'
import ExecutorCard from '@/components/stages/ExecutorCard'
import SynthesiserCard from '@/components/stages/SynthesiserCard'

const TRACK_NAMES: TrackName[] = ['market', 'economics', 'rules', 'competition', 'distribution', 'community', 'customers']

const INITIAL_STATE: PipelineState = {
  plannerStatus: 'idle',
  plannerOutput: null,
  trackStatuses: Object.fromEntries(TRACK_NAMES.map((t) => [t, 'idle'])) as PipelineState['trackStatuses'],
  executorOutput: {},
  synthesiserStatus: 'idle',
  synthesiserOutput: null,
  error: null,
}

async function post<T>(path: string, body: unknown, timeoutMs: number): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText)
    throw new Error(msg || `${path} failed`)
  }
  return res.json() as Promise<T>
}

export default function IdeaValidator({ userEmail }: { userEmail?: string }) {
  const [idea, setIdea] = useState('')
  const [pipeline, setPipeline] = useState<PipelineState>(INITIAL_STATE)
  const [, startTransition] = useTransition()
  const [running, setRunning] = useState(false)

  async function runValidation(text: string) {
    // Stage 1 — Planner
    setPipeline((s) => ({ ...s, plannerStatus: 'loading' }))

    let planner: PlannerOutput
    try {
      planner = await post<PlannerOutput>('/api/validate/planner', { idea: text }, 30_000)
      setPipeline((s) => ({ ...s, plannerStatus: 'done', plannerOutput: planner }))
    } catch (err) {
      setPipeline((s) => ({
        ...s,
        plannerStatus: 'error',
        error: err instanceof Error ? err.message : 'Planner failed',
      }))
      return
    }

    // Stage 2 — Executor (all 7 tracks in parallel)
    setPipeline((s) => ({
      ...s,
      trackStatuses: Object.fromEntries(TRACK_NAMES.map((t) => [t, 'loading'])) as PipelineState['trackStatuses'],
    }))

    const trackResults = await Promise.allSettled(
      TRACK_NAMES.map(async (track) => {
        const data = await post(
          '/api/validate/executor',
          { idea: text, track, question: planner.questions[track] },
          90_000,
        )
        setPipeline((s) => ({
          ...s,
          trackStatuses: { ...s.trackStatuses, [track]: 'done' },
          executorOutput: { ...s.executorOutput, [track]: data },
        }))
        return data
      }),
    )

    // Mark failed tracks as error
    TRACK_NAMES.forEach((track, i) => {
      if (trackResults[i].status === 'rejected') {
        setPipeline((s) => ({
          ...s,
          trackStatuses: { ...s.trackStatuses, [track]: 'error' },
        }))
      }
    })

    // Build executor payload for synthesiser from successful tracks
    const executorOutput: ExecutorOutput = {}
    TRACK_NAMES.forEach((track, i) => {
      const result = trackResults[i]
      if (result.status === 'fulfilled') {
        (executorOutput as Record<string, unknown>)[track] = result.value
      }
    })

    // Stage 3 — Synthesiser
    setPipeline((s) => ({ ...s, synthesiserStatus: 'loading' }))

    try {
      const synth = await post<SynthesiserOutput>(
        '/api/validate/synthesiser',
        { idea: text, planner, executor: executorOutput },
        60_000,
      )
      setPipeline((s) => ({ ...s, synthesiserStatus: 'done', synthesiserOutput: synth }))
    } catch (err) {
      setPipeline((s) => ({
        ...s,
        synthesiserStatus: 'error',
        error: err instanceof Error ? err.message : 'Synthesiser failed',
      }))
    }
  }

  function handleRun() {
    if (!idea.trim() || running) return
    setRunning(true)
    setPipeline(INITIAL_STATE)
    startTransition(() => {
      runValidation(idea.trim()).finally(() => setRunning(false))
    })
  }

  const hasStarted = pipeline.plannerStatus !== 'idle'

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 h-16 flex items-center justify-between shrink-0">
        <span className="font-semibold tracking-tight">ValidateAI</span>
        {userEmail && (
          <span className="text-xs text-zinc-500 hidden sm:block">{userEmail}</span>
        )}
      </header>

      {/* Input area */}
      <div className={`px-6 transition-all duration-500 ${hasStarted ? 'pt-6 pb-4' : 'pt-16 pb-8'}`}>
        <div className="mx-auto max-w-2xl">
          {!hasStarted && (
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold mb-2">Validate your business idea</h1>
              <p className="text-sm text-zinc-400">Describe your idea and our AI runs market, economics, competitive, and customer research in parallel.</p>
            </div>
          )}

          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.metaKey && handleRun()}
            placeholder="Describe your business idea… e.g. 'A Slack plugin that surfaces past decisions inline so remote teams stop re-litigating old choices.'"
            rows={hasStarted ? 2 : 4}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none transition-all"
          />

          {/* Example chips */}
          {!hasStarted && (
            <div className="flex flex-wrap gap-2 mt-3">
              {EXAMPLE_IDEAS.map((ex) => (
                <button
                  key={ex.label}
                  onClick={() => setIdea(ex.idea)}
                  className="text-xs text-zinc-400 hover:text-white border border-zinc-800 hover:border-zinc-600 px-3 py-1.5 rounded-full transition-colors"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mt-3">
            {hasStarted && (
              <button
                onClick={() => { setPipeline(INITIAL_STATE); setIdea('') }}
                className="text-xs text-zinc-500 hover:text-white transition-colors"
              >
                ← New idea
              </button>
            )}
            <div className={hasStarted ? '' : 'w-full flex justify-end'}>
              <button
                onClick={handleRun}
                disabled={!idea.trim() || running}
                className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
              >
                {running ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-white/60 animate-pulse" />
                    Running…
                  </>
                ) : (
                  'Run validation ↗'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline stages */}
      {hasStarted && (
        <div className="flex-1 px-6 pb-12">
          <div className="mx-auto max-w-4xl space-y-5">
            {/* Planner */}
            {pipeline.plannerStatus === 'loading' && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex items-center gap-2 text-sm text-zinc-500">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                Classifying idea…
              </div>
            )}
            {pipeline.plannerStatus === 'error' && (
              <div className="bg-zinc-900 border border-red-500/30 rounded-2xl p-6 text-sm text-red-400">
                Could not classify idea. {pipeline.error}
              </div>
            )}
            {pipeline.plannerStatus === 'done' && pipeline.plannerOutput && (
              <PlannerCard output={pipeline.plannerOutput} />
            )}

            {/* Executor */}
            {Object.values(pipeline.trackStatuses).some((s) => s !== 'idle') && (
              <ExecutorCard output={pipeline.executorOutput} statuses={pipeline.trackStatuses} />
            )}

            {/* Synthesiser */}
            {pipeline.synthesiserStatus === 'loading' && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex items-center gap-2 text-sm text-zinc-500">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                Synthesising results…
              </div>
            )}
            {pipeline.synthesiserStatus === 'error' && (
              <div className="bg-zinc-900 border border-red-500/30 rounded-2xl p-6 text-sm text-red-400">
                Could not synthesise results. {pipeline.error}
              </div>
            )}
            {pipeline.synthesiserStatus === 'done' && pipeline.synthesiserOutput && (
              <SynthesiserCard output={pipeline.synthesiserOutput} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
