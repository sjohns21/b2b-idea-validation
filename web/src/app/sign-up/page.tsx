'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import BrandLogo from '@/components/BrandLogo'
import { initiateOAuthAction } from '@/lib/actions'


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
  const [isOAuthPending, startOAuth] = useTransition()

  function handleOAuth(provider: string) {
    startOAuth(async () => {
      await initiateOAuthAction(provider)
    })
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

        <button
          type="button"
          onClick={() => handleOAuth('google')}
          disabled={isOAuthPending}
          className="w-full flex items-center justify-center gap-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
        >
          <GoogleIcon />
          {isOAuthPending ? 'Redirecting…' : 'Continue with Google'}
        </button>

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
