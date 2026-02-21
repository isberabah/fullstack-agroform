import { prisma } from '@/db'
import { dsaMiddleware } from '@/middleware/authMiddleware'
import { createServerFn } from '@tanstack/react-start'
import z from 'zod'

// --- GET : Liste des dossiers pour la DSA ---
export const getDemandesDSA = createServerFn({ method: 'GET' })
  .middleware([dsaMiddleware])
  .handler(async ({ context }) => {
    // CORRECTION : On définit l'objet de filtrage Prisma
    // Si c'est un agent, il ne voit que sa Wilaya.
    // Si c'est l'agriculteur (via le même middleware de base), il ne voit que les siennes.
    const where =
      context.user.typeRole === 'AGENT_DSA'
        ? { wilaya: context.user.wilaya }
        : { userId: context.user.id }

    return await prisma.demande.findMany({
      where,
      include: {
        historique: { orderBy: { dateAction: 'desc' } },
        documents: true,
        user: true, // Pour voir le nom de l'agriculteur dans le tableau
      },
      orderBy: { createdAt: 'desc' },
    })
  })

// --- POST : Mise à jour du statut (Validation technique) ---
export const updateStatutDemande = createServerFn({ method: 'POST' })
  .middleware([dsaMiddleware])
  .inputValidator(
    // Utilisation de .validator() pour TanStack 2026
    z.object({
      id: z.string(),
      statut: z.string(), // ex: "TRANSFERE_BADR" ou "EN_REVISION"
      note: z.string().min(5, 'Une note explicative est requise'),
    }),
  )
  .handler(async ({ data, context }) => {
    return await prisma.$transaction(async (tx) => {
      // 1. Mise à jour de la demande
      const updated = await tx.demande.update({
        where: { id: data.id },
        data: {
          statut: data.statut,
          updatedAt: new Date(),
        },
      })

      // 2. Création de l'étape de suivi (Traçabilité)
      await tx.suiviEtape.create({
        data: {
          demandeId: data.id,
          titre: `Action DSA : ${data.statut}`,
          description: data.note,
          // Utilisation du rôle provenant du context sécurisé
          agentRole: context.user.role,
        },
      })

      return updated
    })
  })
