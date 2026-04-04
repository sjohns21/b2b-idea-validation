'use server'

import { runPlannerWithInsforge } from '@/lib/planner/run'
import type { PlannerResult } from '@/lib/planner/types'

export type PlannerActionState =
  | { ok: true; data: PlannerResult }
  | { ok: false; error: string }

function hintForNetworkError(message: string): string {
  if (!/fetch failed|ECONNREFUSED|ENOTFOUND|network request failed/i.test(message)) {
    return message
  }
  const target = process.env.NEXT_PUBLIC_INSFORGE_URL ?? 'your InsForge URL'
  return `${message} Start InsForge locally, or point NEXT_PUBLIC_INSFORGE_URL at a reachable API (try http://127.0.0.1:7130 if localhost fails from the server). Currently: ${target}`
}

export async function runPlannerAction(idea: string): Promise<PlannerActionState> {
  try {
    const data = await runPlannerWithInsforge(idea)
    return { ok: true, data }
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Planner failed.'
    return { ok: false, error: hintForNetworkError(message) }
  }
}
