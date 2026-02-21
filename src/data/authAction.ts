import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { auth } from '@/lib/auth'

export const getAuthSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const header = await getRequestHeaders()
    const session = await auth.api.getSession({
      headers: header,
    })

    if (!session) return { user: null }
    return { user: session.user }
  },
)
