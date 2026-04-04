import { createClient, InsForgeError } from '@insforge/sdk'
import { getInsforgeBaseUrl } from '@/lib/insforge'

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

function validationModel(): string {
  return process.env.INSFORGE_VALIDATION_MODEL?.trim() || DEFAULT_MODEL
}

export async function validateInsforgeChat(params: {
  system: string
  user: string
  temperature?: number
  /** When true, asks InsForge gateway for web-backed context (if configured). */
  webSearch?: boolean
}): Promise<string> {
  if (!process.env.INSFORGE_ANON_KEY?.trim()) {
    throw new Error(
      'INSFORGE_ANON_KEY is not set. Add your InsForge project key (ik_…) to web/.env.local.',
    )
  }

  const timeoutMs = Math.max(30_000, Number(process.env.INSFORGE_AI_TIMEOUT_MS) || 120_000)
  const insforge = createClient({
    baseUrl: getInsforgeBaseUrl(),
    anonKey: process.env.INSFORGE_ANON_KEY!,
    isServerMode: true,
    timeout: timeoutMs,
  })
  const model = validationModel()

  let completion: unknown
  try {
    completion = await insforge.ai.chat.completions.create({
      model,
      temperature: params.temperature ?? 0.35,
      messages: [
        { role: 'system', content: params.system },
        { role: 'user', content: params.user },
      ],
      ...(params.webSearch ? { webSearch: { enabled: true, maxResults: 8 } } : {}),
    })
  } catch (e) {
    if (e instanceof InsForgeError) throw new Error(e.message)
    throw e
  }

  const choices = (completion as { choices?: { message?: { content?: unknown } }[] })?.choices
  const raw = messageText(choices?.[0]?.message?.content)
  if (!raw.trim()) throw new Error('Empty response from InsForge AI.')
  return raw
}
