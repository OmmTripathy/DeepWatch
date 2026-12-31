import { useCallback, useEffect, useMemo } from 'react'
import L from 'leaflet'
import { GeoJSON, MapContainer, Marker, Polyline, useMap } from 'react-leaflet'
import { divIcon } from 'leaflet'
import { feature } from 'topojson-client'
import world from 'world-atlas/countries-110m.json'
import { LocateFixed, Minus, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { number } from '../../shared/format'
import {
  cableLines,
  computeHotspotBounds,
  extractCableId,
  extractCableName,
  extractCableRegion,
  getCableBounds,
} from '../../shared/dataUtils'

const land = feature(world, world.objects.countries)
const grid = [
  ...Array.from({ length: 35 }, (_, i) => [[-80, i * 10 - 170], [80, i * 10 - 170]]),
  ...Array.from({ length: 15 }, (_, i) => [[i * 10 - 70, -179.99], [i * 10 - 70, 179.99]]),
]
const labels = [
  ['ARABIAN SEA', 14.8, 61.3],
  ['INDIAN OCEAN', -16, 75],
  ['BAY OF BENGAL', 13.2, 88.7],
  ['INDIA', 23.5, 78],
  ['EAST AFRICA', -1.5, 34],
  ['AUSTRALIA', -23, 123],
  ['INDONESIA', -2, 112],
  ['EQUATOR', 0.8, 56],
]
const canvasRenderer = L.canvas({ padding: 0.5 })

// Leaflet Canvas needs concrete color values; it cannot draw CSS var(...) strings.
function mapColor(name, fallback) {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

const labelIcon = (text) =>
  divIcon({
    className: 'pointer-events-none whitespace-nowrap text-center font-display text-[12px] font-semibold tracking-[.12em] text-[color:var(--dw-map-label)]',
    html: text,
    iconSize: [152, 18],
    iconAnchor: [76, 9],
  })

const KM_PER_DEG_LAT = 111.32

function distancePointToSegmentKm(lat, lon, lat1, lon1, lat2, lon2) {
  const cosLat = Math.cos(((lat + lat1 + lat2) / 3) * (Math.PI / 180))
  const px = lon * KM_PER_DEG_LAT * cosLat
  const py = lat * KM_PER_DEG_LAT
  const x1 = lon1 * KM_PER_DEG_LAT * cosLat
  const y1 = lat1 * KM_PER_DEG_LAT
  const x2 = lon2 * KM_PER_DEG_LAT * cosLat
  const y2 = lat2 * KM_PER_DEG_LAT
  const dx = x2 - x1
  const dy = y2 - y1
  const lenSq = dx * dx + dy * dy
  const t = lenSq > 0 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq)) : 0
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))
}

function isPointNearCable(lon, lat, lines, maxKm = 10) {
  for (const line of lines) {
    for (let i = 0; i < line.length - 1; i += 1) {
      const [lat1, lon1] = line[i]
      const [lat2, lon2] = line[i + 1]
      if (distancePointToSegmentKm(lat, lon, lat1, lon1, lat2, lon2) <= maxKm) {
        return true
      }
    }
  }
  return false
}

function kmeansColor(group) {
  const numeric = Number(group)
  if (!Number.isFinite(numeric) || numeric < 0) return mapColor('--dw-noise', '#a8a0bd')
  const palette = ['--dw-series-1', '--dw-series-4', '--dw-series-3']
  return mapColor(palette[Math.abs(Math.trunc(numeric)) % palette.length], '#b699ff')
}

function clusterColor(group) {
  const numeric = Number(group)
  if (!Number.isFinite(numeric) || numeric < 0) return mapColor('--dw-noise', '#a8a0bd')
  return mapColor(`--dw-series-${(Math.abs(Math.trunc(numeric)) % 7) + 1}`, '#b699ff')
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char])
}

function MapControls({ selectedBounds, studyBounds }) {
  const map = useMap()

  const fitStudyRegion = useCallback(() => {
    if (studyBounds) {
      map.fitBounds(studyBounds, { padding: [36, 36], maxZoom: 6, animate: true, duration: 0.35 })
      return
    }
    const width = map.getSize().x
    map.setView([8, 68], width >= 600 ? 3.2 : width >= 440 ? 2.7 : 2.3, { animate: true, duration: 0.35 })
  }, [map, studyBounds])

  useEffect(() => {
    const resize = new ResizeObserver(() => map.invalidateSize({ pan: false, debounceMoveend: true }))
    resize.observe(map.getContainer())
    return () => resize.disconnect()
  }, [map])

  useEffect(() => {
    if (selectedBounds) {
      map.fitBounds(selectedBounds, { padding: [44, 44], maxZoom: 6, animate: true, duration: 0.35 })
    } else {
      fitStudyRegion()
    }
  }, [map, selectedBounds, fitStudyRegion])

  const controls = [
    [Plus, 'Zoom in', () => map.zoomIn(0.5)],
    [Minus, 'Zoom out', () => map.zoomOut(0.5)],
    [LocateFixed, 'Reset to study region', fitStudyRegion],
  ]

  return (
    <div className="absolute top-3 right-3 z-[500] grid gap-1.5">
      {controls.map(([Icon, label, action]) => (
        <button
          type="button"
          key={label}
          aria-label={label}
          title={label}
          onClick={action}
          className="grid size-11 place-items-center rounded-lg border border-line bg-panel text-ink shadow-md transition-colors hover:border-signal hover:text-signal"
        >
          <Icon size={17} />
        </button>
      ))}
    </div>
  )
}

export default function RegionalMap({
  cablesData,
  pointsData,
  hotspotBoundsSource,
  layer = 'hotspots',
  routes = true,
  markers = true,
  selectedId,
  regionLabel = 'Study region',
}) {
  const cableFeatures = useMemo(() => (Array.isArray(cablesData?.features) ? cablesData.features : []), [cablesData])
  const pointFeatures = useMemo(() => (Array.isArray(pointsData?.features) ? pointsData.features : []), [pointsData])

  const studyBounds = useMemo(() => {
    const source = Array.isArray(hotspotBoundsSource?.features) ? hotspotBoundsSource.features : pointFeatures
    return computeHotspotBounds(source)
  }, [hotspotBoundsSource, pointFeatures])

  const selectedCable = useMemo(
    () => (selectedId ? cableFeatures.find((item) => extractCableId(item) === String(selectedId)) : null),
    [cableFeatures, selectedId],
  )
  const selectedBounds = useMemo(() => (selectedCable ? getCableBounds(selectedCable) : null), [selectedCable])

  const visibleCables = useMemo(
    () => (selectedCable ? [selectedCable] : cableFeatures),
    [selectedCable, cableFeatures],
  )

  const visiblePoints = useMemo(() => {
    if (!selectedCable) return pointFeatures
    const targetName = extractCableName(selectedCable).trim().toLowerCase()
    const targetId = extractCableId(selectedCable).trim().toLowerCase()
    const lines = cableLines(selectedCable)
    return pointFeatures.filter((item) => {
      const props = item?.properties || {}
      const associated = String(props.most_associated_cable ?? '').trim().toLowerCase()
      if (associated) {
        return associated === targetName || associated === targetId
      }
      const coords = item?.geometry?.coordinates
      if (!Array.isArray(coords) || coords.length < 2) return false
      const lon = Number(coords[0])
      const lat = Number(coords[1])
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false
      return isPointNearCable(lon, lat, lines, 10)
    })
  }, [selectedCable, pointFeatures])

  const routeStyle = useCallback((item) => {
    const isSelected = Boolean(selectedId) && extractCableId(item) === String(selectedId)
    return {
      renderer: canvasRenderer,
      color: isSelected ? mapColor('--dw-signal', '#c5adff') : mapColor('--dw-lunar', '#9bb2ff'),
      opacity: selectedId ? 1 : 0.52,
      weight: isSelected ? 3 : 1.35,
    }
  }, [selectedId])

  const onCableFeature = useCallback((item, layerItem) => {
    const id = extractCableId(item)
    const name = extractCableName(item)
    const region = extractCableRegion(item)
    layerItem.bindPopup(
      `<strong>${escapeHtml(name)}</strong><p>${escapeHtml(id)}${region ? ` · ${escapeHtml(region)}` : ''}</p><a href="/cables?cable=${encodeURIComponent(id)}">View cable details</a>`,
    )
  }, [])

  const pointToLayer = useCallback((item, latlng) => {
    const props = item.properties || {}
    const hours = Number(props.fishing_hours ?? props.hours ?? 0)
    const group = layer === 'kmeans' ? props.cluster : props.spatial_cluster ?? props.cluster ?? -1
    const isHotspot = layer === 'hotspots'
    const color = isHotspot
      ? mapColor('--dw-solar', '#ffab87')
      : layer === 'kmeans'
        ? kmeansColor(group)
        : clusterColor(group)
    const radius = isHotspot ? Math.min(7, Math.max(3.2, 2.5 + Math.log10(hours + 1))) : 3.8
    return L.circleMarker(latlng, {
      renderer: canvasRenderer,
      radius,
      color,
      weight: isHotspot ? 1.5 : 1,
      opacity: isHotspot ? 0.92 : 0.88,
      fillColor: color,
      fillOpacity: isHotspot ? 0.76 : 0.72,
    })
  }, [layer])

  const onPointFeature = useCallback((item, layerItem) => {
    const props = item.properties || {}
    const group = layer === 'kmeans' ? props.cluster : props.spatial_cluster ?? props.cluster ?? -1
    const subtitle = layer === 'hotspots'
      ? 'Fishing activity location'
      : Number(group) < 0 ? `${layer.toUpperCase()} · Noise` : `${layer.toUpperCase()} · Cluster ${group}`
    const hours = number(Number(props.fishing_hours ?? props.hours ?? 0))
    const distance = props.avg_nearest_cable_km
    layerItem.bindPopup(
      `<strong>${escapeHtml(subtitle)}</strong><p>${hours} fishing hours</p><p>Cable distance: ${distance !== undefined && distance !== null ? `${escapeHtml(distance)} km` : 'N/A'}</p>`,
    )
  }, [layer])

  return (
    <div role="region" aria-label="Interactive study map" className="relative isolate h-full min-h-[255px] overflow-hidden rounded-xl border border-line bg-(--dw-map-water)">
      <MapContainer
        center={[8, 68]}
        zoom={3.2}
        zoomSnap={0.25}
        zoomDelta={0.5}
        minZoom={1.5}
        maxZoom={8}
        maxBounds={[[-86, -185], [86, 185]]}
        zoomControl={false}
        attributionControl={false}
        preferCanvas
        scrollWheelZoom={false}
        fadeAnimation
        zoomAnimation
        markerZoomAnimation={false}
        className="absolute inset-0 h-full w-full bg-(--dw-map-water)!"
      >
        <Polyline positions={grid} interactive={false} renderer={canvasRenderer} pathOptions={{ color: mapColor('--dw-map-grid', '#665688'), weight: 1, opacity: 0.42, dashArray: '2 5' }} />
        <GeoJSON data={land} interactive={false} style={{ renderer: canvasRenderer, color: mapColor('--dw-map-coast', '#4b4163'), weight: 1, fillColor: mapColor('--dw-map-land', '#29243f'), fillOpacity: 1, opacity: 0.95 }} />
        {labels.map(([text, lat, lng]) => (
          <Marker key={text} position={[lat, lng]} icon={labelIcon(text)} interactive={false} keyboard={false} zIndexOffset={-200} />
        ))}
        {routes && visibleCables.length > 0 && (
          <GeoJSON key={`cables-${selectedId || 'all'}`} data={{ type: 'FeatureCollection', features: visibleCables }} style={routeStyle} onEachFeature={onCableFeature} />
        )}
        {markers && visiblePoints.length > 0 && (
          <GeoJSON key={`points-${layer}-${selectedId || 'all'}`} data={{ type: 'FeatureCollection', features: visiblePoints }} pointToLayer={pointToLayer} onEachFeature={onPointFeature} />
        )}
        <MapControls selectedBounds={selectedBounds} studyBounds={studyBounds} />
      </MapContainer>
      <div className="pointer-events-none absolute top-3 left-3 z-[450] flex items-center gap-2 rounded-lg border border-line bg-panel px-2.5 py-1.5 font-display text-sm font-semibold text-ink">
        <span className="size-1.5 rounded-full bg-signal" />
        {regionLabel}
      </div>
      <div className="pointer-events-none absolute right-1 bottom-1 z-[450] rounded bg-panel px-1.5 text-[12px] text-muted">Natural Earth</div>
    </div>
  )
}
