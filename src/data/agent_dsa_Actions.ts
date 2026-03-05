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

// Action pour rejeter un document spécifique (ex: scan flou)
export const rejeterDocumentAction = createServerFn({ method: 'POST' })
  .middleware([dsaMiddleware])
  .inputValidator(
    z.object({
      docId: z.string(),
      motif: z.string(),
      demandeId: z.string(),
      JustificatifName: z.string(), // ex: "Scan de la carte d'identité" pour une meilleure traçabilité
    }),
  )
  .handler(async ({ data, context }) => {
    return await prisma.$transaction([
      // 1. Invalidation du document
      prisma.document.update({
        where: { id: data.docId },
        data: { estValide: false, source: context.user.typeRole }, // On précise que c'est la DSA qui a rejeté ce document
      }),

      // 2. Notification dans l'historique
      prisma.suiviEtape.create({
        data: {
          demandeId: data.demandeId,
          titre: 'Document Rejeté',
          description: `Justificatif refusé : ${data.JustificatifName} ${data.motif}`,
          agentRole: context.user.typeRole,
        },
      }),
    ])
  })

// Action pour rejeter TOUTE la demande (Dossier refusé)
export const rejeterDemande = createServerFn({ method: 'POST' })
  .middleware([dsaMiddleware])
  .inputValidator(z.object({ id: z.string(), note: z.string() }))
  .handler(async ({ data, context }) => {
    return await prisma.$transaction([
      prisma.demande.update({
        where: { id: data.id },
        data: { statut: 'REJETE' },
      }),
      prisma.suiviEtape.create({
        data: {
          demandeId: data.id,
          titre: 'Dossier Rejeté par la DSA',
          description: data.note,
          agentRole: context.user.role,
        },
      }),
    ])
  })
