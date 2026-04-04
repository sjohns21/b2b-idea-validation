import { NextRequest, NextResponse } from 'next/server'
import { PLANNER_SYSTEM_PROMPT } from '@/lib/prompts'
import type { PlannerOutput } from '@/lib/types'
import { validateInsforgeChat } from '@/lib/validate-insforge-ai'

function stripFences(text: string): string {
  return text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```\s*$/i, '').trim()
}

export async function POST(req: NextRequest) {
  try {
    const { idea } = await req.json() as { idea: string }

    if (!idea?.trim()) {
      return NextResponse.json({ error: 'idea is required' }, { status: 400 })
    }

    const text = await validateInsforgeChat({
      system: PLANNER_SYSTEM_PROMPT,
      user: idea.trim(),
      temperature: 0.3,
    })

    const output = JSON.parse(stripFences(text)) as PlannerOutput

    return NextResponse.json(output)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[planner]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
