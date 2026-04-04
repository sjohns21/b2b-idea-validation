import type { Metadata } from 'next'
import { Geist, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const ap13Mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-ap13-mono',
  weight: ['500', '600'],
})

export const metadata: Metadata = {
  title: 'ap13 — Idea diligence before you build',
  description:
    'ap13 delivers full-coverage market, economics, competitive, and customer research so founders stress-test ideas with evidence—not optimism.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${ap13Mono.variable} h-full`}>
      <body className="min-h-full bg-zinc-950 text-white antialiased selection:bg-brand/25 selection:text-white">
        {children}
      </body>
    </html>
  )
}
