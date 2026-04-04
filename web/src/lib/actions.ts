'use server'

import { redirect } from 'next/navigation'
import {
  createServerClient,
  getInsforgeBaseUrl,
  setAuthCookies,
  clearAuthCookies,
  setPkceVerifier,
} from './insforge'

type ActionResult = { success: false; error: string } | { success: true; requireVerification: true; email: string } | { success: true }

function appBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '')
}

function friendlyAuthError(message: string): string {
  if (
    /fetch failed|ECONNREFUSED|ENOTFOUND|Network request failed|Failed to fetch/i.test(message)
  ) {
    return (
      `Cannot reach InsForge at ${getInsforgeBaseUrl()}. ` +
      'Run the InsForge backend (local default port 7130), set NEXT_PUBLIC_INSFORGE_URL and INSFORGE_ANON_KEY in web/.env.local, ' +
      'then restart Next.js. See web/.env.example.'
    )
  }
  return message
}

export async function signUpAction(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  const name = String(formData.get('name') ?? '').trim()

  const insforge = createServerClient()
  const { data, error } = await insforge.auth.signUp({
    email,
    password,
    name,
    redirectTo: `${appBaseUrl()}/sign-in`,
  })

  if (error) return { success: false, error: friendlyAuthError(error.message) }

  if (data?.requireEmailVerification) {
    return { success: true, requireVerification: true, email }
  }

  if (data?.accessToken && data?.refreshToken) {
    await setAuthCookies(data.accessToken, data.refreshToken)
    redirect('/dashboard')
  }

  return { success: false, error: 'Unexpected sign-up response.' }
}

export async function verifyEmailAction(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const email = String(formData.get('email') ?? '').trim()
  const otp = String(formData.get('otp') ?? '').trim()

  const insforge = createServerClient()
  const { data, error } = await insforge.auth.verifyEmail({ email, otp })

  if (error)
    return {
      success: false,
      error:
        error.statusCode === 400 ? 'Invalid or expired code. Try again.' : friendlyAuthError(error.message),
    }

  if (data?.accessToken && data?.refreshToken) {
    await setAuthCookies(data.accessToken, data.refreshToken)
    redirect('/dashboard')
  }

  return { success: false, error: 'Verification failed.' }
}

export async function resendVerificationAction(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const email = String(formData.get('email') ?? '').trim()
  const insforge = createServerClient()
  try {
    await insforge.auth.resendVerificationEmail({
      email,
      redirectTo: `${appBaseUrl()}/sign-in`,
    })
    return { success: true }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to resend.'
    return { success: false, error: friendlyAuthError(msg) }
  }
}

export async function signInAction(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')

  const insforge = createServerClient()
  const { data, error } = await insforge.auth.signInWithPassword({ email, password })

  if (error) {
    if (error.statusCode === 403) {
      return { success: false, error: 'Please verify your email before signing in.' }
    }
    return { success: false, error: friendlyAuthError(error.message) }
  }

  if (!data?.accessToken || !data?.refreshToken) {
    return { success: false, error: 'Sign in failed.' }
  }

  await setAuthCookies(data.accessToken, data.refreshToken)
  redirect('/dashboard')
}

export async function initiateOAuthAction(provider: string) {
  const insforge = createServerClient()
  const { data, error } = await insforge.auth.signInWithOAuth({
    provider,
    skipBrowserRedirect: true,
    redirectTo: `${appBaseUrl()}/auth/callback`,
  })

  if (error || !data?.url) {
    return {
      success: false as const,
      error: error ? friendlyAuthError(error.message) : 'OAuth unavailable.',
    }
  }

  if (data.codeVerifier) {
    await setPkceVerifier(data.codeVerifier)
  }

  redirect(data.url)
}

export async function signOutAction() {
  await clearAuthCookies()
  redirect('/')
}
