import { NextRequest, NextResponse } from 'next/server'

const protectedPrefixes = ['/dashboard']
const authPrefixes = ['/sign-in', '/sign-up']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hasSession = Boolean(request.cookies.get('insforge_access_token')?.value)

  if (protectedPrefixes.some((p) => pathname.startsWith(p)) && !hasSession) {
    const url = request.nextUrl.clone()
    url.pathname = '/sign-in'
    url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }

  if (authPrefixes.some((p) => pathname.startsWith(p)) && hasSession) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon\\.ico).*)'],
}
