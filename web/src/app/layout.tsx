import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })

export const metadata: Metadata = {
  title: 'ValidateAI — Validate your business idea with AI',
  description:
    'AI-powered market research and customer discovery for startup founders. Assess market relevance, identify potential users, and find early customers through Reddit and niche communities.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full`}>
      <body className="min-h-full bg-zinc-950 text-white antialiased">{children}</body>
    </html>
  )
}
