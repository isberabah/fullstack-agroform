// components/dashboard/dsa-sidebar.tsx
import {
  LayoutDashboard,
  FileSearch,
  ClipboardCheck,
  CheckSquare,
  Settings,
  LogOut,
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'

const menuItems = [
  {
    title: "Vue d'ensemble",
    url: '/dashboard/dsa',
    icon: LayoutDashboard,
  },
  {
    title: 'Constats à faire',
    url: '/dashboard/dsa?statut=DEPOT_DSA', // Filtrage par query param
    icon: FileSearch,
    badge: 'Nouveau',
  },
  {
    title: 'Dossiers validés',
    url: '/dashboard/dsa?statut=TRANSFERE_BADR',
    icon: ClipboardCheck,
  },
  {
    title: 'Archives Wilaya',
    url: '/dashboard/dsa/archives',
    icon: CheckSquare,
  },
]

export function DSASidebar() {
  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Direction Agricole (DSA)</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <Link to={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                      {item.badge && (
                        <span className="ml-auto text-[10px] bg-blue-100 text-blue-700 px-1.5 rounded-full font-bold">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {/* Bas de la sidebar avec profil */}
      <SidebarFooter>
        <Button variant="ghost" className="w-full justify-start text-red-500">
          <LogOut className="mr-2 size-4" /> Déconnexion
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}
