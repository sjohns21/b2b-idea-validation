import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { PLANNER_SYSTEM_PROMPT } from '@/lib/prompts'
import type { PlannerOutput } from '@/lib/types'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

function stripFences(text: string): string {
  return text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```\s*$/i, '').trim()
}

export async function POST(req: NextRequest) {
  try {
    const { idea } = await req.json() as { idea: string }

    if (!idea?.trim()) {
      return NextResponse.json({ error: 'idea is required' }, { status: 400 })
    }

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: PLANNER_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: idea.trim() }],
    })

    const text = message.content.find((b) => b.type === 'text')?.text ?? ''
    const output = JSON.parse(stripFences(text)) as PlannerOutput

    return NextResponse.json(output)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[planner]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
