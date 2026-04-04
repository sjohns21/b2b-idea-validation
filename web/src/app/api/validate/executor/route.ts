import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { EXECUTOR_SYSTEM_PROMPT } from '@/lib/prompts'
import type {
  TrackName,
  MarketTrack,
  EconomicsTrack,
  RulesTrack,
  CompetitionTrack,
  DistributionTrack,
  CommunityTrack,
  CustomersTrack,
} from '@/lib/types'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

function stripFences(text: string): string {
  return text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```\s*$/i, '').trim()
}

interface ExecutorResponse {
  summary: string
  signals: { label: string; value: number; color: 'green' | 'amber' | 'red' | 'blue' }[]
  sources?: { title: string; url: string; snippet?: string }[]
  trackData: Record<string, unknown>
}

function mapToTrack(track: TrackName, raw: ExecutorResponse) {
  const { summary, signals, sources, trackData } = raw
  switch (track) {
    case 'market':
      return { summary, signals, sources, chartData: trackData.chartData } as MarketTrack
    case 'economics':
      return { summary, signals, sources, chartData: trackData.chartData } as EconomicsTrack
    case 'rules':
      return { summary, signals, sources, overallScore: trackData.overallScore, regulations: trackData.regulations } as RulesTrack
    case 'competition':
      return { summary, signals, sources, competitors: trackData.competitors, yourRadar: trackData.yourRadar } as CompetitionTrack
    case 'distribution':
      return { summary, signals, sources, overallScore: trackData.overallScore, channels: trackData.channels } as DistributionTrack
    case 'community':
      return { summary, signals, sources, platforms: trackData.platforms } as CommunityTrack
    case 'customers':
      return { summary, signals, sources, channels: trackData.channels } as CustomersTrack
  }
}

// Run the agentic loop for web_search: Claude may produce tool_use blocks before a final text reply
async function runWithSearch(userMessage: string): Promise<string> {
  const messages: Anthropic.MessageParam[] = [{ role: 'user', content: userMessage }]

  for (let i = 0; i < 8; i++) {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: EXECUTOR_SYSTEM_PROMPT,
      tools: [{ type: 'web_search_20250305' as const, name: 'web_search' }],
      messages,
    })

    const text = response.content.find((b) => b.type === 'text')?.text
    if (response.stop_reason === 'end_turn' && text) return text

    if (response.stop_reason === 'tool_use') {
      // Append assistant turn then add tool results
      messages.push({ role: 'assistant', content: response.content })
      const toolResults: Anthropic.ToolResultBlockParam[] = response.content
        .filter((b): b is Anthropic.ToolUseBlock => b.type === 'tool_use')
        .map((b) => ({ type: 'tool_result' as const, tool_use_id: b.id, content: '[]' }))
      messages.push({ role: 'user', content: toolResults })
      continue
    }

    // end_turn with no text — return whatever text we have
    if (text) return text
    throw new Error(`Unexpected stop_reason: ${response.stop_reason}`)
  }

  throw new Error('Executor loop exceeded max iterations')
}

export async function POST(req: NextRequest) {
  try {
    const { idea, track, question } = await req.json() as {
      idea: string
      track: TrackName
      question: string
    }

    if (!idea?.trim() || !track || !question?.trim()) {
      return NextResponse.json({ error: 'idea, track, and question are required' }, { status: 400 })
    }

    const userMessage = `Business idea: ${idea.trim()}\n\nTrack: ${track}\n\nResearch question: ${question.trim()}`

    const text = await runWithSearch(userMessage)
    const raw = JSON.parse(stripFences(text)) as ExecutorResponse
    const output = mapToTrack(track, raw)

    return NextResponse.json(output)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[executor]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
