import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Search,
  Landmark,
  FileText,
  UserCircle,
  LogOut,
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { Link, useNavigate } from '@tanstack/react-router'
import { authClient } from '@/lib/auth-client' // Votre client Better-Auth

// Menus configurés par Rôle
const NAVIGATION = {
  DEMANDEUR: [
    {
      title: 'Tableau de Bord',
      url: 'http://localhost:3000/dashboard/demandeur',
      icon: LayoutDashboard,
    },
    {
      title: 'Nouvelle Demande',
      url: '/dashboard/demandes/nouvelle',
      icon: PlusCircle,
    },
    { title: 'Mes Suivis', url: '/dashboard/demandeur/', icon: ClipboardList },
  ],
  AGENT_DSA: [
    { title: 'Dossiers Wilaya', url: '/dashboard/dsa', icon: Search },
    {
      title: 'Constats Terrain',
      url: '/dashboard/dsa?statut=DEPOT_DSA',
      icon: FileText,
    },
  ],
  AGENT_BNEDER: [
    { title: 'Dossiers Wilaya', url: '/dashboard/bneder', icon: Search },
    {
      title: 'Constats Terrain',
      url: '/dashboard/bneder?statut=DEPOT_BNEDER',
      icon: FileText,
    },
  ],
  AGENT_BADR: [
    { title: 'Portefeuille Banque', url: '/dashboard/badr', icon: Landmark },
    {
      title: 'Études en cours',
      url: '/dashboard/badr?statut=TRANSFERE_BADR',
      icon: ClipboardList,
    },
  ],
}

export function AppSidebar({ user }: { user: any }) {
  const navigate = useNavigate()
  const role = user?.typeRole as keyof typeof NAVIGATION
  const menuItems = NAVIGATION[role] || []

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-sidebar">
      <SidebarHeader className="p-4 border-b">
        <div className="flex items-center gap-3  group-data-[collapsible=icon]:justify-center">
          <div className="bg-primary p-1.5 rounded-lg">
            <Landmark className="size-5 text-white" />
          </div>
          <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden ">
            <span className="font-bold text-sm">MADR Algérie</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
              Portail Crédits
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <Link
                      to={item.url}
                      activeProps={{
                        className: 'bg-primary/10 text-primary font-medium',
                      }}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 p-2 group-data-[collapsible=icon]:hidden">
              <UserCircle className="size-8 text-muted-foreground" />
              <div className="flex flex-col truncate">
                <span className="text-sm font-medium">{user?.name}</span>
                <span className="text-[10px] text-muted-foreground">
                  Wilaya {user?.wilaya}
                </span>
                <div className="text-[10px] text-muted-foreground">
                  {user?.typeRole}
                </div>
              </div>
            </div>
            <SidebarMenuButton
              className="mt-2 text-destructive hover:bg-destructive/10"
              onClick={async () => {
                await authClient.signOut()
                navigate({ to: '/login' })
              }}
            >
              <LogOut className="size-4" />
              <span>Déconnexion</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
