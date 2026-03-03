import { AlertCircle, ArrowRight } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import {type DemandeWithRelations } from '../table-demandeur/columns' 

export function RejetAlert({ demande }: { demande: DemandeWithRelations }) {
  // On cherche s'il y a au moins un document rejeté par l'administration
  const docsRejetes = demande.documents.filter(
    (doc) => !doc.estValide && doc.source === 'DEMANDEUR',
  )

  if (docsRejetes.length === 0) return null

  return (
    <Alert
      variant="destructive"
      className="bg-red-50 border-red-200 animate-in fade-in slide-in-from-top-4 duration-500"
    >
      <AlertCircle className="h-5 w-5" />
      <div className="flex flex-col md:flex-row md:items-center justify-between w-full gap-4">
        <div>
          <AlertTitle className="font-bold text-red-800">
            Action Requise : Dossier Non Conforme
          </AlertTitle>
          <AlertDescription className="text-red-700 text-xs">
            {docsRejetes.length} document(s) (ex: {docsRejetes[0].nom}) ont été
            rejetés par la DSA. Veuillez les remplacer pour débloquer votre
            crédit.
          </AlertDescription>
        </div>
        <Button
          size="sm"
          variant="destructive"
          asChild
          className="shrink-0 shadow-md"
        >
          <Link
            to="/dashboard/demandeur/documents/$id"
            params={{ id: demande.id }}
          >
            Corriger mes documents <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </Alert>
  )
}
