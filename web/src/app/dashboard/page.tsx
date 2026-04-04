import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/insforge'
import IdeaValidator from '@/components/IdeaValidator'

export default async function DashboardPage() {
  const user = await getServerUser()
  if (!user) redirect('/sign-in')

  return <IdeaValidator userEmail={user.email} />
}
