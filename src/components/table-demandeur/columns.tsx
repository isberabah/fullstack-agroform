import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {  FileText, Landmark, History, Printer } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import type { Prisma } from '@/generated/prisma/client' 

// Type étendu pour inclure les relations Prisma (User, Docs, Étapes)
export type DemandeWithRelations = Prisma.DemandeGetPayload<{
  include: { user: true; documents: true; historique: true }
}>

export const columns: ColumnDef<DemandeWithRelations>[] = [
  {
    accessorKey: 'reference',
    header: 'Dossier',
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="font-mono font-bold text-primary">
          {row.getValue('reference')}
        </span>
        <span className="text-[10px] text-muted-foreground">
          {new Date(row.original.createdAt).toLocaleDateString('fr-DZ')}
        </span>
      </div>
    ),
  },
  {
    accessorKey: 'statut',
    header: 'État du Suivi',
    cell: ({ row }) => {
      const statut = row.getValue('statut') as string
      const config: Record<string, { label: string; color: string }> = {
        DEPOT_DSA: {
          label: 'Dossier DSA',
          color: 'bg-blue-100 text-blue-700 border-blue-200',
        },
        TRANSFERE_BADR: {
          label: 'Étude BADR',
          color: 'bg-orange-100 text-orange-700 border-orange-200',
        },
        APPROUVE: {
          label: 'Accordé',
          color: 'bg-green-100 text-green-700 border-green-200',
        },
        REJETE: {
          label: 'Rejeté',
          color: 'bg-red-100 text-red-700 border-red-200',
        },
      }
      const item = config[statut] || { label: statut, color: '' }
      return (
        <Badge variant="outline" className={item.color}>
          {item.label}
        </Badge>
      )
    },
  },
  {
    accessorKey: 'user.name',
    header: 'Bénéficiaire',
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="text-sm font-medium">{row.original.user.name}</span>
        <span className="text-[10px] text-muted-foreground italic">
          {row.original.wilaya} - {row.original.commune}
        </span>
      </div>
    ),
  },
  {
    accessorKey: 'montantDemande',
    header: () => <div className="text-right">Financement</div>,
    cell: ({ row }) => {
      const sollicite = row.original.montantDemande
      const accorde = row.original.montantAccorde

      return (
        <div className="text-right space-y-1">
          <div className="text-xs text-muted-foreground">
            Soll: {sollicite.toLocaleString()} DA
          </div>
          {accorde && (
            <div className="text-sm font-bold text-green-600">
              Acc: {accorde.toLocaleString()} DA
            </div>
          )}
        </div>
      )
    },
  },
  {
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const d = row.original
      const statut = d.statut

      return (
        <div className="flex justify-end gap-2">
          {/* Bouton commun : Voir le Suivi (Timeline) */}
          <Button variant="ghost" size="icon" asChild title="Suivi du dossier">
            <Link to="/dashboard/suivi/$id" params={{ id: d.id }}>
              <History className="size-4 text-muted-foreground" />
            </Link>
          </Button>
          {/* Bouton uplouad doc pour demandeur */}
          <Button
            variant="ghost"
            size="icon"
            asChild
            title="Télécharger les documents"
          >
            <Link to="/dashboard/demandeur/documents/$id" params={{ id: d.id }}>
              <Printer className="size-4 text-muted-foreground" />
              Télécharger les documents
            </Link>
          </Button>

          {/* Bouton spécifique DSA : Traiter le constat */}
          {statut === 'DEPOT_DSA' && (
            <Button size="sm" className="h-8 bg-blue-600" asChild>
              <Link to="/dashboard/dsa/traitement/$id" params={{ id: d.id }}>
                <FileText className="mr-2 size-3" /> Constat
              </Link>
            </Button>
          )}

          {/* Bouton spécifique BADR : Étude financière */}
          {statut === 'TRANSFERE_BADR' && (
            <Button size="sm" className="h-8 bg-orange-600" asChild>
              <Link to="/dashboard/badr/etude/$id" params={{ id: d.id }}>
                <Landmark className="mr-2 size-3" /> Décaissement
              </Link>
            </Button>
          )}
        </div>
      )
    },
  },
]
