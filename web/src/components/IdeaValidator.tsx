'use client'

import { useState, useTransition, useEffect, useCallback, useRef } from 'react'
import type {
  PipelineState, TrackName, PlannerOutput, ExecutorOutput, SynthesiserOutput, ValidationIteration,
} from '@/lib/types'
import { EXAMPLE_IDEAS } from '@/lib/demo'
import { signOutAction } from '@/lib/actions'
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

interface LegacySessionData {
  planner?: PlannerOutput
  executor?: ExecutorOutput
  synthesiser?: SynthesiserOutput
}

interface SessionFull {
  id: string
  idea: string
  pipeline_state: LegacySessionData | { iterations: ValidationIteration[] }
}

// ─── helpers ─────────────────────────────────────────────────────────────────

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

/** Build the idea string passed to planner/executor when refining */
function buildRefinedIdea(originalIdea: string, refinement: string, prev: SynthesiserOutput): string {
  return `Original idea: ${originalIdea}

Previous analysis summary:
Verdict: ${prev.verdict}
Reason: ${prev.verdict_reason}
Key risks: ${prev.risks.join(' | ')}
Key unknowns: ${prev.unknowns.join(' | ')}

Refinement / new direction to explore: ${refinement}

Re-evaluate the idea with this refinement in mind. Build on the previous findings where still valid, but update your analysis to reflect the new direction.`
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

type ChatMessage =
  | { kind: 'user-thesis'; text: string }
  | { kind: 'user-refinement'; text: string }
  | { kind: 'assistant'; verdict: SynthesiserOutput['verdict']; reason: string }
  | { kind: 'assistant-loading' }

function buildChatMessages(
  hasStarted: boolean,
  idea: string,
  iterations: ValidationIteration[],
): ChatMessage[] {
  const out: ChatMessage[] = []
  if (hasStarted && idea.trim()) {
    out.push({ kind: 'user-thesis', text: idea.trim() })
  }
  for (const iter of iterations) {
    if (iter.refinement?.trim()) {
      out.push({ kind: 'user-refinement', text: iter.refinement.trim() })
    }
    if (iter.synthesiser) {
      out.push({
        kind: 'assistant',
        verdict: iter.synthesiser.verdict,
        reason: iter.synthesiser.verdict_reason,
      })
    }
  }
  return out
}

function verdictAccent(verdict: SynthesiserOutput['verdict']) {
  if (verdict === 'GO') return 'text-green-400 border-green-500/25 bg-green-500/10'
  if (verdict === 'NO-GO') return 'text-red-400 border-red-500/25 bg-red-500/10'
  return 'text-amber-400 border-amber-500/25 bg-amber-500/10'
}

// ─── component ───────────────────────────────────────────────────────────────

export default function IdeaValidator({ userEmail }: { userEmail?: string }) {
  const [idea, setIdea] = useState('')
  const [pipeline, setPipeline] = useState<PipelineState>(INITIAL_STATE)
  const [, startTransition] = useTransition()
  const [running, setRunning] = useState(false)

  // Iteration history
  const [iterations, setIterations] = useState<ValidationIteration[]>([])
  const [activeIteration, setActiveIteration] = useState<number | null>(null) // null = live view
  const [refinement, setRefinement] = useState('')
  const [pendingRefinement, setPendingRefinement] = useState<string | null>(null)

  // Session persistence
  const [sessionId, setSessionId] = useState<string | null>(null)
  const sessionIdRef = useRef<string | null>(null)
  const iterationsRef = useRef<ValidationIteration[]>([])
  const chatEndRef = useRef<HTMLDivElement>(null)
  const [sessions, setSessions] = useState<SessionMeta[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loadingSession, setLoadingSession] = useState<string | null>(null)

  // Keep refs in sync
  useEffect(() => { sessionIdRef.current = sessionId }, [sessionId])
  useEffect(() => { iterationsRef.current = iterations }, [iterations])

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/sessions')
      if (res.ok) setSessions(await res.json())
    } catch { /* ignore */ }
  }, [])

  useEffect(() => { fetchSessions() }, [fetchSessions])

  // ── session persistence helpers ──────────────────────────────────────────

  async function createSession(ideaText: string, firstIteration: ValidationIteration): Promise<string | null> {
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idea: ideaText,
          pipeline_state: { iterations: [firstIteration] },
          verdict: firstIteration.synthesiser?.verdict ?? null,
        }),
      })
      if (res.ok) return ((await res.json()) as { id: string }).id
    } catch { /* ignore */ }
    return null
  }

  async function updateSession(id: string, updatedIterations: ValidationIteration[], verdict?: string | null) {
    try {
      await patch(`/api/sessions/${id}`, {
        pipeline_state: { iterations: updatedIterations },
        verdict: verdict ?? null,
      })
    } catch { /* ignore */ }
  }

  // ── load a session from the sidebar ─────────────────────────────────────

  async function loadSession(session: SessionMeta) {
    setLoadingSession(session.id)
    try {
      const res = await fetch(`/api/sessions/${session.id}`)
      if (!res.ok) return
      const full: SessionFull = await res.json()
      const state = full.pipeline_state

      let iters: ValidationIteration[]

      if ('iterations' in state && Array.isArray(state.iterations) && state.iterations.length > 0) {
        iters = state.iterations
      } else {
        // Legacy single-run format
        const legacy = state as LegacySessionData
        if (!legacy.planner) return
        iters = [{
          refinement: null,
          planner: legacy.planner,
          executor: legacy.executor ?? {},
          synthesiser: legacy.synthesiser ?? null,
          createdAt: full.pipeline_state as unknown as string ?? new Date().toISOString(),
        }]
      }

      const latest = iters[iters.length - 1]

      setIdea(full.idea)
      setSessionId(full.id)
      sessionIdRef.current = full.id
      setIterations(iters)
      iterationsRef.current = iters
      setActiveIteration(null) // show live (= latest)
      setPipeline({
        plannerStatus: latest.planner ? 'done' : 'idle',
        plannerOutput: latest.planner ?? null,
        trackStatuses: Object.fromEntries(
          TRACK_NAMES.map((t) => [t, latest.executor?.[t] ? 'done' : 'idle'])
        ) as PipelineState['trackStatuses'],
        executorOutput: latest.executor ?? {},
        synthesiserStatus: latest.synthesiser ? 'done' : 'idle',
        synthesiserOutput: latest.synthesiser ?? null,
        error: null,
      })
      setSidebarOpen(false)
      setPendingRefinement(null)
    } catch { /* ignore */ }
    setLoadingSession(null)
  }

  // ── core pipeline runner ─────────────────────────────────────────────────

  async function runValidation(ideaText: string, refinementText: string | null, prevSynth: SynthesiserOutput | null) {
    const effectiveIdea = refinementText && prevSynth
      ? buildRefinedIdea(ideaText, refinementText, prevSynth)
      : ideaText

    // Stage 1 — Planner
    setPipeline((s) => ({ ...s, plannerStatus: 'loading' }))

    let planner: PlannerOutput
    try {
      planner = await post<PlannerOutput>('/api/validate/planner', { idea: effectiveIdea }, 30_000)
      setPipeline((s) => ({ ...s, plannerStatus: 'done', plannerOutput: planner }))
    } catch (err) {
      setPipeline((s) => ({ ...s, plannerStatus: 'error', error: err instanceof Error ? err.message : 'Planner failed' }))
      return
    }

    // Stage 2 — Executor
    setPipeline((s) => ({
      ...s,
      trackStatuses: Object.fromEntries(TRACK_NAMES.map((t) => [t, 'loading'])) as PipelineState['trackStatuses'],
    }))

    const trackResults = await Promise.allSettled(
      TRACK_NAMES.map(async (track) => {
        const data = await post('/api/validate/executor', { idea: effectiveIdea, track, question: planner.questions[track] }, 90_000)
        setPipeline((s) => ({
          ...s,
          trackStatuses: { ...s.trackStatuses, [track]: 'done' },
          executorOutput: { ...s.executorOutput, [track]: data },
        }))
        return data
      }),
    )

    TRACK_NAMES.forEach((track, i) => {
      if (trackResults[i].status === 'rejected') {
        setPipeline((s) => ({ ...s, trackStatuses: { ...s.trackStatuses, [track]: 'error' } }))
      }
    })

    const executorOutput: ExecutorOutput = {}
    TRACK_NAMES.forEach((track, i) => {
      const result = trackResults[i]
      if (result.status === 'fulfilled') (executorOutput as Record<string, unknown>)[track] = result.value
    })

    // Stage 3 — Synthesiser
    setPipeline((s) => ({ ...s, synthesiserStatus: 'loading' }))

    let synth: SynthesiserOutput | null = null
    try {
      synth = await post<SynthesiserOutput>('/api/validate/synthesiser', { idea: effectiveIdea, planner, executor: executorOutput }, 60_000)
      setPipeline((s) => ({ ...s, synthesiserStatus: 'done', synthesiserOutput: synth }))
    } catch (err) {
      setPipeline((s) => ({ ...s, synthesiserStatus: 'error', error: err instanceof Error ? err.message : 'Synthesiser failed' }))
    }

    // Save iteration
    const newIteration: ValidationIteration = {
      refinement: refinementText,
      planner,
      executor: executorOutput,
      synthesiser: synth,
      createdAt: new Date().toISOString(),
    }

    const newIterations = [...iterationsRef.current, newIteration]
    setIterations(newIterations)
    iterationsRef.current = newIterations
    setActiveIteration(null) // stay on live view

    if (!sessionIdRef.current) {
      // First run — create session
      const id = await createSession(ideaText, newIteration)
      setSessionId(id)
      sessionIdRef.current = id
    } else {
      await updateSession(sessionIdRef.current, newIterations, synth?.verdict ?? null)
    }
    fetchSessions()
  }

  function handleRun() {
    if (!idea.trim() || running) return
    setRunning(true)
    setPendingRefinement(null)
    setSessionId(null)
    sessionIdRef.current = null
    setIterations([])
    iterationsRef.current = []
    setActiveIteration(null)
    setPipeline(INITIAL_STATE)
    setRefinement('')
    startTransition(() => {
      runValidation(idea.trim(), null, null).finally(() => setRunning(false))
    })
  }

  function handleRefine() {
    if (!refinement.trim() || running) return
    const latestSynth = iterations[iterations.length - 1]?.synthesiser ?? null
    const text = refinement.trim()
    setPendingRefinement(text)
    setRunning(true)
    setActiveIteration(null)
    setPipeline(INITIAL_STATE)
    setRefinement('')
    startTransition(() => {
      runValidation(idea.trim(), text, latestSynth).finally(() => {
        setRunning(false)
        setPendingRefinement(null)
      })
    })
  }

  // ── derived display state ────────────────────────────────────────────────

  // When user selects a past iteration, show its frozen state instead of live pipeline
  const displayPipeline: PipelineState = activeIteration !== null
    ? (() => {
        const iter = iterations[activeIteration]
        return {
          plannerStatus: 'done',
          plannerOutput: iter.planner,
          trackStatuses: Object.fromEntries(TRACK_NAMES.map((t) => [t, iter.executor?.[t] ? 'done' : 'idle'])) as PipelineState['trackStatuses'],
          executorOutput: iter.executor,
          synthesiserStatus: iter.synthesiser ? 'done' : 'idle',
          synthesiserOutput: iter.synthesiser,
          error: null,
        }
      })()
    : pipeline

  const hasStarted = displayPipeline.plannerStatus !== 'idle'
  const latestSynthesisDone = iterations.length > 0 && iterations[iterations.length - 1].synthesiser !== null
  const viewingLatest = activeIteration === null
  const showRefinement = latestSynthesisDone && viewingLatest && !running
  const committedToRun = iterations.length > 0 || pipeline.plannerStatus !== 'idle'

  const chatMessages: ChatMessage[] = (() => {
    const base = buildChatMessages(committedToRun && !!idea.trim(), idea, iterations)
    const out = [...base]
    if (pendingRefinement?.trim()) {
      out.push({ kind: 'user-refinement', text: pendingRefinement.trim() })
    }
    if (running && viewingLatest) {
      out.push({ kind: 'assistant-loading' })
    }
    return out
  })()

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [chatMessages.length, running, pendingRefinement, idea, iterations.length])

  function resetWorkspace() {
    setPipeline(INITIAL_STATE)
    setIdea('')
    setSessionId(null)
    sessionIdRef.current = null
    setIterations([])
    iterationsRef.current = []
    setActiveIteration(null)
    setRefinement('')
    setPendingRefinement(null)
  }

  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 h-16 flex items-center justify-between shrink-0">
        <BrandLogo size="md" href="/" />
        <div className="flex items-center gap-4">
          {userEmail && <span className="text-xs text-zinc-500 hidden sm:block">{userEmail}</span>}
          <button
            onClick={() => { setSidebarOpen((o) => !o); if (!sidebarOpen) fetchSessions() }}
            className="text-xs text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-500 px-3 py-1.5 rounded-lg transition-colors"
          >
            Sessions {sessions.length > 0 && <span className="text-zinc-500">({sessions.length})</span>}
          </button>
          <form action={signOutAction}>
            <button type="submit" className="text-xs text-zinc-500 hover:text-white transition-colors">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Sessions sidebar */}
        {sidebarOpen && (
          <aside className="w-72 shrink-0 border-r border-zinc-800 overflow-y-auto bg-zinc-950 min-h-0">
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

        {/* Thread (left) + results (right) — min-h-0 so right scroll does not stretch left past viewport */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row">
          <aside className="flex min-h-0 w-full flex-col border-b border-zinc-800 bg-zinc-950 max-h-[42vh] md:max-h-none md:h-full md:w-[380px] md:max-w-[42vw] md:shrink-0 md:self-stretch md:border-b-0 md:border-r">
            <div className="px-4 py-3 border-b border-zinc-800 flex items-start justify-between gap-2 shrink-0">
              <div>
                <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Diligence thread</p>
                <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
                  Thesis and follow-ups; each reply reruns the full stack with context.
                </p>
              </div>
              {committedToRun && (
                <button
                  type="button"
                  onClick={resetWorkspace}
                  className="text-[11px] text-zinc-500 hover:text-white shrink-0"
                >
                  New idea
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0">
              {!committedToRun && (
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Describe your thesis below, then run diligence. You will see each verdict here, and you can keep the
                  conversation going with refinements.
                </p>
              )}
              {chatMessages.map((msg, i) => {
                if (msg.kind === 'user-thesis') {
                  return (
                    <div key={`m-${i}-thesis`} className="flex justify-end">
                      <div className="max-w-[min(100%,20rem)] rounded-2xl rounded-br-md bg-zinc-800 border border-zinc-700 px-3.5 py-2.5">
                        <p className="text-[10px] uppercase tracking-wide text-zinc-500 mb-1">Thesis</p>
                        <p className="text-sm text-zinc-100 leading-snug whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  )
                }
                if (msg.kind === 'user-refinement') {
                  return (
                    <div key={`m-${i}-ref`} className="flex justify-end">
                      <div className="max-w-[min(100%,20rem)] rounded-2xl rounded-br-md bg-zinc-800 border border-brand-ring/40 px-3.5 py-2.5">
                        <p className="text-[10px] uppercase tracking-wide text-brand-text/90 mb-1">Refinement</p>
                        <p className="text-sm text-zinc-100 leading-snug whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  )
                }
                if (msg.kind === 'assistant') {
                  return (
                    <div key={`m-${i}-asst`} className="flex justify-start">
                      <div
                        className={`max-w-[min(100%,22rem)] rounded-2xl rounded-bl-md border px-3.5 py-2.5 ${verdictAccent(msg.verdict)}`}
                      >
                        <p className="text-[10px] uppercase tracking-wide opacity-90 mb-1">
                          ap13 · {msg.verdict}
                        </p>
                        <p className="text-sm text-zinc-100 leading-snug">{msg.reason}</p>
                      </div>
                    </div>
                  )
                }
                return (
                  <div key={`m-${i}-load`} className="flex justify-start">
                    <div className="rounded-2xl rounded-bl-md border border-zinc-700 bg-zinc-900/80 px-3.5 py-2.5 text-sm text-zinc-500 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-brand animate-pulse shrink-0" />
                      Running diligence…
                    </div>
                  </div>
                )
              })}
              <div ref={chatEndRef} className="h-px shrink-0" aria-hidden />
            </div>

            <div className="sticky bottom-0 z-10 shrink-0 border-t border-zinc-800 bg-zinc-950 p-4 shadow-[0_-12px_32px_rgba(0,0,0,0.45)] space-y-3 md:static md:shadow-none">
              {!committedToRun ? (
                <>
                  <textarea
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && e.metaKey && handleRun()}
                    placeholder="Describe your business idea… e.g. 'A Slack plugin that surfaces past decisions inline so remote teams stop re-litigating old choices.'"
                    rows={4}
                    disabled={running}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-brand resize-none transition-all disabled:opacity-50"
                  />
                  <div className="flex flex-wrap gap-2">
                    {EXAMPLE_IDEAS.map((ex) => (
                      <button
                        key={ex.label}
                        type="button"
                        onClick={() => setIdea(ex.idea)}
                        className="text-xs text-zinc-400 hover:text-white border border-zinc-800 hover:border-zinc-600 px-2.5 py-1 rounded-full transition-colors"
                      >
                        {ex.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleRun}
                    disabled={!idea.trim() || running}
                    className="w-full inline-flex items-center justify-center gap-2 bg-brand hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed text-on-brand text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
                  >
                    {running && iterations.length === 0 ? (
                      <>
                        <span className="w-2 h-2 rounded-full bg-white/70 animate-pulse" />
                        Running…
                      </>
                    ) : (
                      <>
                        Run diligence
                        <span aria-hidden="true">↗</span>
                      </>
                    )}
                  </button>
                </>
              ) : showRefinement ? (
                <>
                  <p className="text-xs font-medium text-zinc-300">Refine this analysis</p>
                  <p className="text-[11px] text-zinc-500 leading-snug">
                    New direction, constraint, or assumption — the full pipeline reruns with prior context.
                  </p>
                  <textarea
                    value={refinement}
                    onChange={(e) => setRefinement(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && e.metaKey && handleRefine()}
                    placeholder="e.g. 'What if we targeted SMBs only?' or 'Assume we have a $1M seed budget.'"
                    rows={3}
                    disabled={running}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-brand resize-none disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={handleRefine}
                    disabled={!refinement.trim() || running}
                    className="w-full inline-flex items-center justify-center gap-2 bg-brand hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed text-on-brand text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
                  >
                    {running ? (
                      <>
                        <span className="w-2 h-2 rounded-full bg-white/70 animate-pulse" />
                        Refining…
                      </>
                    ) : (
                      <>
                        Send refinement
                        <span aria-hidden="true">↺</span>
                      </>
                    )}
                  </button>
                </>
              ) : running ? (
                <p className="text-xs text-zinc-500">Diligence in progress — watch the thread and results.</p>
              ) : !viewingLatest ? (
                <p className="text-xs text-zinc-500">
                  Viewing an earlier round — use &ldquo;jump to latest&rdquo; on the right to continue the thread.
                </p>
              ) : (
                <p className="text-xs text-zinc-500">When this run completes, you can send another refinement here.</p>
              )}
            </div>
          </aside>

          <div className="flex-1 flex flex-col overflow-y-auto min-h-0">
            {!committedToRun && (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <p className="text-sm font-medium text-zinc-400 mb-1">Results workspace</p>
                <p className="text-xs text-zinc-600 max-w-xs leading-relaxed">
                  Planner, seven research tracks, and synthesis will show here after your first run.
                </p>
              </div>
            )}
            {hasStarted && (
              <div className="flex-1 px-4 sm:px-6 py-6 pb-12">
                <div className="mx-auto max-w-4xl space-y-5">
                  {iterations.length > 1 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-zinc-500">Iterations:</span>
                      {iterations.map((iter, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setActiveIteration(i === iterations.length - 1 ? null : i)}
                          className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                            (i === iterations.length - 1 && viewingLatest) || activeIteration === i
                              ? 'border-brand bg-brand-muted text-brand-text'
                              : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'
                          }`}
                        >
                          v{i + 1}
                          {iter.refinement && <span className="ml-1 opacity-60">↺</span>}
                        </button>
                      ))}
                      {!viewingLatest && (
                        <span className="text-[10px] text-zinc-600 ml-1">
                          Viewing v{activeIteration! + 1} —{' '}
                          <button
                            type="button"
                            onClick={() => setActiveIteration(null)}
                            className="text-brand-text hover:text-brand"
                          >
                            jump to latest
                          </button>
                        </span>
                      )}
                    </div>
                  )}

                  {displayPipeline.plannerStatus === 'loading' && (
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex items-center gap-2 text-sm text-zinc-500">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      Classifying idea…
                    </div>
                  )}
                  {displayPipeline.plannerStatus === 'error' && (
                    <div className="bg-zinc-900 border border-red-500/30 rounded-2xl p-6 text-sm text-red-400">
                      Could not classify idea. {displayPipeline.error}
                    </div>
                  )}
                  {displayPipeline.plannerStatus === 'done' && displayPipeline.plannerOutput && (
                    <PlannerCard output={displayPipeline.plannerOutput} />
                  )}

                  {Object.values(displayPipeline.trackStatuses).some((s) => s !== 'idle') && (
                    <ExecutorCard output={displayPipeline.executorOutput} statuses={displayPipeline.trackStatuses} />
                  )}

                  {displayPipeline.synthesiserStatus === 'loading' && (
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex items-center gap-2 text-sm text-zinc-500">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      Synthesising results…
                    </div>
                  )}
                  {displayPipeline.synthesiserStatus === 'error' && (
                    <div className="bg-zinc-900 border border-red-500/30 rounded-2xl p-6 text-sm text-red-400">
                      Could not synthesise results. {displayPipeline.error}
                    </div>
                  )}
                  {displayPipeline.synthesiserStatus === 'done' && displayPipeline.synthesiserOutput && (
                    <SynthesiserCard output={displayPipeline.synthesiserOutput} />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
