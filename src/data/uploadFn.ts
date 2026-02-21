import { createServerFn } from '@tanstack/react-start'
import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { prisma } from '@/db' // Votre instance Prisma
import { authMiddleware } from '@/middleware/authMiddleware'

export const uploadDocument = createServerFn({ method: 'POST' })
  .middleware([authMiddleware]) // Sécurité : seul un utilisateur connecté peut uploader
  .inputValidator((data: FormData) => data) // Crucial pour le typage TanStack 2026
  .handler(async ({ data, context }) => {
    const file = data.get('file') as File
    const demandeId = data.get('demandeId') as string
    const nomDocument = data.get('nom') as string
    const categorie = (data.get('categorie') as string) || 'DSA'

    if (!file || !demandeId) {
      throw new Error('Données de fichier ou ID de demande manquants')
    }

    // 1. Préparation du stockage local
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Chemin : public/documents/[ID_DEMANDE]/[TIMESTAMP]-[NOM]
    const relativeFolder = `/documents/${demandeId}`
    const absoluteFolder = path.join(process.cwd(), 'public', relativeFolder)
    const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`
    const fullPath = path.join(absoluteFolder, fileName)

    try {
      // 2. Création du dossier et écriture du fichier
      await mkdir(absoluteFolder, { recursive: true })
      await writeFile(fullPath, buffer)

      const finalUrl = `${relativeFolder}/${fileName}`

      // 3. Enregistrement dans Prisma
      const doc = await prisma.document.create({
        data: {
          nom: nomDocument,
          url: finalUrl,
          categorie: categorie,
          demandeId: demandeId,
          // Si l'agent DSA upload, la source est ADMINISTRATION
          source:
            context.user.role === 'DEMANDEUR' ? 'DEMANDEUR' : 'ADMINISTRATION',
          estValide: context.user.role !== 'DEMANDEUR', // Auto-valide si c'est l'administration
        },
      })

      return {
        success: true,
        url: finalUrl,
        documentId: doc.id,
      }
    } catch (error) {
      console.error('Erreur Upload Serveur:', error)
      throw new Error('Impossible de sauvegarder le fichier sur le serveur')
    }
  })
