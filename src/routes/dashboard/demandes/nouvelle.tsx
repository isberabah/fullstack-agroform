import { DemandeFormComponent } from '@/components/forms/create-dmd-frm'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/demandes/nouvelle')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="relative justify-center items-center h-screen max-w-full mx-auto">
      <DemandeFormComponent />
    </div>
  )
}
