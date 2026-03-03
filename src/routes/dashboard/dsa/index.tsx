import { createFileRoute } from '@tanstack/react-router'
import { getDemandesDSA } from '@/data/agent_dsa_Actions'
import { columns } from '@/components/table-dsa/columns'
import { DataTable } from '@/components/table-dsa/data-table'
import type { DemandeWithRelations } from '@/components/table-dsa/columns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FileText, Clock, CheckCircle } from 'lucide-react'

// 1. Définition de la Route avec Loader
export const Route = createFileRoute('/dashboard/dsa/')({
  loader: async () => {
    // Appel à la Server Function qui filtre par Wilaya (via middleware)
    const data = await getDemandesDSA()
    return data as DemandeWithRelations[]
  },
  component: DSADashboard,
})

function DSADashboard() {
  // 2. Récupération des données typées
  const demandes = Route.useLoaderData()

  // Séparation locale pour les compteurs (Statistiques rapides)
  const enAttente = demandes.filter((d) => d.statut === 'DEPOT_DSA')
  const transmis = demandes.filter((d) => d.statut === 'TRANSFERE_BADR')
  const rejetes = demandes.filter((d) => d.statut === 'REJETE') // Si besoin d'un onglet supplémentaire pour les rejetés

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* HEADER AVEC STATISTIQUES */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Dossiers Wilaya
          </h1>
          <p className="text-muted-foreground">
            Validation technique des fellahs - Direction des Services Agricoles
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-blue-50/50 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">À traiter</CardTitle>
            <Clock className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">
              {enAttente.length}
            </div>
            <p className="text-xs text-blue-600">Nouveaux dépôts à valider</p>
          </CardContent>
        </Card>

        <Card className="bg-orange-50/50 border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Transmis BADR</CardTitle>
            <CheckCircle className="w-4 h-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-700">
              {transmis.length}
            </div>
            <p className="text-xs text-orange-600">En cours d'étude bancaire</p>
          </CardContent>
        </Card>

        <Card className="bg-muted/50 border-muted">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">
              Total Dossiers
            </CardTitle>
            <FileText className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{demandes.length}</div>
            <p className="text-xs text-muted-foreground">Historique complet</p>
          </CardContent>
        </Card>
      </div>

      {/* TABLEAU PRINCIPAL AVEC ONGLETS */}
      <Tabs defaultValue="all" className="w-full">
        <div className="flex items-center justify-between mb-4">
          <TabsList className="bg-background border">
            <TabsTrigger value="all">Tous ({demandes.length})</TabsTrigger>
            <TabsTrigger value="pending">
              Attente ({enAttente.length})
            </TabsTrigger>
            <TabsTrigger value="sent">Transmis ({transmis.length})</TabsTrigger>
            <TabsTrigger value="rejected">
              Rejetés ({rejetes.length})
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="all" className="mt-0">
          <DataTable columns={columns} data={demandes} />
        </TabsContent>

        <TabsContent value="pending" className="mt-0">
          <DataTable columns={columns} data={enAttente} />
        </TabsContent>

        <TabsContent value="sent" className="mt-0">
          <DataTable columns={columns} data={transmis} />
        </TabsContent>
        <TabsContent value="rejected" className="mt-0">
          <DataTable columns={columns} data={rejetes} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
