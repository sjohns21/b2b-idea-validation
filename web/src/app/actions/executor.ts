'use server'

import { runExecutorResearchParallel } from '@/lib/executor/run-parallel'
import type { ExecutorResearchBundle } from '@/lib/executor/types'
import type { PlannerResult } from '@/lib/planner/types'

export type ExecutorActionState = { ok: true; data: ExecutorResearchBundle } | { ok: false; error: string }

function hintForNetworkError(message: string): string {
  if (!/fetch failed|ECONNREFUSED|ENOTFOUND|network request failed/i.test(message)) {
    return message
  }
  const target = process.env.NEXT_PUBLIC_INSFORGE_URL ?? 'your InsForge URL'
  return `${message} Check InsForge URL and that the API is reachable. Currently: ${target}`
}

export async function runExecutorResearchAction(idea: string, planner: PlannerResult): Promise<ExecutorActionState> {
  try {
    const data = await runExecutorResearchParallel(idea, planner)
    return { ok: true, data }
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Executor research failed.'
    return { ok: false, error: hintForNetworkError(message) }
  }
}
