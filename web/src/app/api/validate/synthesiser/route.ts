import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { SYNTHESISER_SYSTEM_PROMPT } from '@/lib/prompts'
import type { PlannerOutput, ExecutorOutput, SynthesiserOutput } from '@/lib/types'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

function stripFences(text: string): string {
  return text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```\s*$/i, '').trim()
}

export async function POST(req: NextRequest) {
  const { idea, planner, executor } = await req.json() as {
    idea: string
    planner: PlannerOutput
    executor: ExecutorOutput
  }

  if (!idea?.trim() || !planner || !executor) {
    return NextResponse.json({ error: 'idea, planner, and executor are required' }, { status: 400 })
  }

  const brief = [
    `Business idea: ${idea.trim()}`,
    '',
    '## Planner classification',
    JSON.stringify(planner, null, 2),
    '',
    '## Executor track summaries',
    JSON.stringify(executor, null, 2),
  ].join('\n')

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: SYNTHESISER_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: brief }],
    })

    const text = message.content.find((b) => b.type === 'text')?.text ?? ''
    const output = JSON.parse(stripFences(text)) as SynthesiserOutput

    return NextResponse.json(output)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[synthesiser]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
