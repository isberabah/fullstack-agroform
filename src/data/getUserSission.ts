import { auth } from '@/lib/auth'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'

export const getUserSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({
      headers: await getRequestHeaders(),
    })

    // On retourne toujours un objet prévisible pour éviter le "undefined" côté client
    if (!session) {
      return null
    }

    return session // Retourne { user, session }
  },
)
