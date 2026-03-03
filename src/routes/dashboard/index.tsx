import { createFileRoute, redirect } from '@tanstack/react-router'
import { authClient } from '@/lib/auth-client'

export const Route = createFileRoute('/dashboard/')({
  loader: async () => {
    // 1. Récupération de la session
    const { data: session } = await authClient.getSession()

    // 2. Si pas de session, redirection vers login
    if (!session) {
      throw redirect({ to: '/login' })
    }

    // 3. Redirection directe selon le rôle (Type-safe)
    const role = session.user.typeRole

    if (role === 'DEMANDEUR') {
      throw redirect({ to: '/dashboard/demandeur' })
    }

    if (role === 'AGENT_DSA') {
      throw redirect({ to: '/dashboard/dsa' })
    }

    if (role === 'AGENT_BADR') {
      throw redirect({ to: '/dashboard/badr' })
    }

    // Si ADMIN ou autre, on laisse passer vers le composant par défaut
    return session
  },
  component: DashboardRedirector,
})

function DashboardRedirector() {
  // Ce composant ne sera rendu que pour les ADMINS ou si aucune redirection n'a eu lieu
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Administration Centrale</h1>
      <p className="text-muted-foreground">
        Vue globale du Ministère de l'Agriculture.
      </p>
    </div>
  )
}
