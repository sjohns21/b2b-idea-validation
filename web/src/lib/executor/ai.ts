import { InsForgeError } from '@insforge/sdk'
import { createServerClient } from '@/lib/insforge'

export function messageText(content: unknown): string {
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

export async function insforgeCompletionText(params: {
  model: string
  temperature?: number
  messages: { role: 'system' | 'user'; content: string }[]
}): Promise<string> {
  const insforge = createServerClient()
  let completion: unknown
  try {
    completion = await insforge.ai.chat.completions.create({
      model: params.model,
      temperature: params.temperature ?? 0.4,
      messages: params.messages,
    })
  } catch (e) {
    if (e instanceof InsForgeError) throw new Error(e.message)
    throw e
  }
  const choices = (completion as { choices?: { message?: { content?: unknown } }[] })?.choices
  const raw = messageText(choices?.[0]?.message?.content)
  if (!raw.trim()) throw new Error('Empty model response.')
  return raw
}

export const DEFAULT_AI_MODEL = 'openai/gpt-4o-mini'

export function executorModel(): string {
  return (
    process.env.INSFORGE_EXECUTOR_MODEL?.trim() ||
    process.env.INSFORGE_PLANNER_MODEL?.trim() ||
    DEFAULT_AI_MODEL
  )
}
