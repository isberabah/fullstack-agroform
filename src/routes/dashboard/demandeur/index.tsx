import { createFileRoute } from '@tanstack/react-router'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DataTable } from '@/components/table-demandeur/data-table'
import { columns } from '@/components/table-demandeur/columns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { DemandeWithRelations } from '@/components/table-dsa/columns'
import { SuiviTimeline } from '@/components/timeline'
import { getDemandesDemandeurs } from '@/data/getDemandeAction'

export const Route = createFileRoute('/dashboard/demandeur/')({
  loader: async () => {
    const data = await getDemandesDemandeurs()
    return data
  },
  component: AgriculteurDashboard,
})

export function AgriculteurDashboard() {
  const demandes = (Route.useLoaderData() as DemandeWithRelations[]) || []

  const enCours = demandes.filter((d) =>
    ['DEPOT_DSA', 'TRANSFERE_BADR'].includes(d.statut),
  )
  const approuvees = demandes.filter((d) => d.statut === 'APPROUVE')
  const rejetees = demandes.filter((d) => d.statut === 'REJETE')

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold">Mon Suivi de Crédits</h1>

      <Tabs defaultValue="encours" className="w-full">
        <TabsList className="grid w-full grid-cols-3 lg:w-100">
          <TabsTrigger value="encours">En cours ({enCours.length})</TabsTrigger>
          <TabsTrigger value="valide">
            Approuvés ({approuvees.length})
          </TabsTrigger>
          <TabsTrigger value="tout">Tous</TabsTrigger>
        </TabsList>

        <TabsContent value="encours" className="space-y-4 pt-4">
          {enCours.map((demande) => (
            <Card key={demande.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">
                  Dossier {demande.reference}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SuiviTimeline etapes={demande.historique} />
              </CardContent>
            </Card>
          ))}
          {enCours.length === 0 && (
            <p className="text-muted-foreground italic">
              Aucun dossier en cours.
            </p>
          )}
        </TabsContent>

        <TabsContent value="valide" className="pt-4">
          <DataTable columns={columns} data={approuvees} />
        </TabsContent>

        <TabsContent value="tout" className="pt-4">
          <DataTable columns={columns} data={demandes} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
