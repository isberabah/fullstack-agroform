import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useTransition, useState } from 'react'

import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { FileCheck, Upload, Send, ArrowLeft, Eye, Printer } from 'lucide-react'

// Actions Server

import { updateStatutDemande } from '@/data/agent_dsa_Actions'
import { uploadDocument } from '@/data/uploadFn'
import { getDemandeById } from '@/data/getDemandeAction'

export const Route = createFileRoute('/dashboard/dsa/traitement/$id')({
  loader: async ({ params }) => {
    // On récupère la demande avec ses documents pour vérification
    return await getDemandeById({ data: params.id })
  },
  component: TraitementDSAPage,
})

function TraitementDSAPage() {
  const demande = Route.useLoaderData()
  const navigate = useNavigate()
  const [isPending, startTransition] = useTransition()
  const [pvFile, setPvFile] = useState<File | null>(null)
  const [note, setNote] = useState('')

  const imprimerPV = () => {
    const fenetre = window.open('', '_blank')
    if (!fenetre) return

    const contenu = `
    <html>
      <head>
        <title>PV de Constat - ${demande?.reference}</title>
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
          PV DE CONSTAT TECHNIQUE - RÉF: ${demande?.reference}
        </div>
        <div class="section">
          <p><span class="label">Agriculteur:</span> ${demande?.user.name}</p>
          <p><span class="label">NIN:</span> ${demande?.user.nin || 'Non renseigné'}</p>
          <p><span class="label">Wilaya / Commune:</span> ${demande?.wilaya} / ${demande?.commune}</p>
        </div>
        <div class="section">
          <p><span class="label">Lieu-dit:</span> ${demande?.lieuDit}</p>
          <p><span class="label">Type de Crédit:</span> ${demande?.typeCredit} (${demande?.categorieCredit})</p>
          <p><span class="label">Montant sollicité:</span> ${demande?.montantDemande.toLocaleString()} DZD</p>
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
        // 1. Upload du PV sur le serveur local via la Server Function
        const formData = new FormData()
        formData.append('file', pvFile)
        formData.append('demandeId', demande.id)
        formData.append('nom', 'PV de Constat Technique DSA')
        formData.append('categorie', 'DSA')

        await uploadDocument({ data: formData })

        // 2. Mise à jour du statut et historique
        await updateStatutDemande({
          data: {
            id: demande.id,
            statut: 'TRANSFERE_BADR',
            note:
              note ||
              'Dossier validé techniquement. Transmis à la BADR pour étude financière.',
          },
        })

        toast.success('Dossier transmis à la BADR avec succès')
        navigate({ to: '/dashboard/dsa' })
      } catch (error) {
        toast.error('Erreur lors du traitement du dossier')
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
        <Badge variant="outline" className="bg-blue-50">
          {demande.statut}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Documents du Demandeur */}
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
                <span className="text-sm font-medium">{doc.nom}</span>
                <Button variant="secondary" size="sm" asChild>
                  <a href={doc.url} target="_blank" rel="noreferrer">
                    <Eye className="size-4 mr-2" /> Voir le scan
                  </a>
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Action DSA : PV de Constat */}
        <Card className="border-primary/50 shadow-md">
          <CardHeader className="bg-primary/5">
            <CardTitle className="text-lg flex items-center gap-2 text-primary">
              <Upload className="size-5" /> Validation DSA
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="pv">Uploader le PV de Constat (PDF signé)</Label>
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
                className="w-full min-h-25 p-3 text-sm border rounded-md focus:ring-1 focus:ring-primary outline-none"
                placeholder="Ex: Faisabilité confirmée après visite sur site..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <Button
              className="w-full"
              disabled={isPending || !pvFile}
              onClick={handleFinaliser}
            >
              {isPending ? (
                'Traitement...'
              ) : (
                <>
                  Finaliser & Transférer BADR <Send className="ml-2 size-4" />
                </>
              )}
            </Button>
            <Button variant="outline" onClick={imprimerPV} type="button" className='w-full'>
              <Printer className="mr-2 size-4" /> Générer le brouillon
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
