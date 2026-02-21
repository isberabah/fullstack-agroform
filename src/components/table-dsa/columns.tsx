import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Eye,
  FileText,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react'
import { Link } from '@tanstack/react-router'
import type { Prisma } from '@/generated/prisma/client' 

// 1. Définition du type étendu avec Prisma pour inclure les relations
export type DemandeWithRelations = Prisma.DemandeGetPayload<{
  include: { user: true; documents: true; historique: true }
}>

export const columns: ColumnDef<DemandeWithRelations>[] = [
  {
    accessorKey: 'reference',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Référence
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="font-mono font-medium text-primary">
        {row.getValue('reference')}
      </span>
    ),
  },
  {
    accessorKey: 'statut',
    header: 'Statut',
    cell: ({ row }) => {
      const statut = row.getValue('statut') as string
      const config: Record<
        string,
        { label: string; className: string; icon: any }
      > = {
        DEPOT_DSA: {
          label: 'Dépôt DSA',
          className: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: Clock,
        },
        TRANSFERE_BADR: {
          label: 'Étude Banque',
          className: 'bg-orange-100 text-orange-800 border-orange-200',
          icon: AlertCircle,
        },
        APPROUVE: {
          label: 'Accordé',
          className: 'bg-green-100 text-green-800 border-green-200',
          icon: CheckCircle2,
        },
        REJETE: {
          label: 'Rejeté',
          className: 'bg-red-100 text-red-800 border-red-200',
          icon: AlertCircle,
        },
      }
      const item = config[statut] || { label: statut, className: '' }
      return (
        <Badge variant="outline" className={item.className}>
          {item.icon && <item.icon className="mr-1 h-3 w-3" />}
          {item.label}
        </Badge>
      )
    },
  },
  {
    accessorKey: 'user.name',
    header: 'Agriculteur',
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="font-bold text-sm">{row.original.user.name}</span>
        <span className="text-[10px] text-muted-foreground uppercase">
          {row.original.typeDemandeur}
        </span>
      </div>
    ),
  },
  {
    accessorKey: 'montantDemande',
    header: () => <div className="text-right">Montant Demandé</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('montantDemande'))
      const formatted = new Intl.NumberFormat('fr-DZ', {
        style: 'currency',
        currency: 'DZD',
      }).format(amount)
      return <div className="text-right font-medium">{formatted}</div>
    },
  },
  {
    accessorKey: 'wilaya',
    header: 'Wilaya',
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Badge variant="secondary" className="font-mono">
          {row.getValue('wilaya')}
        </Badge>
      </div>
    ),
  },
  {
    accessorKey: 'commune',
    header: 'Commune',
  },
  {
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const demande = row.original

      return (
        <div className="flex justify-end gap-2">
          {/* Bouton Voir Détails (Consultation) */}
          <Button variant="ghost" size="icon" asChild title="Voir les détails">
            <Link to="/dashboard/dsa/traitement/$id" params={{ id: demande.id }}>
              <Eye className="size-4" />
            </Link>
          </Button>

          {/* Bouton Traiter (Uniquement si statut DSA) */}
          {demande.statut === 'DEPOT_DSA' && (
            <Button size="sm" className="h-8 gap-1" asChild>
              <Link
                to="/dashboard/dsa/traitement/$id"
                params={{ id: demande.id }}
              >
                <FileText className="size-3.5" />
                Traiter
              </Link>
            </Button>
          )}
        </div>
      )
    },
  },
]
