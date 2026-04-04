import { InsForgeError } from '@insforge/sdk'
import { createServerClient } from '@/lib/insforge'
import { buildPlannerUserMessage, PLANNER_SYSTEM_PROMPT } from './prompt'
import { parsePlannerJson } from './parse'
import type { PlannerResult } from './types'

function messageText(content: unknown): string {
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (part && typeof part === 'object' && 'type' in part && (part as { type: string }).type === 'text') {
          return String((part as { text?: string }).text ?? '')
        }
        return ''
      })
      .join('')
  }
  return ''
}

const DEFAULT_MODEL = 'openai/gpt-4o-mini'

export async function runPlannerWithInsforge(idea: string): Promise<PlannerResult> {
  const trimmed = idea.trim()
  if (!trimmed) throw new Error('Describe your idea first.')

  const model = process.env.INSFORGE_PLANNER_MODEL?.trim() || DEFAULT_MODEL
  const insforge = createServerClient()

  let completion: unknown
  try {
    completion = await insforge.ai.chat.completions.create({
      model,
      temperature: 0.35,
      messages: [
        { role: 'system', content: PLANNER_SYSTEM_PROMPT },
        { role: 'user', content: buildPlannerUserMessage(trimmed) },
      ],
    })
  } catch (e) {
    if (e instanceof InsForgeError) throw new Error(e.message)
    throw e
  }

  const choices = (completion as { choices?: { message?: { content?: unknown } }[] })?.choices
  const raw = messageText(choices?.[0]?.message?.content)
  if (!raw.trim()) throw new Error('Empty response from planner.')

  return parsePlannerJson(raw)
}
