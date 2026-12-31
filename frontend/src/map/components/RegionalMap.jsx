import { useCallback, useEffect, useMemo, useRef } from 'react'
import L from 'leaflet'
import { GeoJSON, MapContainer, Marker, Polyline, useMap } from 'react-leaflet'
import { divIcon } from 'leaflet'
import { feature } from 'topojson-client'
import world from 'world-atlas/countries-110m.json'
import { LocateFixed, Minus, Plus } from 'lucide-react'
import { useAppearance } from '../../shared/appearance'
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
// Concrete theme-keyed palettes so Leaflet Canvas updates immediately on theme toggle
// without ever reading stale CSS variables before layout effects commit.
export const MAP_PALETTES = {
  night: {
    water: '#16171A',
    land: '#25262B',
    coast: '#3D3F47',
    grid: '#2E3036',
    label: '#90949E',
    // Preserved cable route colors
    route: '#5fa8a3',
    routeSelected: '#3aa6a0',
    // Fishing activity exposure intensity ramp (low -> peak)
    exposure: ['#8f8273', '#c49464', '#d97d54', '#e85f3c'],
    // K-Means categorical clusters
    kmeans: ['#F2F4F1', '#d97d54', '#7ea3c4', '#c9a96e', '#a38bc4', '#82b39b'],
    // DBSCAN spatial clusters & noise
    dbscan: ['#d97d54', '#7ea3c4', '#c9a96e', '#9ec2b0', '#b894c9', '#e6a57e', '#86a69d', '#d48c9e'],
    noise: '#6e727a',
  },
  day: {
    water: '#E5E8E3',
    land: '#F8F9F7',
    coast: '#B5BBB2',
    grid: '#CDD1CA',
    label: '#585C57',
    // Preserved cable route colors
    route: '#286e73',
    routeSelected: '#1f6f6b',
    // Fishing activity exposure intensity ramp (low -> peak)
    exposure: ['#9c8d7b', '#b8763e', '#c45c30', '#9e351c'],
    // K-Means categorical clusters
    kmeans: ['#1C1D20', '#b5532a', '#2b5f8c', '#8f6b24', '#63498c', '#2b6e52'],
    // DBSCAN spatial clusters & noise
    dbscan: ['#b5532a', '#2b5f8c', '#8f6b24', '#2c6e54', '#6d4785', '#9e5c2b', '#3b665d', '#8c3f53'],
    noise: '#8c9096',
  },
}

function getPalette(mode) {
  return mode === 'day' ? MAP_PALETTES.day : MAP_PALETTES.night
}

function computeExposureRange(features) {
  let minLog = Infinity
  let maxLog = -Infinity
  for (const item of features) {
    const hours = Number(item?.properties?.fishing_hours ?? item?.properties?.hours ?? 0)
    const val = Math.log10(Math.max(0, hours) + 1)
    if (val < minLog) minLog = val
    if (val > maxLog) maxLog = val
  }
  if (!Number.isFinite(minLog) || !Number.isFinite(maxLog)) {
    return { minLog: 0, maxLog: 3 }
  }
  if (maxLog - minLog < 0.001) {
    return { minLog: Math.max(0, minLog - 0.5), maxLog: maxLog + 0.5 }
  }
  return { minLog, maxLog }
}

function getExposureTier(hours, range) {
  const val = Math.log10(Math.max(0, hours) + 1)
  const norm = Math.max(0, Math.min(1, (val - range.minLog) / (range.maxLog - range.minLog)))
  if (norm < 0.25) return 0
  if (norm < 0.5) return 1
  if (norm < 0.78) return 2
  return 3
}

function getPointStyle(item, layer, palette, exposureRange, renderer) {
  const props = item?.properties || {}
  if (layer === 'hotspots') {
    const hours = Number(props.fishing_hours ?? props.hours ?? 0)
    const tier = getExposureTier(hours, exposureRange)
    const color = palette.exposure[tier]
    const radius = Math.min(6.8, Math.max(2.8, 2.5 + Math.log10(Math.max(0, hours) + 1)))
    return {
      renderer,
      radius,
      color,
      weight: tier >= 2 ? 1.1 : 0.75,
      opacity: 0.92,
      fillColor: color,
      fillOpacity: 0.55 + tier * 0.12,
    }
  }

  if (layer === 'kmeans') {
    const raw = props.cluster
    const numeric = Number(raw)
    if (!Number.isFinite(numeric) || numeric < 0) {
      return {
        renderer,
        radius: 3.2,
        color: palette.noise,
        weight: 0.75,
        opacity: 0.65,
        fillColor: palette.noise,
        fillOpacity: 0.45,
      }
    }
    const color = palette.kmeans[Math.abs(Math.trunc(numeric)) % palette.kmeans.length]
    return {
      renderer,
      radius: 4.1,
      color,
      weight: 0.9,
      opacity: 0.92,
      fillColor: color,
      fillOpacity: 0.78,
    }
  }

  // DBSCAN: clearly separate dense spatial clusters from noise/outliers
  const raw = props.spatial_cluster ?? props.cluster ?? -1
  const numeric = Number(raw)
  if (!Number.isFinite(numeric) || numeric < 0) {
    return {
      renderer,
      radius: 2.6,
      color: palette.noise,
      weight: 0.6,
      opacity: 0.55,
      fillColor: palette.noise,
      fillOpacity: 0.38,
    }
  }
  const color = palette.dbscan[Math.abs(Math.trunc(numeric)) % palette.dbscan.length]
  return {
    renderer,
    radius: 4.2,
    color,
    weight: 0.9,
    opacity: 0.95,
    fillColor: color,
    fillOpacity: 0.82,
  }
}

export function getPointLegendItems(layer, mode, features = []) {
  const palette = getPalette(mode)
  const list = Array.isArray(features) ? features : []

  if (layer === 'hotspots') {
    return [
      { label: 'Low', color: palette.exposure[0] },
      { label: 'Moderate', color: palette.exposure[1] },
      { label: 'High', color: palette.exposure[2] },
      { label: 'Peak', color: palette.exposure[3] },
    ]
  }

  if (layer === 'kmeans') {
    const ids = Array.from(
      new Set(
        list
          .map((item) => Number(item?.properties?.cluster))
          .filter((n) => Number.isFinite(n) && n >= 0)
          .map((n) => Math.trunc(n)),
      ),
    ).sort((a, b) => a - b)
    if (!ids.length) {
      return [
        { label: 'Cluster 0', color: palette.kmeans[0] },
        { label: 'Cluster 1', color: palette.kmeans[1] },
        { label: 'Cluster 2', color: palette.kmeans[2] },
      ]
    }
    return ids.map((id) => ({
      label: `Cluster ${id}`,
      color: palette.kmeans[Math.abs(id) % palette.kmeans.length],
    }))
  }

  // DBSCAN legend: show detected clusters (up to 6 most frequent) + Noise
  const counts = new Map()
  let hasNoise = false
  for (const item of list) {
    const numeric = Number(item?.properties?.spatial_cluster ?? item?.properties?.cluster ?? -1)
    if (!Number.isFinite(numeric) || numeric < 0) {
      hasNoise = true
    } else {
      const id = Math.trunc(numeric)
      counts.set(id, (counts.get(id) || 0) + 1)
    }
  }
  const topClusters = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([id]) => ({
      label: `Cluster ${id}`,
      color: palette.dbscan[Math.abs(id) % palette.dbscan.length],
    }))
  if (hasNoise || !topClusters.length) {
    topClusters.push({ label: 'Noise / outlier', color: palette.noise })
  }
  return topClusters
}

const makeLabelIcon = (text, color) =>
  divIcon({
    className: 'pointer-events-none whitespace-nowrap text-center font-mono text-[11px] font-normal tracking-[0.14em]',
    html: `<span style="color:${color}">${text}</span>`,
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

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char])
}

function MapControls({ selectedBounds, studyBounds, waterColor }) {
  const map = useMap()

  useEffect(() => {
    map.getContainer().style.backgroundColor = waterColor
  }, [map, waterColor])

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
    <div className="absolute top-3 right-3 z-[500] grid gap-1">
      {controls.map(([Icon, label, action]) => (
        <button
          type="button"
          key={label}
          aria-label={label}
          title={label}
          onClick={action}
          className="grid size-9 place-items-center rounded-md border border-line-strong bg-panel text-ink transition-colors duration-150 hover:bg-inverse hover:text-inverse-ink"
        >
          <Icon size={16} strokeWidth={1.5} />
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
  const { mode } = useAppearance() || { mode: 'night' }
  const palette = getPalette(mode)

  // Per-map canvas renderer avoids sharing a singleton across route transitions and prevents memory leaks.
  const canvasRenderer = useMemo(() => L.canvas({ padding: 0.5 }), [])

  const gridRef = useRef(null)
  const landRef = useRef(null)
  const cablesRef = useRef(null)
  const pointsRef = useRef(null)

  const cableFeatures = useMemo(() => (Array.isArray(cablesData?.features) ? cablesData.features : []), [cablesData])
  const pointFeatures = useMemo(() => (Array.isArray(pointsData?.features) ? pointsData.features : []), [pointsData])

  const exposureRange = useMemo(() => computeExposureRange(pointFeatures), [pointFeatures])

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

  const routeStyle = useCallback(
    (item) => {
      const isSelected = Boolean(selectedId) && extractCableId(item) === String(selectedId)
      return {
        renderer: canvasRenderer,
        color: isSelected ? palette.routeSelected : palette.route,
        opacity: selectedId ? 1 : 0.62,
        weight: isSelected ? 2.5 : 1.25,
      }
    },
    [selectedId, palette.route, palette.routeSelected, canvasRenderer],
  )

  const onCableFeature = useCallback((item, layerItem) => {
    const id = extractCableId(item)
    const name = extractCableName(item)
    const region = extractCableRegion(item)
    layerItem.bindPopup(
      `<strong>${escapeHtml(name)}</strong><p>${escapeHtml(id)}${region ? ` · ${escapeHtml(region)}` : ''}</p><a href="/cables?cable=${encodeURIComponent(id)}">View cable details</a>`,
    )
  }, [])

  const pointToLayer = useCallback(
    (item, latlng) => L.circleMarker(latlng, getPointStyle(item, layer, palette, exposureRange, canvasRenderer)),
    [layer, palette, exposureRange, canvasRenderer],
  )

  const onPointFeature = useCallback(
    (item, layerItem) => {
      const props = item.properties || {}
      const group = layer === 'kmeans' ? props.cluster : props.spatial_cluster ?? props.cluster ?? -1
      const subtitle =
        layer === 'hotspots'
          ? 'Fishing activity location'
          : Number(group) < 0
            ? `${layer.toUpperCase()} · Noise`
            : `${layer.toUpperCase()} · Cluster ${group}`
      const hours = number(Number(props.fishing_hours ?? props.hours ?? 0))
      const distance = props.avg_nearest_cable_km
      layerItem.bindPopup(
        `<strong>${escapeHtml(subtitle)}</strong><p>${hours} fishing hrs</p><p>Cable distance: ${distance !== undefined && distance !== null ? `${escapeHtml(distance)} km` : 'N/A'}</p>`,
      )
    },
    [layer],
  )

  // Synchronize all existing Leaflet Canvas layers in-place when theme or mode changes.
  // Preserves current zoom, pan, popups, and avoids recreating MapContainer.
  useEffect(() => {
    gridRef.current?.setStyle({
      color: palette.grid,
      weight: 0.75,
      opacity: 0.65,
      dashArray: '2 5',
    })
    landRef.current?.setStyle({
      color: palette.coast,
      weight: 1,
      fillColor: palette.land,
      fillOpacity: 1,
      opacity: 1,
    })
    cablesRef.current?.setStyle(routeStyle)
    if (pointsRef.current) {
      pointsRef.current.eachLayer((subLayer) => {
        if (subLayer.feature && typeof subLayer.setStyle === 'function') {
          const next = getPointStyle(subLayer.feature, layer, palette, exposureRange, canvasRenderer)
          subLayer.setStyle(next)
          if (typeof subLayer.setRadius === 'function') {
            subLayer.setRadius(next.radius)
          }
        }
      })
    }
  }, [mode, palette, routeStyle, layer, exposureRange, canvasRenderer])

  const labelIcons = useMemo(
    () => labels.map(([text, lat, lng]) => ({ text, lat, lng, icon: makeLabelIcon(text, palette.label) })),
    [palette.label],
  )

  return (
    <div
      role="region"
      aria-label="Interactive study map"
      style={{ backgroundColor: palette.water }}
      className="relative isolate h-full min-h-[256px] overflow-hidden rounded-lg border border-line"
    >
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
        style={{ backgroundColor: palette.water }}
        className="absolute inset-0 h-full w-full"
      >
        <Polyline
          ref={gridRef}
          positions={grid}
          interactive={false}
          renderer={canvasRenderer}
          pathOptions={{ color: palette.grid, weight: 0.75, opacity: 0.65, dashArray: '2 5' }}
        />
        <GeoJSON
          ref={landRef}
          data={land}
          interactive={false}
          style={{
            renderer: canvasRenderer,
            color: palette.coast,
            weight: 1,
            fillColor: palette.land,
            fillOpacity: 1,
            opacity: 1,
          }}
        />
        {labelIcons.map(({ text, lat, lng, icon }) => (
          <Marker
            key={`${text}-${mode}`}
            position={[lat, lng]}
            icon={icon}
            interactive={false}
            keyboard={false}
            zIndexOffset={-200}
          />
        ))}
        {routes && visibleCables.length > 0 && (
          <GeoJSON
            ref={cablesRef}
            key={`cables-${selectedId || 'all'}`}
            data={{ type: 'FeatureCollection', features: visibleCables }}
            style={routeStyle}
            onEachFeature={onCableFeature}
          />
        )}
        {markers && visiblePoints.length > 0 && (
          <GeoJSON
            ref={pointsRef}
            key={`points-${layer}-${selectedId || 'all'}-${pointFeatures.length}`}
            data={{ type: 'FeatureCollection', features: visiblePoints }}
            pointToLayer={pointToLayer}
            onEachFeature={onPointFeature}
          />
        )}
        <MapControls selectedBounds={selectedBounds} studyBounds={studyBounds} waterColor={palette.water} />
      </MapContainer>
      <div className="pointer-events-none absolute top-3 left-3 z-[450] flex items-center gap-2 rounded-md border border-line-strong bg-panel px-2.5 py-1 font-mono text-[11px] text-ink">
        <span className="size-1.5 rounded-full bg-ink" aria-hidden="true" />
        <span>{regionLabel}</span>
      </div>
      <div className="pointer-events-none absolute right-2 bottom-2 z-[450] rounded bg-panel/90 px-1.5 py-0.5 font-mono text-[11px] text-muted">
        Natural Earth
      </div>
    </div>
  )
}
