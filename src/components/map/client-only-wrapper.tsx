import React, { useState } from 'react'
import type { MapProps } from '@/components/map/MapInner'

// Un composant interne pour gérer le chargement client-side uniquement
export function ClientOnlyMap({ lat, lng, onLocationSelect }: MapProps) {
  const [Component, setComponent] =
    useState<React.ComponentType<MapProps> | null>(null)

  React.useEffect(() => {
    // L'importation dynamique ici garantit que Leaflet n'est chargé que sur le navigateur
    import('@/components/map/MapInner').then((mod) => {
      setComponent(() => mod.default)
    })
  }, [])

  if (!Component) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-muted">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            Chargement de la carte...
          </p>
        </div>
      </div>
    )
  }

  return <Component lat={lat} lng={lng} onLocationSelect={onLocationSelect} />
}
