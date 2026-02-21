import { DemandeForm } from '@/components/forms/demande-form'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/demandes/nouvelle')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="relative py-10 justify-center items-center h-screen max-w-5xl mx-auto">
      <DemandeForm />
    </div>
  )
}
