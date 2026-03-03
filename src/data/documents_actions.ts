import { prisma } from '@/db'
import { demandeaurMiddleware } from '@/middleware/authMiddleware'
import { createServerFn } from '@tanstack/react-start'
import z from 'zod'

// Action pour recupérer les documents rejeter d'une demande pour un demandeur
export const getDocumentRejeter = createServerFn({ method: 'GET' })
  .middleware([demandeaurMiddleware])
  .handler(async ({ context }) => {
    const doc = await prisma.demande.findMany({
      where: {
        documents: { some: { estValide: false, source: 'DEMANDEUR' } },
        userId: context.user.id,
        statut: 'rejetee',
      },
    })

    return doc
  })
