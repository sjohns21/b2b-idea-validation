import { NextRequest, NextResponse } from 'next/server'
import { getServerUserWithToken } from '@/lib/insforge'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getServerUserWithToken()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { client, user } = auth
  const { data, error } = await client.database
    .from('sessions')
    .select()
    .eq('id', id)
    .eq('user_id', user.id)
    .limit(1)

  if (error) return NextResponse.json({ error: String(error) }, { status: 500 })
  if (!data || (data as unknown[]).length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json((data as unknown[])[0])
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getServerUserWithToken()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { client, user } = auth
  const body = await req.json()
  const { pipeline_state, verdict } = body as {
    pipeline_state: Record<string, unknown>
    verdict?: string | null
  }

  const { error } = await client.database
    .from('sessions')
    .update({
      pipeline_state,
      verdict: verdict ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: String(error) }, { status: 500 })
  return NextResponse.json({ ok: true })
}
