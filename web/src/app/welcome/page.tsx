import Link from 'next/link'

const features = [
  {
    icon: '📊',
    title: 'Market Relevance Score',
    description: 'Get an instant signal on how large and underserved your target market really is.',
  },
  {
    icon: '🎯',
    title: 'User Persona Discovery',
    description: 'AI identifies your most likely early adopters — with jobs, pain points, and where they hang out online.',
  },
  {
    icon: '🤖',
    title: 'Community Outreach',
    description: 'The agent posts to relevant Reddit threads, HN, and niche forums to surface real interest from real people.',
  },
  {
    icon: '🔍',
    title: 'Competitive Landscape',
    description: "Map out who's already solving this problem and where the gaps are.",
  },
  {
    icon: '💬',
    title: 'Simulated Customer Interviews',
    description: 'AI roleplays as your ideal customer so you can stress-test your value proposition before talking to anyone.',
  },
  {
    icon: '📋',
    title: 'Validation Report',
    description: 'A concise report with a go/no-go signal, key risks, and next steps you can act on immediately.',
  },
]

const steps = [
  {
    number: '01',
    title: 'Describe your idea',
    description: "Tell the agent what you're building and who it's for. Takes under 60 seconds.",
  },
  {
    number: '02',
    title: 'AI runs the discovery',
    description: 'Market sizing, persona mapping, competitor analysis, and community signal — all automated.',
  },
  {
    number: '03',
    title: 'Get early customers',
    description: 'The agent identifies and reaches out to potential customers through Reddit and niche communities.',
  },
]

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-full">
      {/* Navbar */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
          <span className="font-semibold text-lg tracking-tight">ValidateAI</span>
          <nav className="hidden md:flex items-center gap-8 text-sm text-zinc-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">How it works</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/sign-in"
              className="text-sm text-zinc-400 hover:text-white transition-colors px-3 py-1.5"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="text-sm bg-violet-600 hover:bg-violet-500 text-white px-4 py-1.5 rounded-lg transition-colors font-medium"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="pt-40 pb-28 px-6 text-center">
          <div className="mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-violet-400 border border-violet-500/30 bg-violet-500/10 px-3 py-1 rounded-full mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
              AI-Powered Idea Validation
            </span>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-tight mb-6">
              Validate your idea{' '}
              <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                before you build
              </span>
            </h1>
            <p className="text-lg text-zinc-400 leading-relaxed mb-10 max-w-xl mx-auto">
              Our AI agent handles early market discovery and customer discovery — so you can stop guessing
              and start building something people actually want.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/sign-up"
                className="inline-flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold px-7 py-3 rounded-xl transition-colors text-sm"
              >
                Validate your business idea
                <span aria-hidden="true">→</span>
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center text-sm text-zinc-400 hover:text-white border border-zinc-800 hover:border-zinc-600 px-7 py-3 rounded-xl transition-colors"
              >
                See how it works
              </a>
            </div>
          </div>
        </section>

        {/* Social proof bar */}
        <section className="border-y border-zinc-800/60 py-6 px-6">
          <div className="mx-auto max-w-4xl grid grid-cols-3 gap-6 text-center">
            {[
              { stat: '500+', label: 'Ideas validated' },
              { stat: '3×', label: 'Faster than manual research' },
              { stat: '< 5 min', label: 'Time to first insight' },
            ].map(({ stat, label }) => (
              <div key={label}>
                <p className="text-2xl font-bold text-white">{stat}</p>
                <p className="text-xs text-zinc-500 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Problem */}
        <section className="py-24 px-6">
          <div className="mx-auto max-w-5xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Most startups fail because they build something nobody wants
              </h2>
              <p className="text-zinc-400 max-w-xl mx-auto">
                Founders spend months writing code before talking to a single customer. By then, it&apos;s too late.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  title: 'Blind market research',
                  body: 'Googling market size reports takes days and rarely tells you if real people will pay.',
                },
                {
                  title: 'Guessing who your users are',
                  body: "Without a clear customer profile, you're building for everyone — which means building for no one.",
                },
                {
                  title: 'Slow, manual outreach',
                  body: 'Finding and contacting potential customers through communities is tedious and time-consuming.',
                },
              ].map(({ title, body }) => (
                <div key={title} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                  <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
                    <span className="text-red-400 text-sm">✕</span>
                  </div>
                  <h3 className="font-semibold mb-2">{title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-24 px-6 bg-zinc-900/40">
          <div className="mx-auto max-w-5xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">How it works</h2>
              <p className="text-zinc-400">Three steps from idea to validated opportunity.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {steps.map((step) => (
                <div key={step.number}>
                  <span className="text-5xl font-black text-zinc-800 select-none">{step.number}</span>
                  <div className="mt-3">
                    <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-24 px-6">
          <div className="mx-auto max-w-5xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to validate fast</h2>
              <p className="text-zinc-400">The agent runs the whole discovery process for you.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 hover:border-zinc-700 transition-colors"
                >
                  <span className="text-2xl mb-4 block">{f.icon}</span>
                  <h3 className="font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="bg-gradient-to-br from-violet-600/20 to-indigo-600/20 border border-violet-500/20 rounded-3xl p-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to validate your idea?</h2>
              <p className="text-zinc-400 mb-8">
                Join hundreds of founders who validated faster and built with confidence.
              </p>
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors"
              >
                Get started for free
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800 py-8 px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-semibold text-sm">ValidateAI</span>
          <p className="text-xs text-zinc-500">© {new Date().getFullYear()} ValidateAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
