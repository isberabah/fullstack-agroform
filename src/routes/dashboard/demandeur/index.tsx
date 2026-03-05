import { createFileRoute, Link } from '@tanstack/react-router'
import { getDemandesDemandeurs } from '@/data/getDemandeAction' // Votre action Prisma GET
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  FileText,
  CheckCircle2,
  Clock,
  Eye,
  Download,
  AlertCircle,
  Upload,
} from 'lucide-react'
import { SuiviTimeline } from '@/components/timeline'
import type { DemandeWithRelations } from '@/components/table-demandeur/columns'
import { toast } from 'sonner'
import { useEffect } from 'react'
import { cn } from '@/lib/utils'
import { RejetAlert } from '@/components/dashboard/rejet-alert'

export const Route = createFileRoute('/dashboard/demandeur/')({
  loader: async () => {
    const data = await getDemandesDemandeurs()
    return data as DemandeWithRelations[]
  },
  component: AgriculteurDashboard,
})

function AgriculteurDashboard() {
  const demandes = Route.useLoaderData() || []

  const documentsRejetes = demandes
    .map((d) => d.documents || [])
    .filter((doc) => !doc.map((d) => !d.estValide).includes(true)) // Filtrer les documents rejetés
    .flat() // Aplatir le tableau
  

  
  // 2. Affichage de l'alerte visuelle dans l'onglet "Mes Documents"
  
  useEffect(() => {
    if (documentsRejetes.length > 0) {
      toast.error(
        `Attention : ${documentsRejetes.length} document(s) nécessite(nt) votre attention.`,
        {
          description:
            "Veuillez vérifier l'onglet 'Mes Documents' pour corriger les pièces rejetées.",
          duration: 10000,
        },
      )
    }
  }, [documentsRejetes.length])

 const imprimerRecapitulatif = (demande: DemandeWithRelations) => {
   const fenetre = window.open('', '_blank')
   if (!fenetre) return

   const contenu = `
    <html>
      <head>
        <title>Confirmation de Crédit - ${demande.reference}</title>
        <style>
          body { font-family: 'Arial', sans-serif; padding: 50px; color: #333; }
          .header { text-align: center; border-bottom: 2px solid #059669; padding-bottom: 20px; }
          .madr-logo { font-size: 18px; font-weight: bold; color: #059669; text-transform: uppercase; }
          .title { font-size: 22px; margin-top: 30px; text-align: center; background: #f0fdf4; padding: 10px; border-radius: 8px; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 40px; }
          .label { font-weight: bold; color: #666; font-size: 12px; text-transform: uppercase; }
          .value { font-size: 16px; margin-top: 5px; font-weight: bold; }
          .stamps { margin-top: 80px; display: flex; justify-content: space-between; text-align: center; }
          .stamp-box { border: 1px dashed #ccc; padding: 40px; width: 200px; height: 100px; font-size: 10px; color: #999; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="madr-logo">République Algérienne Démocratique et Populaire</div>
          <div>Ministère de l'Agriculture et du Développement Rural</div>
        </div>

        <div class="title">ATTESTATION D'APPROBATION DE CRÉDIT AGRICOLE</div>

        <div class="info-grid">
          <div>
            <div class="label">Référence du Dossier</div>
            <div class="value">${demande.reference}</div>
          </div>
          <div>
            <div class="label">Date d'Approbation</div>
            <div class="value">${new Date().toLocaleDateString('fr-DZ')}</div>
          </div>
          <div>
            <div class="label">Bénéficiaire</div>
            <div class="value">${demande.user.name}</div>
          </div>
          <div>
            <div class="label">NIN / Carte Fellah</div>
            <div class="value">${demande.user.nin || demande.numCarteFellah}</div>
          </div>
          <div>
            <div class="label">Type de Crédit</div>
            <div class="value">${demande.typeCredit} - ${demande.sousDomaine}</div>
          </div>
          <div>
            <div class="label">Montant Accordé (BADR)</div>
            <div class="value" style="color: #059669; font-size: 20px;">
              ${demande.montantAccorde?.toLocaleString()} DZD
            </div>
          </div>
        </div>

        <div style="margin-top: 40px; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
          <strong>Note :</strong> Ce document atteste que le dossier a franchi toutes les étapes de validation technique (DSA) 
          et financière (BADR). Le déblocage des fonds est effectif à compter de ce jour.
        </div>

        <div class="stamps">
          <div>
            <p>Cachet de la DSA</p>
            <div class="stamp-box">Emplacement Griffe</div>
          </div>
          <div>
            <p>Visa de la Banque BADR</p>
            <div class="stamp-box">Emplacement Griffe</div>
          </div>
        </div>

        <script>window.print();</script>
      </body>
    </html>
  `

   fenetre.document.write(contenu)
   fenetre.document.close()
 }

 

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Mon Espace Agriculteur
          </h1>
          <p className="text-muted-foreground italic">
            Suivi de vos dossiers de crédit (RFIG / ETTAHADI)
          </p>
        </div>
        <Button asChild>
          <Link to="/dashboard/demandes/nouvelle">
            <FileText className="mr-2 size-4" /> Nouvelle Demande
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="suivi" className="w-full">
        <TabsList className="bg-background border h-12 px-1">
          <TabsTrigger value="suivi" className="px-6">
            Suivi en temps réel
          </TabsTrigger>
          <TabsTrigger value="docs" className="px-6">
            Mes Documents Validés
          </TabsTrigger>
          <TabsTrigger value="docs-rejetes" className="px-6">
            Documents Rejetés
          </TabsTrigger>
        </TabsList>

        {/* ONGLET 1 : TIMELINE DE SUIVI */}
        <TabsContent value="suivi" className="pt-6 space-y-6">
          {demandes.length > 0 ? (
            demandes.map((demande) => (
              <Card
                key={demande.id}
                className={cn(
                  'border-l-4 shadow-sm',
                  demande.statut === 'APPROUVE'
                    ? 'border-l-green-500'
                    : 'border-l-primary',
                )}
              >
                {/*  Afficher une alerte visuelle en haut de la carte si des documents ont été rejetés pour ce dossier
                 */}
                <RejetAlert demande={demande} />

                <CardHeader className="flex flex-row items-center justify-between border-b bg-slate-50/50">
                  <Button asChild>
                    <Link to="/dashboard/demandeur/documents/$id" params={{ id: demande.id }}>
                      Ajouter Document
                    </Link>
                  </Button>
                  <div>
                    <CardTitle className="text-lg">
                      Dossier N° {demande.reference}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {demande.typeCredit} - {demande.sousDomaine}
                    </p>
                  </div>
                  <Badge
                    variant={
                      demande.statut === 'APPROUVE' ? 'default' : 'outline'
                    }
                    className={
                      demande.statut === 'APPROUVE'
                        ? 'bg-green-600 text-white'
                        : 'bg-white'
                    }
                  >
                    {demande.statut.replace('_', ' ')}
                  </Badge>
                </CardHeader>
                <CardContent className="pt-8 space-y-6">
                  {/* LOGIQUE CONDITIONNELLE : TIMELINE OU RAPPORT FINAL */}
                  {demande.statut === 'APPROUVE' ? (
                    <div className="flex flex-col md:flex-row items-center gap-6 p-6 bg-green-50/50 rounded-xl border border-green-100">
                      <div className="bg-green-100 p-4 rounded-full">
                        <CheckCircle2 className="size-10 text-green-600" />
                      </div>
                      <div className="flex-1 text-center md:text-left space-y-2">
                        <h3 className="text-xl font-bold text-green-900">
                          Crédit Accordé !
                        </h3>
                        <p className="text-sm text-green-700">
                          Votre dossier a été validé par la <strong>DSA</strong>{' '}
                          et la <strong>BADR</strong>. Le montant de{' '}
                          <span className="font-bold">
                            {demande.montantAccorde?.toLocaleString()} DZD
                          </span>{' '}
                          est désormais disponible.
                        </p>
                        <div className="pt-2">
                          {/* BOUTON DE GÉNÉRATION DU RAPPORT */}
                          <Button
                            onClick={() => imprimerRecapitulatif(demande)}
                            className="bg-green-600 hover:bg-green-700 shadow-md transition-all active:scale-95"
                          >
                            <Download className="mr-2 size-4" />
                            Télécharger l'Attestation de Crédit (PDF)
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Affiche la Timeline si le dossier est toujours en cours (DSA ou BADR)
                    <SuiviTimeline etapes={demande.historique} />
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-20 border rounded-lg border-dashed">
              <Clock className="mx-auto size-10 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">Aucun dossier trouvé.</p>
            </div>
          )}
        </TabsContent>

        {/* ONGLET 2 : DOCUMENTS ET ARCHIVES */}
        <TabsContent
          value="docs"
          className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {demandes.map((d) =>
            d.documents.map((doc) => (
              <Card
                key={doc.id}
                className={cn(
                  'hover:shadow-md transition-all border-l-4',
                  doc.estValide ? 'border-l-green-500' : 'border-l-red-500',
                )}
              >
                <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
                  <div
                    className={cn(
                      'p-3 rounded-full',
                      doc.estValide
                        ? 'bg-green-50 text-green-600'
                        : 'bg-red-50 text-red-600',
                    )}
                  >
                    <FileText className="size-8" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-bold text-sm truncate w-40">
                      {doc.nom}
                    </h3>
                    <p className="text-[10px] text-muted-foreground uppercase">
                      Dossier: {d.reference}
                    </p>
                  </div>

                  <div className="flex gap-2 w-full">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      asChild
                    >
                      <a href={doc.url} target="_blank" rel="noreferrer">
                        <Eye className="mr-1 size-3" /> Voir
                      </a>
                    </Button>

                    {/* Si rejeté, bouton pour uploader à nouveau */}
                    {!doc.estValide && (
                      <Button
                        size="sm"
                        variant="destructive"
                        className="flex-1"
                        asChild
                      >
                        <Link
                          to="/dashboard/demandeur/documents/$id"
                          params={{ id: d.id }}
                        >
                          <Upload className="mr-1 size-3" /> Remplacer
                        </Link>
                      </Button>
                    )}
                  </div>

                  {doc.estValide ? (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-none text-[10px]">
                      <CheckCircle2 className="mr-1 size-3" /> DOCUMENT ACCEPTÉ
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="text-[10px]">
                      <AlertCircle className="mr-1 size-3" /> À CORRIGER
                    </Badge>
                  )}
                </CardContent>
              </Card>
            )),
          )}
        </TabsContent>

        {/* ONGLET 3 : DOCUMENTS REJETÉS */}
        <TabsContent
          value="docs-rejetes"
          className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {documentsRejetes.length > 0 ? (
            documentsRejetes.map((doc) => (
              <Card key={doc.id} className="border border-red-100 bg-red-50">
                <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
                  <div className="p-3 bg-red-100 rounded-full">
                    <AlertCircle className="size-8 text-red-600" />
                  </div>
                  <h3 className="font-bold text-sm truncate w-40">{doc.nom}</h3>
                  <p className="text-[10px] text-muted-foreground uppercase">
                    {doc.categorie}
                  </p>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-20 border rounded-lg border-dashed">
              <AlertCircle className="mx-auto size-10 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">Aucun document rejeté.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
