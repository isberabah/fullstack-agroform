import { createFileRoute, redirect } from '@tanstack/react-router'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/app-sidebar'
import { Outlet } from '@tanstack/react-router'
import { getAuthSession } from '@/data/authAction'

export const Route = createFileRoute('/dashboard/')({
  // Le loader s'exécute AVANT l'affichage des pages enfants
  loader: async () => {
    const { user } = await getAuthSession()

    // Protection globale : si pas de user, retour au login
    if (!user) {
      throw redirect({ to: '/login' })
    }

    return { user }
  },
  component: DashboardLayout,
})

function DashboardLayout() {
  const { user } = Route.useLoaderData() // Données de session Better-Auth

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <main className="flex-1 overflow-y-auto">
        <header className="flex h-14 items-center gap-4 border-b bg-background px-6">
          <SidebarTrigger />
          <div className="text-sm font-medium border-l pl-4 border-muted">
            Portail Crédit Agricole -{' '}
            {user.wilaya ? `Wilaya ${user.wilaya}` : 'Administration'}
          </div>
        </header>
        <div className="p-4 md:p-8">
          <Outlet />{' '}
          {/* Les pages enfants (dsa, badr, demande) s'affichent ici */}
        </div>
      </main>
    </SidebarProvider>
  )
}
