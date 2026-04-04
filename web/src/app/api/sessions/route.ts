import { NextRequest, NextResponse } from 'next/server'
import { getServerUserWithToken } from '@/lib/insforge'

export async function GET() {
  const auth = await getServerUserWithToken()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { client, user } = auth
  const { data, error } = await client.database
    .from('sessions')
    .select('id, idea, title, verdict, created_at, updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(50)

  if (error) return NextResponse.json({ error: String(error) }, { status: 500 })
  return NextResponse.json(data ?? [])
}

export async function POST(req: NextRequest) {
  const auth = await getServerUserWithToken()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { client, user } = auth
  const body = await req.json()
  const { idea, pipeline_state, verdict } = body as {
    idea: string
    pipeline_state: Record<string, unknown>
    verdict?: string | null
  }

  const title = idea.trim().slice(0, 80)

  const { data, error } = await client.database
    .from('sessions')
    .insert([{
      user_id: user.id,
      idea: idea.trim(),
      title,
      pipeline_state,
      verdict: verdict ?? null,
    }])
    .select('id')

  if (error) return NextResponse.json({ error: String(error) }, { status: 500 })
  return NextResponse.json({ id: (data as Array<{ id: string }>)[0].id })
}
