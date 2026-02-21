import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { validerCreditBanque } from '@/data/banqueAction'
import { createFileRoute } from '@tanstack/react-router'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { getDemandeById } from '@/data/demandesActions'
import type { DemandeWithRelations } from '@/components/table-badr/columns'

export const Route = createFileRoute('/dashboard/badr/etude/$id')({
    loader: async ({ params }) => {
    // ✅ On charge uniquement le dossier spécifique via son ID
    const data = await getDemandeById({ data: params.id })
    if (!data) throw new Error("Dossier introuvable")
    return data
  },
  component: EtudeBancairePage,
})

function EtudeBancairePage() {
  const demande = Route.useLoaderData() as DemandeWithRelations
  const navigate = Route.useNavigate() // Pour rediriger après validation
  const [montant, setMontant] = useState(demande.montantDemande)
  const [isPending, startTransition] = useTransition()

  const onApprouver = () => {
    // Sécurité : Vérifier que le montant n'est pas absurde
    if (montant <= 0) return toast.error('Le montant accordé doit être positif')

    startTransition(async () => {
      try {
        await validerCreditBanque({
          data: {
            demandeId: demande.id,
            montantAccorde: montant,
            notes:
              'Dossier financier conforme. Mise à disposition des fonds validée.',
          },
        })

        toast.success('Crédit accordé ! Le fellah a été notifié.')
        // Redirection vers le dashboard principal de la banque
        navigate({ to: '/dashboard/badr' })
      } catch (error) {
        toast.error('Erreur lors de la validation bancaire')
      }
    })
  }

  return (
    <div className="p-8">
      <Card className="max-w-2xl mx-auto shadow-lg border-green-100">
        <CardHeader className="bg-green-50/50">
          <CardTitle className="text-green-800">
            Étude de Solvabilité : {demande.reference}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Client : {demande.user.name} ({demande.typeDemandeur})
          </p>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-muted/50 rounded-lg border">
              <p className="text-xs uppercase font-semibold text-muted-foreground">
                Montant Sollicité
              </p>
              <p className="text-lg font-bold text-blue-700">
                {new Intl.NumberFormat('fr-DZ').format(demande.montantDemande)}{' '}
                DZD
              </p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg border">
              <p className="text-xs uppercase font-semibold text-muted-foreground">
                Wilaya / Commune
              </p>
              <p className="text-lg font-bold">
                {demande.wilaya} / {demande.commune}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="montantAccorde" className="text-base">
              Montant Final Accordé par la BADR
            </Label>
            <div className="relative">
              <Input
                id="montantAccorde"
                type="number"
                className="text-xl font-bold h-14 pl-12 border-primary"
                value={montant}
                onChange={(e) => setMontant(Number(e.target.value))}
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">
                DA
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground italic">
              * Ce montant sera utilisé pour le calcul des intérêts bonifiés par
              le [Ministère de l'Agriculture](https://madr.gov.dz).
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => window.history.back()}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              onClick={onApprouver}
              disabled={isPending}
              className="flex-2 bg-green-700 hover:bg-green-800 text-white"
            >
              {isPending
                ? 'Mise à jour du dossier...'
                : 'Confirmer le Décaissement'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}