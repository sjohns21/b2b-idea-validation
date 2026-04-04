'use server'

import { redirect } from 'next/navigation'
import {
  createServerClient,
  setAuthCookies,
  clearAuthCookies,
  setPkceVerifier,
} from './insforge'

type ActionResult = { success: false; error: string } | { success: true; requireVerification: true; email: string } | { success: true }

export async function signUpAction(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  const name = String(formData.get('name') ?? '').trim()

  const insforge = createServerClient()
  const { data, error } = await insforge.auth.signUp({
    email,
    password,
    name,
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/sign-in`,
  })

  if (error) return { success: false, error: error.message }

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

  if (error) return { success: false, error: error.statusCode === 400 ? 'Invalid or expired code. Try again.' : error.message }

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
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/sign-in`,
    })
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to resend.' }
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
    return { success: false, error: error.message }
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
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
  })

  if (error || !data?.url) {
    return { success: false as const, error: error?.message ?? 'OAuth unavailable.' }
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
