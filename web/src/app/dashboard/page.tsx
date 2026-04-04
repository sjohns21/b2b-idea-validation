import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/insforge'
import { signOutAction } from '@/lib/actions'

export default async function DashboardPage() {
  const user = await getServerUser()
  if (!user) redirect('/sign-in')

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-zinc-800 px-6 h-16 flex items-center justify-between">
        <span className="font-semibold tracking-tight">ValidateAI</span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-zinc-400">{user.email}</span>
          <form action={signOutAction}>
            <button
              type="submit"
              className="text-sm text-zinc-400 hover:text-white border border-zinc-800 hover:border-zinc-600 px-3 py-1.5 rounded-lg transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-6">🚀</div>
          <h1 className="text-3xl font-bold mb-3">
            Welcome{user.profile?.name ? `, ${user.profile.name.split(' ')[0]}` : ''}
          </h1>
          <p className="text-zinc-400 leading-relaxed">
            Your AI validation agent is being set up. Soon you&apos;ll be able to describe
            your business idea and get full market discovery, user personas, and early
            customer outreach — all automated.
          </p>
          <div className="mt-8 inline-flex items-center gap-2 text-xs text-violet-400 border border-violet-500/30 bg-violet-500/10 px-4 py-2 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            Agent coming soon
          </div>
        </div>
      </main>
    </div>
  )
}
