'use client'

import { useActionState, useTransition } from 'react'
import Link from 'next/link'
import BrandLogo from '@/components/BrandLogo'
import { signUpAction, verifyEmailAction, resendVerificationAction, initiateOAuthAction } from '@/lib/actions'

type State = Awaited<ReturnType<typeof signUpAction>>

function GitHubIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  )
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.615 24 12.255 24z" />
      <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z" />
      <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.64 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  )
}

export default function SignUpPage() {
  const [signUpState, signUpDispatch, isSignUpPending] = useActionState(signUpAction, null)
  const [verifyState, verifyDispatch, isVerifyPending] = useActionState(verifyEmailAction, null)
  const [resendState, resendDispatch, isResendPending] = useActionState(resendVerificationAction, null)
  const [isOAuthPending, startOAuth] = useTransition()

  const verifiedEmail =
    signUpState && 'requireVerification' in signUpState && signUpState.requireVerification
      ? signUpState.email
      : null

  function handleOAuth(provider: string) {
    startOAuth(async () => {
      await initiateOAuthAction(provider)
    })
  }

  if (verifiedEmail) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="text-3xl mb-3">📬</div>
            <h1 className="text-2xl font-bold">Check your email</h1>
            <p className="text-zinc-400 text-sm mt-2">
              We sent a 6-digit code to <span className="text-white font-medium">{verifiedEmail}</span>
            </p>
          </div>

          <form action={verifyDispatch} className="space-y-4">
            <input type="hidden" name="email" value={verifiedEmail} />
            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-zinc-300 mb-1.5">
                Verification code
              </label>
              <input
                id="otp"
                name="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                required
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:border-brand text-center text-xl tracking-widest"
              />
            </div>

            {verifyState && !verifyState.success && (
              <p className="text-sm text-red-400">{verifyState.error}</p>
            )}

            <button
              type="submit"
              disabled={isVerifyPending}
              className="w-full bg-brand hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed text-on-brand font-semibold py-2.5 rounded-xl transition-colors"
            >
              {isVerifyPending ? 'Verifying…' : 'Verify email'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <form action={resendDispatch} className="inline">
              <input type="hidden" name="email" value={verifiedEmail} />
              <button
                type="submit"
                disabled={isResendPending}
                className="text-sm text-zinc-400 hover:text-white disabled:opacity-50 transition-colors"
              >
                {isResendPending ? 'Sending…' : "Didn't get it? Resend"}
              </button>
            </form>
            {resendState?.success && (
              <p className="text-xs text-green-400 mt-1">Code resent!</p>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex justify-center">
            <BrandLogo size="md" />
          </div>
          <h1 className="text-2xl font-bold mt-6">Create your account</h1>
          <p className="text-zinc-400 text-sm mt-1">Start running idea diligence with ap13.</p>
        </div>

        {/* OAuth buttons */}
        <div className="space-y-2.5 mb-6">
          <button
            type="button"
            onClick={() => handleOAuth('google')}
            disabled={isOAuthPending}
            className="w-full flex items-center justify-center gap-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
          >
            <GoogleIcon />
            Continue with Google
          </button>
          <button
            type="button"
            onClick={() => handleOAuth('github')}
            disabled={isOAuthPending}
            className="w-full flex items-center justify-center gap-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
          >
            <GitHubIcon />
            Continue with GitHub
          </button>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-zinc-800" />
          <span className="text-xs text-zinc-500">or</span>
          <div className="flex-1 h-px bg-zinc-800" />
        </div>

        <form action={signUpDispatch} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-zinc-300 mb-1.5">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Jane Doe"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-1.5">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="jane@startup.com"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-zinc-300 mb-1.5">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              placeholder="Min. 6 characters"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:border-brand"
            />
          </div>

          {signUpState && !signUpState.success && (
            <p className="text-sm text-red-400">{signUpState.error}</p>
          )}

          <button
            type="submit"
            disabled={isSignUpPending}
            className="w-full bg-brand hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed text-on-brand font-semibold py-2.5 rounded-xl transition-colors"
          >
            {isSignUpPending ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-sm text-zinc-500 mt-6">
          Already have an account?{' '}
          <Link href="/sign-in" className="text-brand-text hover:text-brand transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
