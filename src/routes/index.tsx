import { SunIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

import { NavMenu } from '@/components/nav-menu'
import { NavigationSheet } from '@/components/navigation-sheet'
import { Link } from '@tanstack/react-router'

import { getUserSession } from '@/data/getUserSission'
import { createFileRoute } from '@tanstack/react-router'
import { ModeToggle } from '@/lib/theme/mode-toggle'

export const Route = createFileRoute('/')({
  loader: async () => {
    const session = await getUserSession()
    return session
  },
  component: App,
})

function App() {
  const session = Route.useLoaderData()

  return (
    <nav className="h-16 border-b bg-background">
      <div className="mx-auto flex h-full max-w-(--breakpoint-xl) items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-12">
          {/* <Logo /> */}

          <p className="text-2xl font-medium">AgroForm</p>

          {/* Desktop Menu */}
          <NavMenu className="hidden md:block" />
        </div>

        <div className="flex items-center gap-3">
          {session ? (
            <Link to="/dashboard">
              <Button className="hidden sm:inline-flex" variant="outline">
                Tableu de bord
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button className="hidden sm:inline-flex" variant="outline">
                  Connection
                </Button>
              </Link>
              <Link to="/signup">
                <Button>Créer un compte</Button>
              </Link>
            </>
          )}

          <Button size="icon" variant="outline" asChild>
            <ModeToggle />
          </Button>

          {/* Mobile Menu */}
          <div className="md:hidden">
            <NavigationSheet />
          </div>
        </div>
      </div>
    </nav>
  )
}
