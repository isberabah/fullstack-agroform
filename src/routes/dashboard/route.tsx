import { createFileRoute, Link, redirect, useLocation } from '@tanstack/react-router'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'

import { data, getBreadcrumbData } from '@/lib/listes'
import { ModeToggle } from '@/lib/theme/mode-toggle'

import { Outlet } from '@tanstack/react-router'
import { getAuthSession } from '@/data/authAction'
import { AppSidebar } from '@/components/app-sidebar'

export const Route = createFileRoute('/dashboard')({
  // Le loader s'exécute AVANT l'affichage des pages enfants
  loader: async () => {
    const { user } = await getAuthSession()

    // Protection globale : si pas de user, retour au login
    if (!user) {
      throw redirect({ to: '/login' })
    }

    return { user }
  },
  component: rootLayout,
})

function rootLayout() {
  const { user } = Route.useLoaderData() // Données de session Better-Auth
  const location = useLocation() // Pour récupérer le chemin actuel et générer le breadcrumb dynamique
  const breadcrumb = getBreadcrumbData(location.pathname, data.navMain)

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 justify-between">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />

            <div>
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink href="/dashboard">
                      Tableau de bord
                    </BreadcrumbLink>
                  </BreadcrumbItem>

                  {/* Si on trouve un parent (ex: Gestion DSA), on l'affiche */}
                  {breadcrumb?.parentTitle && (
                    <>
                      <BreadcrumbSeparator className="hidden md:block" />
                      <BreadcrumbItem className="hidden md:block">
                        <Link to={breadcrumb.parentTitleUrl || ''}>
                          <span className="font-medium">
                            {breadcrumb.parentTitle}
                          </span>
                        </Link>
                      </BreadcrumbItem>
                    </>
                  )}

                  {/* Affichage du titre final (ex: Nouveaux Dossiers) */}
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      <Link to={breadcrumb?.childTitleUrl || ''}>
                        {breadcrumb?.childTitle ||
                          location.pathname.split('/').pop()}
                      </Link>
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </div>
          <div className="px-4 py-4">
            <ModeToggle />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="bg-muted/50 min-h-screen flex-1 rounded-xl md:min-h-min">
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
