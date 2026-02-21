import { SignUpForm } from '@/components/auth/signupForm'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/signup')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div className="mx-auto max-w-md py-8">
    <SignUpForm />
  </div>
}
