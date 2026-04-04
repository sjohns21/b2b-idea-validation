'use client'

import { useState, useTransition, useEffect, useCallback, useRef } from 'react'
import type { PipelineState, TrackName, PlannerOutput, ExecutorOutput, SynthesiserOutput } from '@/lib/types'
import { EXAMPLE_IDEAS } from '@/lib/demo'
import BrandLogo from '@/components/BrandLogo'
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

interface SessionMeta {
  id: string
  title: string
  verdict: string | null
  updated_at: string
}

interface SessionFull {
  id: string
  idea: string
  pipeline_state: {
    planner?: PlannerOutput
    executor?: ExecutorOutput
    synthesiser?: SynthesiserOutput
  }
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

async function patch(path: string, body: unknown): Promise<void> {
  await fetch(path, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function verdictBadge(verdict: string | null) {
  if (!verdict) return null
  const styles: Record<string, string> = {
    GO: 'bg-green-500/20 text-green-400',
    CAUTION: 'bg-amber-500/20 text-amber-400',
    'NO-GO': 'bg-red-500/20 text-red-400',
  }
  return (
    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${styles[verdict] ?? 'bg-zinc-700 text-zinc-400'}`}>
      {verdict}
    </span>
  )
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function IdeaValidator({ userEmail }: { userEmail?: string }) {
  const [idea, setIdea] = useState('')
  const [pipeline, setPipeline] = useState<PipelineState>(INITIAL_STATE)
  const [, startTransition] = useTransition()
  const [running, setRunning] = useState(false)

  // Session persistence
  const [sessionId, setSessionId] = useState<string | null>(null)
  const sessionIdRef = useRef<string | null>(null)
  const [sessions, setSessions] = useState<SessionMeta[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loadingSession, setLoadingSession] = useState<string | null>(null)

  // Keep ref in sync so save callbacks can read the latest sessionId
  useEffect(() => { sessionIdRef.current = sessionId }, [sessionId])

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/sessions')
      if (res.ok) setSessions(await res.json())
    } catch { /* ignore */ }
  }, [])

  useEffect(() => { fetchSessions() }, [fetchSessions])

  async function createSession(ideaText: string, state: { planner?: PlannerOutput }): Promise<string | null> {
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: ideaText, pipeline_state: state, verdict: null }),
      })
      if (res.ok) {
        const { id } = await res.json()
        return id as string
      }
    } catch { /* ignore */ }
    return null
  }

  async function saveSession(
    id: string,
    state: { planner?: PlannerOutput; executor?: ExecutorOutput; synthesiser?: SynthesiserOutput },
    verdict?: string | null,
  ) {
    try {
      await patch(`/api/sessions/${id}`, { pipeline_state: state, verdict: verdict ?? null })
    } catch { /* ignore */ }
  }

  async function loadSession(session: SessionMeta) {
    setLoadingSession(session.id)
    try {
      const res = await fetch(`/api/sessions/${session.id}`)
      if (!res.ok) return
      const full: SessionFull = await res.json()
      const { planner, executor, synthesiser } = full.pipeline_state ?? {}

      setIdea(full.idea)
      setSessionId(full.id)
      sessionIdRef.current = full.id

      setPipeline({
        plannerStatus: planner ? 'done' : 'idle',
        plannerOutput: planner ?? null,
        trackStatuses: Object.fromEntries(
          TRACK_NAMES.map((t) => [t, executor?.[t] ? 'done' : 'idle'])
        ) as PipelineState['trackStatuses'],
        executorOutput: executor ?? {},
        synthesiserStatus: synthesiser ? 'done' : 'idle',
        synthesiserOutput: synthesiser ?? null,
        error: null,
      })
      setSidebarOpen(false)
    } catch { /* ignore */ }
    setLoadingSession(null)
  }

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

    // Create session after planner succeeds
    const id = await createSession(text, { planner })
    setSessionId(id)
    sessionIdRef.current = id
    if (id) fetchSessions()

    // Stage 2 — Executor (all 7 tracks)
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

    // Save after executor
    if (sessionIdRef.current) {
      await saveSession(sessionIdRef.current, { planner, executor: executorOutput })
    }

    // Stage 3 — Synthesiser
    setPipeline((s) => ({ ...s, synthesiserStatus: 'loading' }))

    try {
      const synth = await post<SynthesiserOutput>(
        '/api/validate/synthesiser',
        { idea: text, planner, executor: executorOutput },
        60_000,
      )
      setPipeline((s) => ({ ...s, synthesiserStatus: 'done', synthesiserOutput: synth }))

      // Final save with synthesiser
      if (sessionIdRef.current) {
        await saveSession(sessionIdRef.current, { planner, executor: executorOutput, synthesiser: synth }, synth.verdict)
        fetchSessions()
      }
    } catch (err) {
      setPipeline((s) => ({
        ...s,
        synthesiserStatus: 'error',
        error: err instanceof Error ? err.message : 'Synthesiser failed',
      }))
      // Save partial state even on synthesiser error
      if (sessionIdRef.current) {
        await saveSession(sessionIdRef.current, { planner, executor: executorOutput })
        fetchSessions()
      }
    }
  }

  function handleRun() {
    if (!idea.trim() || running) return
    setRunning(true)
    setSessionId(null)
    sessionIdRef.current = null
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
        <BrandLogo size="md" href="/" />
        <div className="flex items-center gap-4">
          {userEmail && (
            <span className="text-xs text-zinc-500 hidden sm:block">{userEmail}</span>
          )}
          <button
            onClick={() => { setSidebarOpen((o) => !o); if (!sidebarOpen) fetchSessions() }}
            className="text-xs text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-500 px-3 py-1.5 rounded-lg transition-colors"
          >
            Sessions {sessions.length > 0 && <span className="text-zinc-500">({sessions.length})</span>}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sessions sidebar */}
        {sidebarOpen && (
          <aside className="w-72 shrink-0 border-r border-zinc-800 overflow-y-auto bg-zinc-950">
            <div className="p-4">
              <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">Past sessions</h2>
              {sessions.length === 0 ? (
                <p className="text-xs text-zinc-600">No sessions yet.</p>
              ) : (
                <ul className="space-y-2">
                  {sessions.map((s) => (
                    <li key={s.id}>
                      <button
                        onClick={() => loadSession(s)}
                        disabled={loadingSession === s.id}
                        className={`w-full text-left p-3 rounded-xl border transition-colors ${
                          sessionId === s.id
                            ? 'border-brand-ring bg-brand-muted'
                            : 'border-zinc-800 hover:border-zinc-600 bg-zinc-900/50 hover:bg-zinc-800/60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="text-xs text-white leading-snug line-clamp-2">{s.title}</span>
                          {verdictBadge(s.verdict)}
                        </div>
                        <span className="text-[10px] text-zinc-600">{formatDate(s.updated_at)}</span>
                        {loadingSession === s.id && (
                          <span className="text-[10px] text-brand-text block mt-1">Loading…</span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        )}

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-y-auto">
          {/* Input area */}
          <div className={`px-6 transition-all duration-500 ${hasStarted ? 'pt-6 pb-4' : 'pt-16 pb-8'}`}>
            <div className="mx-auto max-w-2xl">
              {!hasStarted && (
                <div className="text-center mb-6">
                  <h1 className="text-2xl font-semibold tracking-tight mb-2">New diligence run</h1>
                  <p className="text-sm text-zinc-400">
                    Describe your thesis. ap13 runs market, economics, rules, competition, distribution, community, and
                    customer tracks in one coordinated diligence pass.
                  </p>
                </div>
              )}

              <textarea
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.metaKey && handleRun()}
                placeholder="Describe your business idea… e.g. 'A Slack plugin that surfaces past decisions inline so remote teams stop re-litigating old choices.'"
                rows={hasStarted ? 2 : 4}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-brand resize-none transition-all"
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
                    onClick={() => { setPipeline(INITIAL_STATE); setIdea(''); setSessionId(null); sessionIdRef.current = null }}
                    className="text-xs text-zinc-500 hover:text-white transition-colors"
                  >
                    ← New idea
                  </button>
                )}
                <div className={hasStarted ? '' : 'w-full flex justify-end'}>
                  <button
                    onClick={handleRun}
                    disabled={!idea.trim() || running}
                    className="inline-flex items-center gap-2 bg-brand hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed text-on-brand text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
                  >
                    {running ? (
                      <>
                        <span className="w-2 h-2 rounded-full bg-white/70 animate-pulse" />
                        Running…
                      </>
                    ) : (
                      'Run diligence ↗'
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
      </div>
    </div>
  )
}
