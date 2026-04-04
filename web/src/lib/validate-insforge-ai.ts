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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isRetriableInsforgeFailure(e: unknown): boolean {
  if (e instanceof InsForgeError) {
    if (e.statusCode === 429) return true
    if (e.statusCode >= 500 && e.statusCode <= 599) return true
  }
  const msg = e instanceof Error ? e.message : String(e)
  return /fetch failed|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|network|aborted|socket|timed?\s*out/i.test(msg)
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

  const maxAttempts = Math.max(1, Math.min(8, Number(process.env.INSFORGE_AI_MAX_ATTEMPTS) || 4))
  const baseDelayMs = Math.max(300, Number(process.env.INSFORGE_AI_RETRY_DELAY_MS) || 900)

  let completion: unknown
  let lastError: unknown
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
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
      lastError = undefined
      break
    } catch (e) {
      lastError = e
      const retriable = isRetriableInsforgeFailure(e)
      if (!retriable || attempt === maxAttempts) {
        if (e instanceof InsForgeError) throw new Error(e.message)
        throw e
      }
      const delay = Math.round(baseDelayMs * 2 ** (attempt - 1) + Math.random() * 250)
      console.warn(
        `[validate-insforge-ai] attempt ${attempt}/${maxAttempts} failed (${e instanceof Error ? e.message : String(e)}), retrying in ${delay}ms`,
      )
      await sleep(delay)
    }
  }

  if (lastError !== undefined && completion === undefined) {
    if (lastError instanceof InsForgeError) throw new Error(lastError.message)
    throw lastError
  }

  const choices = (completion as { choices?: { message?: { content?: unknown } }[] })?.choices
  const raw = messageText(choices?.[0]?.message?.content)
  if (!raw.trim()) throw new Error('Empty response from InsForge AI.')
  return raw
}
