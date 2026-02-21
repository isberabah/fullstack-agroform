import { CheckCircle2, Landmark } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

interface TimelineProps {
  etapes: {
    id: string
    titre: string
    description: string | null
    agentRole: string
    dateAction: Date
  }[]
}

export function SuiviTimeline({ etapes }: TimelineProps) {
  // Trier les étapes de la plus récente à la plus ancienne
  const sortedEtapes = [...etapes].sort(
    (a, b) =>
      new Date(b.dateAction).getTime() - new Date(a.dateAction).getTime(),
  )

  return (
    <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-linear-to-b before:from-transparent before:via-slate-300 before:to-transparent">
      {sortedEtapes.map((etape) => (
        <div
          key={etape.id}
          className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
        >
          {/* Icône de l'étape */}
          <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-100 group-[.is-active]:bg-primary text-slate-500 group-[.is-active]:text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
            {etape.agentRole === 'AGENT_DSA' ? (
              <Landmark className="size-5" />
            ) : (
              <CheckCircle2 className="size-5" />
            )}
          </div>
          {/* Carte de l'étape */}
          <div className="w-[calc(100%-4rem)] md:w-[45%] p-4 rounded border border-slate-200 bg-white shadow">
            <div className="flex items-center justify-between space-x-2 mb-1">
              <div className="font-bold text-slate-900">{etape.titre}</div>
              <time className="font-mono text-xs text-primary bg-primary/10 px-2 py-1 rounded">
                {format(new Date(etape.dateAction), 'dd MMM yyyy', {
                  locale: fr,
                })}
              </time>
            </div>
            <div className="text-slate-500 text-sm">{etape.description}</div>
            <div className="mt-2 text-[10px] font-bold uppercase text-slate-400">
              Validé par : {etape.agentRole.replace('_', ' ')}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
