import { SuiviTimeline } from '@/components/timeline'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getDemandeById } from '@/data/demandesActions'
import { createFileRoute } from '@tanstack/react-router'
import { ArrowLeft, MapPin } from 'lucide-react'

export const Route = createFileRoute('/dashboard/suivi/$id')({
  loader: async ({ params }) => {
    // On réutilise la Server Function sécurisée
    return await getDemandeById({ data: params.id })
  },
  component: SuiviPage,
})
///dashboard/suivi/cmlzkat62000111y34835ka61
function SuiviPage() {
   const demande = Route.useLoaderData()

   if (!demande) return <div>Chargement...</div>

   return (
     <div className="p-8 max-w-4xl mx-auto space-y-6">
       <button
         onClick={() => window.history.back()}
         className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors"
       >
         <ArrowLeft className="mr-2 size-4" /> Retour au tableau de bord
       </button>

       <div className="flex justify-between items-start">
         <div className="space-y-1">
           <h1 className="text-2xl font-bold">
             Suivi du dossier : {demande.reference}
           </h1>
           <div className="flex items-center text-muted-foreground text-sm">
             <MapPin className="mr-1 size-3" /> {demande.wilaya} -{' '}
             {demande.commune}
           </div>
         </div>
         <Badge
           variant="outline"
           className="px-4 py-1 text-sm bg-primary/5 border-primary/20"
         >
           Statut actuel : {demande.statut.replace('_', ' ')}
         </Badge>
       </div>

       <Card className="shadow-sm border-muted">
         <CardHeader className="border-b bg-muted/20">
           <CardTitle className="text-lg">
             Historique des démarches administratives
           </CardTitle>
         </CardHeader>
         <CardContent className="pt-10 pb-16">
           {/* UTILISATION DU COMPOSANT TIMELINE ICI */}
           <SuiviTimeline etapes={demande.historique} />
         </CardContent>
       </Card>

       <p className="text-center text-xs text-muted-foreground">
         Ce suivi est synchronisé en temps réel avec les services de la DSA et
         de la BADR.
       </p>
     </div>
   )
}
