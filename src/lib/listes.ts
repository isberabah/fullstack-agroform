import {
  BookOpen,
  Bot,
  Frame,
  LifeBuoy,
  Map,
  PieChart,
  Send,
  Settings2,
  SquareTerminal,
} from 'lucide-react'

export const data = {
  user: {
    name: 'shadcn',
    email: 'm@example.com',
    avatar: '/avatars/shadcn.jpg',
  },
  navMain: [
    {
      title: 'Demandes',
      url: '/dashboard/demandes/',
      icon: SquareTerminal,
      isActive: true,
      items: [
        {
          title: 'Nouvelle Demande',
          url: '/dashboard/demandes/nouvelle',
        },
        {
          title: 'Mes Demandes',
          url: '/dashboard/demandeur/mes-demandes',
        },
        {
          title: 'Documents Requis',
          url: '/dashboard/demandes/documents',
        },
        {
          title: 'Status des Demandes',
          url: '/dashboard/demandes/suivi',
        },
      ],
    },
    {
      title: 'Gestion DSA',
      url: '/dashboard/dsa/',
      icon: Bot,
      items: [
        {
          title: 'Nouveaux Dossiers',
          url: '/dashboard/dsa/',
        },
        {
          title: 'Demandes en Attente',
          url: '/dashboard/dsa/',
        },
        {
          title: 'Expertises BNEDER',
          url: '/dashboard/dsa/',
        },

        {
          title: 'Transmis à la BADR',
          url: '/dashboard/dsa/archives',
        },
        ,
        {
          title: 'Statistiques Wilaya',
          url: '/dashboard/dsa/stats-wilaya',
        },
      ],
    },
    {
      title: 'BADR',
      url: '#',
      icon: BookOpen,
      items: [
        {
          title: 'Introduction',
          url: '#',
        },
        {
          title: 'Get Started',
          url: '#',
        },
        {
          title: 'Tutorials',
          url: '#',
        },
        {
          title: 'Changelog',
          url: '#',
        },
      ],
    },
    {
      title: 'Settings',
      url: '#',
      icon: Settings2,
      items: [
        {
          title: 'General',
          url: '#',
        },
        {
          title: 'Team',
          url: '#',
        },
        {
          title: 'Billing',
          url: '#',
        },
        {
          title: 'Limits',
          url: '#',
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: 'Support',
      url: '#',
      icon: LifeBuoy,
    },
    {
      title: 'Feedback',
      url: '#',
      icon: Send,
    },
  ],
  projects: [
    {
      name: 'Design Engineering',
      url: '#',
      icon: Frame,
    },
    {
      name: 'Sales & Marketing',
      url: '#',
      icon: PieChart,
    },
    {
      name: 'Travel',
      url: '#',
      icon: Map,
    },
  ],
}

export const getBreadcrumbData = (
  path: string,
  navigation: typeof data.navMain,
) => {
  for (const group of navigation) {
    // Vérifie dans les sous-items
    const subItem = group.items?.find((item) => item?.url === path)
    if (subItem)
      return {
        parentTitle: group.title,
        parentTitleUrl: group.url,
        childTitle: subItem.title,
        childTitleUrl: subItem.url,
      }
  }
  return null // Retourne null si aucune correspondance n'est trouvée
}
