// components/MapInner.tsx
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

export interface MapProps {
  lat: number | null
  lng: number | null
  onLocationSelect: (lat: number, lng: number) => void
}

function ClickHandler({
  onLocationSelect,
}: {
  onLocationSelect: (lat: number, lng: number) => void
}) {
  useMapEvents({
    click(e: any) {
      onLocationSelect(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()
  if (lat && lng) map.setView([lat, lng], map.getZoom())
  return null
}

export default function MapInner({ lat, lng, onLocationSelect }: MapProps) {
  // Coordonnées par défaut (Centre de l'Algérie) si null
  const center: [number, number] = lat && lng ? [lat, lng] : [34.0, 3.0]

  return (
    <MapContainer
      center={center}
      zoom={6}
      className="h-full w-full cursor-crosshair"
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {/* On n'affiche le marqueur que si on a des coordonnées */}
      {lat && lng && <Marker position={[lat, lng]} />}

      {/* Écoute le clic pour renvoyer les données au formulaire */}
      <ClickHandler onLocationSelect={onLocationSelect} />

      {/* Recentrer si les valeurs changent manuellement */}
      {lat && lng && <RecenterMap lat={lat} lng={lng} />}
    </MapContainer>
  )
}
