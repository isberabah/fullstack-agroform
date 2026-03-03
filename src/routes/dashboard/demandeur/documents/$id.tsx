import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useTransition, useState } from 'react'

import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { FileCheck, Eye, Loader2, Send } from 'lucide-react'

// Actions Server

import { updateStatutDemande } from '@/data/agent_dsa_Actions'
import { uploadDocument } from '@/data/uploadFn'
import { getDemandeById } from '@/data/getDemandeAction'
import type { DemandeWithRelations } from '@/components/table-demandeur/columns'

export const Route = createFileRoute('/dashboard/demandeur/documents/$id')({
  loader: async ({ params }) => {
    const data = await getDemandeById({ data: params.id })

    // Sécurité : Si Prisma ne trouve rien, on jette une erreur
    if (!data) throw new Error('Dossier introuvable')

    // On retourne l'objet UNIQUE, pas un tableau
    return data as DemandeWithRelations
  },
  component: TraitementdocumentPage,
})

function TraitementdocumentPage() {
  const demande = Route.useLoaderData()
  const navigate = useNavigate()
  const [isPending, startTransition] = useTransition()

  // États pour les fichiers
  const [files, setFiles] = useState<{ [key: string]: File | null }>({
    fellah: null,
    registre: null,
    facture: null,
  })
  const [note, setNote] = useState('')

  const handleFinaliser = async () => {
    if (!files.fellah || !files.registre || !files.facture) {
      return toast.error('Tous les justificatifs sont obligatoires')
    }

    startTransition(async () => {
      try {
        const uploads = [
          { file: files.fellah, nom: 'Carte Fellah' },
          { file: files.registre, nom: 'Registre de Commerce' },
          { file: files.facture, nom: 'Facture Pro-forma' },
        ]

        // Upload séquentiel ou parallèle
        for (const item of uploads) {
          const formData = new FormData()
          formData.append('file', item.file!)
          formData.append('demandeId', demande.id)
          formData.append('nom', item.nom)
          formData.append('categorie', 'DSA')
          await uploadDocument({ data: formData })
        }

        // Mise à jour du statut vers la BADR
        await updateStatutDemande({
          data: {
            id: demande.id,
            statut: 'TRANSFERE_BADR',
            note: note || 'Justificatifs déposés par le demandeur.',
          },
        })

        toast.success('Documents transmis avec succès')
        navigate({ to: '/dashboard' })
      } catch (error) {
        toast.error('Erreur lors de l’envoi des fichiers')
      }
    })
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      {/* Header simplifié grâce au typage correct */}
      <div className="flex justify-between items-end border-b pb-6">
        <div>
          <h1 className="text-2xl font-bold">Dossier : {demande.reference}</h1>
          <p className="text-muted-foreground">
            Compléter les pièces justificatives
          </p>
        </div>
        <Badge
          variant="outline"
          className="bg-primary/5 text-primary border-primary/20"
        >
          {demande.statut.replace('_', ' ')}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Liste des documents existants */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FileCheck className="size-4" /> Documents déjà téléchargés
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              {demande.documents.length > 0 ? (
                demande.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 border rounded-md bg-slate-50"
                  >
                    <span className="text-sm">{doc.nom}</span>
                    <Button variant="ghost" size="sm" asChild>
                      <a href={doc.url} target="_blank">
                        <Eye className="size-4" />
                      </a>
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground italic">
                  Aucun document pour le moment.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Formulaire d'Upload */}
        <Card className="shadow-lg border-primary/20">
          <CardHeader className="bg-slate-50">
            <CardTitle className="text-md font-bold">
              Nouveaux Justificatifs
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-5">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase">
                Carte de Fellah
              </Label>
              <Input
                type="file"
                onChange={(e) =>
                  setFiles((prev) => ({
                    ...prev,
                    fellah: e.target.files?.[0] || null,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase">
                Registre Commerce / Statuts
              </Label>
              <Input
                type="file"
                onChange={(e) =>
                  setFiles((prev) => ({
                    ...prev,
                    registre: e.target.files?.[0] || null,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase">
                Facture Pro-forma
              </Label>
              <Input
                type="file"
                onChange={(e) =>
                  setFiles((prev) => ({
                    ...prev,
                    facture: e.target.files?.[0] || null,
                  }))
                }
              />
            </div>

            <Button
              className="w-full h-12 transition-all shadow-md active:scale-95"
              disabled={
                isPending || !files.fellah || !files.registre || !files.facture
              }
              onClick={handleFinaliser}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Envoi au Ministère...
                </>
              ) : (
                <>
                  Finaliser le dépôt <Send className="ml-2 size-4" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

