import { prisma } from '@/db'
import { badrMiddleware } from '@/middleware/authMiddleware'
import { createServerFn } from '@tanstack/react-start'
import z from 'zod'

export const getDossiersPourBanque = createServerFn({ method: 'GET' })
  .middleware([badrMiddleware])
  .handler(async ({ context }) => {
    // CORRECTION : On construit l'objet de filtrage correctement
    // Un agent BADR ne voit que les dossiers de sa wilaya qui sont au statut 'TRANSFERE_BADR'
    const filter = {
      statut: 'TRANSFERE_BADR',
      ...(context.user.typeRole === 'AGENT_BADR'
        ? { wilaya: context.user.wilaya }
        : { userId: context.user.id }),
    }

    return await prisma.demande.findMany({
      where: filter,
      include: {
        user: true,
        documents: true,
        historique: true, // Optionnel : pour voir ce que la DSA a écrit
      },
      orderBy: { updatedAt: 'desc' },
    })
  })

export const validerCreditBanque = createServerFn({ method: 'POST' })
  .middleware([badrMiddleware])
  // Note: Dans les dernières versions de TanStack Start, on utilise .inputValidator()
  .inputValidator(
    z.object({
      demandeId: z.string(),
      montantAccorde: z.number().positive(),
      notes: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    // Ajout du context pour la traçabilité
    return await prisma.$transaction(async (tx) => {
      // 1. Mise à jour de la demande
      const demande = await tx.demande.update({
        where: { id: data.demandeId },
        data: {
          statut: 'APPROUVE',
          montantAccorde: data.montantAccorde,
          dateDecaissement: new Date(),
        },
      })

      // 2. Historique (SuiviEtape)
      await tx.suiviEtape.create({
        data: {
          demandeId: data.demandeId,
          titre: 'Crédit Accordé par la BADR',
          description:
            data.notes || `Montant de ${data.montantAccorde} DZD décaissé.`,
          agentRole: 'AGENT_BADR',
          // On peut même ajouter le nom de l'agent si besoin via context.user.name
        },
      })

      return demande
    })
  })
