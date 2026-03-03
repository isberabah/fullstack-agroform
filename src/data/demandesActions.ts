import { prisma } from '@/db'
import { createDemandeSchema } from '@/lib/demande-schema'
import { authMiddleware, demandeaurMiddleware, dsaMiddleware } from '@/middleware/authMiddleware'
import { createServerFn } from '@tanstack/react-start'
import z from 'zod'

export const createDemande = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(createDemandeSchema)
  .handler(async ({ data, context }) => {
    return await prisma.$transaction(async (tx) => {
      const demande = await tx.demande.create({
        data: {
          ...data,
          userId: context.user.id,
          reference: `MADR-${data.wilaya}-${Date.now().toString().slice(-4)}`,
          statut: 'DEPOT_DSA',
        },
      })
      // Historique initial
      await tx.suiviEtape.create({
        data: {
          demandeId: demande.id,
          titre: 'Dépôt du dossier',
          description: 'Le dossier a été soumis avec succès à la DSA.',
          agentRole: 'DEMANDEUR',
        },
      })
      return demande
    })
  })

export const getDemandeById = createServerFn({ method: 'GET' })
  .middleware([demandeaurMiddleware])
  .inputValidator(z.string())
  .handler(async ({ data: id, context }) => {
    const demande = await prisma.demande.findUnique({
      where: { id },
      include: { user: true, historique: true, documents: true },
    })
    if (
      demande?.userId !== context.user.id &&
      context.user.typeRole !== 'DEMANDEUR' &&
      context.user.role !== 'USER'
    ) {
      throw new Error('Accès refusé')
    }
    return demande
  })

export const getDemandeByReference = createServerFn({ method: 'GET' })
  .middleware([dsaMiddleware])
  .inputValidator(z.string())
  .handler(async ({ data: reference, context }) => {
    const demande = await prisma.demande.findUnique({
      where: { reference },
      include: { historique: true, documents: true },
    })
    if (demande?.userId !== context.user.id && context.user.role !== 'ADMIN') {
      throw new Error('Accès refusé')
    }
    return demande
  })

export const getDemandeByUserId = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator(z.string())
  .handler(async ({ data: userId, context }) => {
    if (
      userId !== context.user.id &&
      context.user.role !== 'USER' &&
      context.user.typeRole !== 'DEMANDEUR'
    ) {
      throw new Error('Accès refusé')
    }
    return await prisma.demande.findMany({
      where: { userId },
      include: { historique: true, documents: true },
      orderBy: { createdAt: 'desc' },
    })
  })

export const deleteDemande = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(z.string())
  .handler(async ({ data: id, context }) => {
    // Vérifier si l'utilisateur possède la demande
    const demande = await prisma.demande.findUnique({ where: { id } })
    if (
      demande?.userId !== context.user.id &&
      context.user.role !== 'SUPPER_ADMIN'
    ) {
      throw new Error('Action non autorisée')
    }
    return await prisma.demande.delete({ where: { id } })
  })
