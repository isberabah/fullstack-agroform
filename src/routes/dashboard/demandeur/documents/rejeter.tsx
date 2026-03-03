import React from 'react'
import { getDocumentRejeter } from '@/data/documents_actions'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/demandeur/documents/rejeter')({
  loader: async () => {
    const data = await getDocumentRejeter()

    return data
  },
  component: RouteComponent,
})

function RouteComponent() {
  const docRejeter = Route.useLoaderData() || []

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Documents Rejetés</h1>
      <p className="text-muted-foreground mt-2">
        Voici les documents rejetés pour votre dossier.
      </p>
      {docRejeter && docRejeter.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {docRejeter.map((doc: any) => (
            <li key={doc.id} className="border p-4 rounded-md">
              <div className="font-medium">{doc.nom}</div>
              <div className="text-sm text-muted-foreground">
                {doc.description}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-muted-foreground">Aucun document rejeté.</p>
      )}
    </div>
  )
}
