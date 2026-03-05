import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useTransition, useState } from 'react'

import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  FileCheck,
  Upload,
  Send,
  ArrowLeft,
  Eye,
  Printer,
  XCircle,
  AlertTriangle,
} from 'lucide-react'

// Actions Server
import {
  updateStatutDemande,
  rejeterDocumentAction,
} from '@/data/agent_dsa_Actions'

import { uploadDocument } from '@/data/uploadFn'
import { getDemandeById } from '@/data/getDemandeAction'
import type { DemandeWithRelations } from '@/components/table-dsa/columns'
import { deleteFileByUrl } from '@/data/upload_file_actions'

export const Route = createFileRoute('/dashboard/dsa/traitement/$id')({
  loader: async ({ params }) => {
    const data = await getDemandeById({ data: params.id })

    // Sécurité : Si Prisma ne trouve rien, on jette une erreur
    if (!data) throw new Error('Dossier introuvable')

    // On retourne l'objet UNIQUE, pas un tableau
    return data as DemandeWithRelations
  },
  component: TraitementDSAPage,
})

function TraitementDSAPage() {
  const demande = Route.useLoaderData()
  const navigate = useNavigate()
  const [isPending, startTransition] = useTransition()
  const [pvFile, setPvFile] = useState<File | null>(null)
  const [note, setNote] = useState('')

  // --- LOGIQUE DE REJET DOCUMENT ---
  const handleDelete = async (url: string) => {
    try {
      const res = await deleteFileByUrl({ data: url })
      toast.error('Le document a été suppremer.')
      console.log(res.message)
    } catch (err) {
      console.error('Échec de la suppression')
      toast.error(
        'Le document a été rejeté, mais la suppression du fichier a échoué.',
      )
    }
  }
  const handleRejetDocument = async (
    docId: string,
    nomDoc: string,
    url: string,
  ) => {
    const motif = window.prompt(`Motif du rejet pour "${nomDoc}" :`)
    if (!motif) return

    startTransition(async () => {
      try {
        await rejeterDocumentAction({
          data: {
            docId,
            motif,
            demandeId: demande.id,
            JustificatifName: nomDoc,
          },
        })
        toast.warning(
          `Document "${nomDoc}" rejeté. Le demandeur a été notifié.`,
        )
        await handleDelete(url)
        // Optionnel : Recharger les données pour voir le changement immédiat
        navigate({
          to: `/dashboard/dsa/traitement/${demande.id}`,
          replace: true,
        })
        // Recharger les données ou naviguer pour rafraîchir l'UI
      } catch (error) {
        toast.error('Erreur lors du rejet du document')
      }
    })
  }

  // --- LOGIQUE DE REJET GLOBAL ---
  const handleRejetGlobal = async () => {
    const confirmation = window.confirm(
      'Voulez-vous rejeter définitivement ce dossier ?',
    )
    if (!confirmation) return

    startTransition(async () => {
      try {
        await updateStatutDemande({
          data: {
            id: demande.id,
            statut: 'REJETE',
            note:
              note ||
              'Dossier non conforme aux exigences techniques du Ministère.',
          },
        })
        toast.error('Dossier rejeté définitivement')
        navigate({ to: '/dashboard/dsa' })
      } catch (error) {
        toast.error('Erreur lors du rejet global')
      }
    })
  }

  const imprimerPV = () => {
    const fenetre = window.open('', '_blank')
    if (!fenetre) return

    const contenu = `
    <html>
      <head>
        <title>PV de Constat - ${demande.reference} </title>
        <style>
          body { font-family: sans-serif; padding: 40px; line-height: 1.6; }
          .header { text-align: center; font-weight: bold; text-transform: uppercase; margin-bottom: 30px; }
          .section { margin-bottom: 20px; border-bottom: 1px solid #eee; padding-bottom: 10px; }
          .label { font-weight: bold; width: 200px; display: inline-block; }
          .footer { margin-top: 50px; display: flex; justify-content: space-between; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          République Algérienne Démocratique et Populaire<br>
          Ministère de l'Agriculture et du Développement Rural<br><br>
          PV DE CONSTAT TECHNIQUE - RÉF: ${demande.reference}
        </div>
        <div class="section">
          <p><span class="label">Agriculteur:</span> ${demande.user.name}</p>
          <p><span class="label">NIN:</span> ${demande.user.nin || 'Non renseigné'}</p>
          <p><span class="label">Wilaya / Commune:</span> ${demande.wilaya} / ${demande.commune}</p>
        </div>
        <div class="section">
          <p><span class="label">Lieu-dit:</span> ${demande.lieuDit}</p>
          <p><span class="label">Type de Crédit:</span> ${demande.typeCredit} (${demande.categorieCredit})</p>
          <p><span class="label">Montant sollicité:</span> ${demande.montantDemande.toLocaleString()} DZD</p>
        </div>
        <div class="section">
          <p><strong>Observations Techniques:</strong><br>${note || 'Conformité technique vérifiée sur site.'}</p>
        </div>
        <div class="footer">
          <div>Date: ${new Date().toLocaleDateString('fr-DZ')}</div>
          <div>Cachet et Signature de la DSA</div>
        </div>
        <script>window.print();</script>
      </body>
    </html>
  `

    fenetre.document.write(contenu)
    fenetre.document.close()
  }

  if (!demande) return <div>Dossier introuvable</div>

  const handleFinaliser = async () => {
    if (!pvFile) return toast.error('Le PV de constat est obligatoire')

    startTransition(async () => {
      try {
        const formData = new FormData()
        formData.append('file', pvFile)
        formData.append('demandeId', demande.id)
        formData.append('nom', 'PV de Constat Technique DSA')
        formData.append('categorie', 'DSA')

        await uploadDocument({ data: formData })
        await updateStatutDemande({
          data: {
            id: demande.id,
            statut: 'TRANSFERE_BADR',
            note: note || 'Dossier validé techniquement. Transmis à la BADR.',
          },
        })

        toast.success('Dossier transmis à la BADR avec succès')
        navigate({ to: '/dashboard/dsa' })
      } catch (error) {
        toast.error('Erreur lors du traitement')
      }
    })
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => window.history.back()}>
        <ArrowLeft className="mr-2 size-4" /> Retour à la liste
      </Button>

      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">
            Traitement Dossier : {demande.reference}
          </h1>
          <p className="text-muted-foreground">
            Agriculteur : {demande.user.name} | Wilaya : {demande.wilaya}
          </p>
        </div>
        <Badge
          className={demande.statut === 'REJETE' ? 'bg-red-500' : 'bg-blue-500'}
        >
          {demande.statut}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* LISTE DES DOCUMENTS AVEC ACTIONS DE REJET */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileCheck className="size-5 text-primary" /> Pièces Jointes du
              Fellah
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {demande.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-3 border rounded-lg bg-muted/20"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{doc.nom}</span>
                  {!doc.estValide && (
                    <Badge variant="destructive" className="text-[8px] w-fit">
                      Rejeté / À corriger
                    </Badge>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" asChild>
                    <a href={doc.url} target="_blank" rel="noreferrer">
                      <Eye className="size-4" />
                    </a>
                  </Button>
                  {/* BOUTON REJET DOCUMENT */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() =>
                      handleRejetDocument(doc.id, doc.nom, doc.url)
                    }
                    disabled={isPending}
                  >
                    <XCircle className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* ACTIONS DSA */}
        <div className="space-y-6">
          <Card className="border-primary/50 shadow-md">
            <CardHeader className="bg-primary/5">
              <CardTitle className="text-lg flex items-center gap-2">
                <Upload className="size-5" /> Validation DSA
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="pv">
                  Uploader le PV de Constat (PDF signé)
                </Label>
                <Input
                  id="pv"
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setPvFile(e.target.files?.[0] || null)}
                />
              </div>
              <div className="space-y-2">
                <Label>Note / Observation technique</Label>
                <textarea
                  className="w-full min-h-24 p-3 text-sm border rounded-md focus:ring-1 focus:ring-primary outline-none"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={imprimerPV} type="button">
                  <Printer className="mr-2 size-4" /> Imprimer
                </Button>
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  disabled={isPending || !pvFile}
                  onClick={handleFinaliser}
                >
                  {isPending ? (
                    '...'
                  ) : (
                    <>
                      <Send className="mr-2 size-4" /> Valider
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* DANGER ZONE : REJET GLOBAL */}
          <Card className="border-red-200 bg-red-50/30">
            <CardContent className="pt-6">
              <Button
                variant="destructive"
                className="w-full gap-2"
                onClick={handleRejetGlobal}
                disabled={isPending}
              >
                <AlertTriangle className="size-4" /> Rejeter le dossier
              </Button>
              <p className="text-[10px] text-red-500 mt-2 text-center italic">
                Cette action est irréversible
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
