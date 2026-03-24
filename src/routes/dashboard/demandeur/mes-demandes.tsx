import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/demandeur/mes-demandes')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/dashboard/demandeur/mes-demandes"!</div>
}
