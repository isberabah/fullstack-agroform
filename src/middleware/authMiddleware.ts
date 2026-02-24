//import { getRequestHeaders } from '@tanstack/react-start/server' // Import from server

import { createMiddleware } from '@tanstack/react-start'
import { auth } from '@/lib/auth' // Votre configuration Better-Auth

export const authMiddleware = createMiddleware().server(
  async ({ request, next }) => {
    // 1. Récupérer la requête entrante
    //const headers = await getRequestHeaders()

    // 2. Vérifier la session via Better-Auth
    const session = await auth.api.getSession({
      headers: request.headers,
    })

    // 3. Bloquer si non connecté
    if (!session || !session.user) {
      throw new Error('Non autorisé : Session expirée ou inexistante')
    }

    // 4. Transmettre l'utilisateur au contexte des fonctions suivantes
    return next({
      context: {
        user: session.user,
      },
    })
  },
)

// Middleware pour la Direction des Services Agricoles
export const dsaMiddleware = createMiddleware()
  .middleware([authMiddleware]) // On vérifie d'abord l'auth
  .server(async ({ next, context }) => {
    if (
      context.user.typeRole !== 'AGENT_DSA' &&
      context.user.role !== 'ADMIN'
    ) {
      throw new Error('Accès refusé : Réservé aux agents de la DSA')
    }
    return next()
  })

// Middleware pour la Banque (BADR)
export const badrMiddleware = createMiddleware()
  .middleware([authMiddleware])
  .server(async ({ next, context }) => {
    if (
      context.user.typeRole !== 'AGENT_BADR' &&
      context.user.role !== 'ADMIN'
    ) {
      throw new Error('Accès refusé : Réservé aux agents de la BADR')
    }
    return next()
  })

// Middleware pour les demandeurs de crédit
export const demandeaurMiddleware = createMiddleware()
  .middleware([authMiddleware]) // On vérifie d'abord l'auth
  .server(async ({ next, context }) => {
    if (context.user.typeRole !== 'DEMANDEUR' && context.user.role !== 'USER') {
      throw new Error('Accès refusé : Réservé aux demandeurs de crédit')
    }
    return next()
  })
