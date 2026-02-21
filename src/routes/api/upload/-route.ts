import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { prisma } from '@/db'
import { createServerFn } from '@tanstack/react-start'


export const uploadDocument = createServerFn({ method: 'POST' })
  .inputValidator((data: FormData) => data)
  .handler(async ({ data }) => {
    const file = data.get('file') as File
    const demandeId = data.get('demandeId') as string
    const nomDocument = data.get('nom') as string
    const categorie = data.get('categorie') as string // "DSA" ou "BADR"

    if (!file || !demandeId) throw new Error('Données manquantes')

    // 1. Préparation du chemin (public/documents/ID_DEMANDE/)
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const relativePath = `/documents/${demandeId}`
    const absolutePath = path.join(process.cwd(), 'public', relativePath)
    const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`
    const fullPath = path.join(absolutePath, fileName)

    // 2. Création du dossier et écriture physique
    await mkdir(absolutePath, { recursive: true })
    await writeFile(fullPath, buffer)

    const finalUrl = `${relativePath}/${fileName}`

    // 3. Enregistrement dans la base de données Prisma
    const doc = await prisma.document.create({
      data: {
        nom: nomDocument,
        url: finalUrl,
        categorie: categorie,
        demandeId: demandeId,
        estValide: false,
        source: 'DEMANDEUR',
      },
    })

    return { success: true, url: finalUrl, id: doc.id }
  })
