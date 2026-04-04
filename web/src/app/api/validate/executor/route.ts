import { NextRequest, NextResponse } from 'next/server'
import { EXECUTOR_SYSTEM_PROMPT } from '@/lib/prompts'
import type { TrackName } from '@/lib/types'
import { mapExecutorJsonToTrack } from '@/lib/executor-map'
import { validateInsforgeChat } from '@/lib/validate-insforge-ai'

function stripFences(text: string): string {
  return text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```\s*$/i, '').trim()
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

    const userMessage = [
      `Business idea: ${idea.trim()}`,
      '',
      `Track: ${track}`,
      '',
      `Research question: ${question.trim()}`,
      '',
      `Respond with one JSON object with keys "summary", "signals" (array of 4), "sources" (array of { title, url, snippet? } — use real URLs when grounded; else []), and "trackData".`,
      `The "trackData" object MUST follow the schema for the "${track}" track only (e.g. community → trackData.platforms as an array of { platform, strength, note }).`,
      `Do not omit "trackData" or use the wrong shape for this track.`,
    ].join('\n')

    let text: string
    try {
      text = await validateInsforgeChat({
        system: EXECUTOR_SYSTEM_PROMPT,
        user: userMessage,
        temperature: 0.4,
        webSearch: true,
      })
    } catch (first) {
      console.warn('[executor] webSearch path failed, retrying without web search:', first)
      text = await validateInsforgeChat({
        system: EXECUTOR_SYSTEM_PROMPT,
        user: userMessage,
        temperature: 0.4,
        webSearch: false,
      })
    }

    const parsed = JSON.parse(stripFences(text))
    const output = mapExecutorJsonToTrack(track, parsed)

    return NextResponse.json(output)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[executor]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
