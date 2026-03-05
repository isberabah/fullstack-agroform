// data/getDemandeAction.ts
import { createServerFn } from '@tanstack/react-start'
import { prisma } from '@/db'
import {
  authMiddleware,
  demandeaurMiddleware,
} from '@/middleware/authMiddleware'
import { z } from 'zod'

export const getDemandeById = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator(z.string())
  .handler(async ({ data: id }) => {
    const data = await prisma.demande.findUnique({
      where: { id },
      include: { user: true, documents: { where: { estValide: true } }, historique: true },
    })
    return data ?? []
  })

export const getDemandesDemandeurs = createServerFn({ method: 'GET' })
  .middleware([demandeaurMiddleware])
  .handler(async ({ context }) => {
    const data = await prisma.demande.findMany({
      where: { wilaya: context.user.wilaya, userId: context.user.id },
      include: { user: true, documents: { where: { estValide: true } }, historique: true },
    })

    // ❌ Si vous oubliez cette ligne, le loader renvoie undefined
    return data ?? []
  })
