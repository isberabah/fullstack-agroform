import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/')({
  component: DashboardLayout,
})

function DashboardLayout() {
  return <div>Index dashboard</div>
}
