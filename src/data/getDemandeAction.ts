// data/getDemandeAction.ts
import { createServerFn } from '@tanstack/react-start'
import { prisma } from '@/db'
import { dsaMiddleware } from '@/middleware/authMiddleware'
import { z } from 'zod'

export const getDemandeById = createServerFn({ method: 'GET' })
  .middleware([dsaMiddleware])
  .inputValidator(z.string())
  .handler(async ({ data: id }) => {
    const data =  await prisma.demande.findUnique({
      where: { id },
      include: { user: true, documents: true },
     })
    return data ?? []
  })


  // data/agent_dsa_Actions.ts
export const getDemandesDemandeurs = createServerFn({ method: 'GET' })
  .middleware([dsaMiddleware])
  .handler(async ({ context }) => {
    const data = await prisma.demande.findMany({
       where: { wilaya: context.user.wilaya },
       include: { user: true, documents: true, historique: true }
    })

    // ❌ Si vous oubliez cette ligne, le loader renvoie undefined
    return data ?? [] 
  })
