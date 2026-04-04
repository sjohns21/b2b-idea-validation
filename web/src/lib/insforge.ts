import { createClient } from '@insforge/sdk'
import { cookies } from 'next/headers'

/** Single source of truth: `NEXT_PUBLIC_INSFORGE_URL` in `web/.env.local` (no trailing slash). */
export function getInsforgeBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_INSFORGE_URL?.trim()
  if (!raw) {
    throw new Error(
      'NEXT_PUBLIC_INSFORGE_URL is missing. Set it in web/.env.local (e.g. https://55e7ng49.us-west.insforge.app).',
    )
  }
  return raw.replace(/\/+$/, '')
}

export function createServerClient(accessToken?: string) {
  return createClient({
    baseUrl: getInsforgeBaseUrl(),
    anonKey: process.env.INSFORGE_ANON_KEY!,
    isServerMode: true,
    edgeFunctionToken: accessToken,
  })
}

const ACCESS_COOKIE = 'insforge_access_token'
const REFRESH_COOKIE = 'insforge_refresh_token'
const CODE_VERIFIER_COOKIE = 'insforge_pkce_verifier'

const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
}

export async function setAuthCookies(accessToken: string, refreshToken: string) {
  const store = await cookies()
  store.set(ACCESS_COOKIE, accessToken, { ...cookieBase, maxAge: 60 * 15 })
  store.set(REFRESH_COOKIE, refreshToken, { ...cookieBase, maxAge: 60 * 60 * 24 * 7 })
}

export async function clearAuthCookies() {
  const store = await cookies()
  store.delete(ACCESS_COOKIE)
  store.delete(REFRESH_COOKIE)
}

export async function setPkceVerifier(verifier: string) {
  const store = await cookies()
  store.set(CODE_VERIFIER_COOKIE, verifier, { ...cookieBase, maxAge: 60 * 10 })
}

export async function consumePkceVerifier(): Promise<string | undefined> {
  const store = await cookies()
  const value = store.get(CODE_VERIFIER_COOKIE)?.value
  store.delete(CODE_VERIFIER_COOKIE)
  return value
}

export async function getAccessToken(): Promise<string | null> {
  const store = await cookies()
  return store.get(ACCESS_COOKIE)?.value ?? null
}

export async function getServerUser() {
  const accessToken = await getAccessToken()
  if (!accessToken) return null
  const insforge = createServerClient(accessToken)
  const { data, error } = await insforge.auth.getCurrentUser()
  if (error || !data?.user) return null
  return data.user
}

export async function getServerUserWithToken() {
  const accessToken = await getAccessToken()
  if (!accessToken) return null
  const insforge = createServerClient(accessToken)
  const { data, error } = await insforge.auth.getCurrentUser()
  if (error || !data?.user) return null
  return { user: data.user, accessToken, client: insforge }
}
