import { LoginForm } from '@/components/auth/loginForm'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/login')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="mx-auto max-w-md py-8">
      <LoginForm />
    </div>
  )
}
