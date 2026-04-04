import { NextRequest, NextResponse } from 'next/server'
import { SYNTHESISER_SYSTEM_PROMPT } from '@/lib/prompts'
import type { PlannerOutput, ExecutorOutput, SynthesiserOutput } from '@/lib/types'
import { validateInsforgeChat } from '@/lib/validate-insforge-ai'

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
    const text = await validateInsforgeChat({
      system: SYNTHESISER_SYSTEM_PROMPT,
      user: brief,
      temperature: 0.35,
    })

    const output = JSON.parse(stripFences(text)) as SynthesiserOutput

    return NextResponse.json(output)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[synthesiser]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
