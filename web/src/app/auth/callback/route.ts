import { NextRequest, NextResponse } from 'next/server'
import { createServerClient, setAuthCookies, consumePkceVerifier } from '@/lib/insforge'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('insforge_code')

  if (!code) {
    return NextResponse.redirect(new URL('/sign-in?error=oauth_failed', origin))
  }

  const codeVerifier = await consumePkceVerifier()
  const insforge = createServerClient()
  const { data, error } = await insforge.auth.exchangeOAuthCode(code, codeVerifier)

  if (error || !data?.accessToken || !data?.refreshToken) {
    return NextResponse.redirect(new URL('/sign-in?error=oauth_failed', origin))
  }

  await setAuthCookies(data.accessToken, data.refreshToken)
  return NextResponse.redirect(new URL('/dashboard', origin))
}
