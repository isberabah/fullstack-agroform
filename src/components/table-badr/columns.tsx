import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Eye,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  AlertCircle,
  DollarSign,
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
    cell: ({ row }) => {
      const demande = row.original
    //  const userRole = 'AGENT_BADR' // Ceci devrait venir de votre hook d'auth

      return (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/dashboard/badr/etude/$id" params={{ id: demande.id }}>
              <Eye className="size-4" />
            </Link>
          </Button>

          {demande.statut === 'TRANSFERE_BADR' && (
            <Button
              size="sm"
              className="bg-orange-600 hover:bg-orange-700"
              asChild
            >
              <Link to="/dashboard/badr/etude/$id" params={{ id: demande.id }}>
                <DollarSign className="mr-2 size-4" /> Traiter Crédit
              </Link>
            </Button>
          )}
        </div>
      )
    },
  },
]
