import type { PlannerResult } from '@/lib/planner/types'
import { executorModel, insforgeCompletionText } from './ai'
import {
  buildLensUserMessage,
  buildOrchestratorUserMessage,
  EXECUTOR_ORCHESTRATOR_SYSTEM,
  lensSystemPrompt,
} from './prompts'
import { parseLensJson, parseOrchestratorTabs } from './parse'
import type { ExecutorResearchBundle, OrchestratorTab, ResearchLensOutput } from './types'

async function runSingleLens(idea: string, planner: PlannerResult, tab: OrchestratorTab): Promise<ResearchLensOutput> {
  const model = executorModel()
  const raw = await insforgeCompletionText({
    model,
    temperature: 0.42,
    messages: [
      { role: 'system', content: lensSystemPrompt(tab.kind) },
      { role: 'user', content: buildLensUserMessage(idea, planner, tab) },
    ],
  })
  const parsed = parseLensJson(raw, tab)
  return {
    id: tab.id,
    label: tab.label,
    kind: tab.kind,
    ...parsed,
  }
}

export async function runExecutorResearchParallel(idea: string, planner: PlannerResult): Promise<ExecutorResearchBundle> {
  const trimmed = idea.trim()
  if (!trimmed) throw new Error('Idea required for research.')

  const model = executorModel()

  const orchRaw = await insforgeCompletionText({
    model,
    temperature: 0.25,
    messages: [
      { role: 'system', content: EXECUTOR_ORCHESTRATOR_SYSTEM },
      { role: 'user', content: buildOrchestratorUserMessage(trimmed, planner) },
    ],
  })

  const tabs = parseOrchestratorTabs(orchRaw)

  const settled = await Promise.allSettled(tabs.map((tab) => runSingleLens(trimmed, planner, tab)))

  const results: ResearchLensOutput[] = settled.map((r, i) => {
    const tab = tabs[i]
    if (r.status === 'fulfilled') return r.value
    const msg = r.reason instanceof Error ? r.reason.message : 'Lens failed.'
    return {
      id: tab.id,
      label: tab.label,
      kind: tab.kind,
      status: 'error',
      statusDot: 'red',
      summary: msg,
      signals: [],
      chart: null,
      competitors: [],
      errorMessage: msg,
    }
  })

  return { tabs: results }
}
