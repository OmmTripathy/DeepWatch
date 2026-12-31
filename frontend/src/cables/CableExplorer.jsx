import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@mui/material'
import { ArrowUpRight, Clock3, Grid2X2, LoaderCircle, Ruler } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import RegionalMap from '../map/components/RegionalMap'
import { getCables as getMapCables, getClusters, getHotspots } from '../map/mapApi'
import { EmptyState, Metric, PageHeading, PanelHeading, panel, QueryState } from '../shared/ui'
import {
  cableLines,
  computeHotspotBounds,
  extractCableId,
  extractCableName,
  extractCableRegion,
  extractRegionalCableIds,
  isCableInBounds,
} from '../shared/dataUtils'
import { decimalNumber, number } from '../shared/format'
import CableList from './components/CableList'
import { formatCableShortName } from './cableDetailsData'
import { getCables, getExposure } from './cableApi'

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

function computeMedian(values) {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
}

async function fetchCableExposure(id) {
  try {
    return await getExposure(id)
  } catch (error) {
    if (error?.response?.status === 404) {
      return {
        cable: id,
        fishing_hours: 0,
        locations: 0,
        no_match: true,
      }
    }
    throw error
  }
}

export default function CableExplorer() {
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('')

  const cables = useQuery({ queryKey: ['cables'], queryFn: getCables })
  const mapCables = useQuery({ queryKey: ['map-cables'], queryFn: getMapCables })
  const hotspots = useQuery({ queryKey: ['map-hotspots'], queryFn: getHotspots })
  // DBSCAN rows include both most_associated_cable and avg_nearest_cable_km from the ML dataset.
  const dbscan = useQuery({ queryKey: ['map-clusters', 'dbscan'], queryFn: () => getClusters('dbscan') })

  const enrichedCables = useMemo(() => {
    const rawList = Array.isArray(cables.data) ? cables.data : []
    const hotspotFeatures = Array.isArray(hotspots.data?.features) ? hotspots.data.features : []
    const mapFeatures = Array.isArray(mapCables.data?.features) ? mapCables.data.features : []
    const bounds = computeHotspotBounds(hotspotFeatures)
    const regionalIds = extractRegionalCableIds(hotspotFeatures)
    const geoById = new Map()
    for (const feature of mapFeatures) {
      geoById.set(extractCableId(feature), feature)
    }

    const seen = new Set()
    const items = []
    for (const item of rawList) {
      const id = extractCableId(item)
      if (!id || seen.has(id)) continue
      seen.add(id)
      const name = extractCableName(item)
      const region = extractCableRegion(item)
      const geoFeature = geoById.get(id) || item
      const inRegion =
        Boolean(item.in_study_region) ||
        regionalIds.has(id.toLowerCase()) ||
        regionalIds.has(name.toLowerCase()) ||
        isCableInBounds(geoFeature, bounds, 3)
      items.push({
        id,
        name,
        shortName: formatCableShortName(name, id),
        region,
        inRegion,
        fishing_hours: Number(item.fishing_hours ?? 0),
        locations: Number(item.locations ?? 0),
      })
    }

    const labelCounts = new Map()
    for (const item of items) {
      labelCounts.set(item.shortName, (labelCounts.get(item.shortName) || 0) + 1)
    }
    const normalized = items.map((item) => ({
      ...item,
      shortName: labelCounts.get(item.shortName) > 1 ? item.name : item.shortName,
    }))

    normalized.sort((a, b) => {
      if (a.inRegion !== b.inRegion) return a.inRegion ? -1 : 1
      if (b.fishing_hours !== a.fishing_hours) return b.fishing_hours - a.fishing_hours
      return a.shortName.localeCompare(b.shortName)
    })
    return normalized
  }, [cables.data, mapCables.data, hotspots.data])

  const matches = useMemo(() => {
    const term = filter.trim().toLowerCase()
    if (!term) return enrichedCables
    return enrichedCables.filter((item) =>
      `${item.shortName} ${item.name} ${item.region}`.toLowerCase().includes(term),
    )
  }, [enrichedCables, filter])

  const requestedId = params.get('cable')
  const selected =
    enrichedCables.find(({ id }) => id === requestedId) ??
    matches[0] ??
    enrichedCables[0]

  const exposure = useQuery({
    queryKey: ['cable-exposure', selected?.id],
    queryFn: () => fetchCableExposure(selected.id),
    enabled: Boolean(selected?.id),
  })

  const distanceStats = useMemo(() => {
    if (!selected) return { median: null, matchedCount: 0 }
    const targetName = selected.name.trim().toLowerCase()
    const targetId = selected.id.trim().toLowerCase()

    const dbscanFeatures = Array.isArray(dbscan.data?.features) ? dbscan.data.features : []
    const dbscanDistances = []
    for (const feature of dbscanFeatures) {
      const props = feature?.properties || {}
      const associated = String(props.most_associated_cable ?? '').trim().toLowerCase()
      if (!associated || (associated !== targetName && associated !== targetId)) continue
      const d = Number(props.avg_nearest_cable_km)
      if (Number.isFinite(d) && d >= 0) dbscanDistances.push(d)
    }
    if (dbscanDistances.length > 0) {
      return { median: computeMedian(dbscanDistances), matchedCount: dbscanDistances.length }
    }

    const mapFeatures = Array.isArray(mapCables.data?.features) ? mapCables.data.features : []
    const selectedFeature = mapFeatures.find((item) => extractCableId(item) === selected.id)
    if (!selectedFeature) return { median: null, matchedCount: 0 }
    const lines = cableLines(selectedFeature)
    if (!lines.length) return { median: null, matchedCount: 0 }

    const hotspotFeatures = Array.isArray(hotspots.data?.features) ? hotspots.data.features : []
    const spatialDistances = []
    for (const feature of hotspotFeatures) {
      const coords = feature?.geometry?.coordinates
      if (!Array.isArray(coords) || coords.length < 2) continue
      const lon = Number(coords[0])
      const lat = Number(coords[1])
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue
      if (!isPointNearCable(lon, lat, lines, 10)) continue
      const d = Number(feature?.properties?.avg_nearest_cable_km)
      if (Number.isFinite(d) && d >= 0) spatialDistances.push(d)
    }
    return { median: computeMedian(spatialDistances), matchedCount: spatialDistances.length }
  }, [selected, dbscan.data, hotspots.data, mapCables.data])

  const hours = Number(exposure.data?.fishing_hours ?? 0)
  const locations = Number(exposure.data?.locations ?? 0)
  const distance =
    exposure.data?.avg_nearest_cable_km ??
    exposure.data?.median_distance_km ??
    distanceStats.median
  const hasExposure = Boolean(exposure.data) && (hours > 0 || locations > 0) && !exposure.data?.no_match

  return (
    <>
      <PageHeading
        eyebrow="Route intelligence"
        title="Cable Explorer"
        description="Inspect the 2024 fishing activity assigned to the nearest submarine cable route."
      />
      {cables.isLoading || cables.isError ? (
        <QueryState query={cables} errorMessage="Cable list could not be loaded." />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(240px,1fr)_minmax(0,2.4fr)]">
          <CableList
            items={matches}
            filter={filter}
            setFilter={setFilter}
            selected={selected?.id}
            onSelect={(id) => setParams({ cable: id }, { replace: true })}
          />
          <section className={`${panel} p-4 sm:p-5`}>
            {!selected ? (
              <EmptyState title="No cable selected">
                Select a route from the directory to view its details.
              </EmptyState>
            ) : (
              <>
                <PanelHeading
                  title={selected.shortName}
                  description={
                    selected.name !== selected.shortName
                      ? selected.name
                      : selected.region || 'Indian Ocean to Western Pacific'
                  }
                >
                  <Button
                    component={Link}
                    to={`/map?cable=${encodeURIComponent(selected.id)}`}
                    variant="outlined"
                    endIcon={<ArrowUpRight size={15} />}
                  >
                    View on map
                  </Button>
                </PanelHeading>

                {exposure.isLoading ? (
                  <div className="grid min-h-40 place-content-center justify-items-center gap-2 text-sm text-muted">
                    <LoaderCircle className="animate-spin text-signal" />
                    Loading exposure summary…
                  </div>
                ) : exposure.isError ? (
                  <EmptyState title="Could not retrieve exposure summary">
                    The backend returned an unexpected error while checking exposure records for {selected.name}.
                  </EmptyState>
                ) : hasExposure ? (
                  <div className="my-4 grid gap-2 sm:grid-cols-3">
                    <Metric
                      icon={Clock3}
                      color="var(--dw-signal)"
                      label="Fishing hours"
                      value={number(hours)}
                      detail="Nearest-assigned effort"
                    />
                    <Metric
                      icon={Grid2X2}
                      color="var(--dw-lunar)"
                      label="Grid locations"
                      value={number(locations)}
                      detail="Nearest-assigned grids"
                    />
                    <Metric
                      icon={Ruler}
                      color="var(--dw-solar)"
                      label="Median distance"
                      value={distance === null ? '—' : decimalNumber(distance)}
                      unit={distance === null ? undefined : 'km'}
                      detail={
                        distanceStats.matchedCount > 0
                          ? `From ${number(distanceStats.matchedCount)} grid cells`
                          : 'Approximate proximity'
                      }
                    />
                  </div>
                ) : (
                  <div className="my-4 rounded-xl border border-line bg-sidebar p-4">
                    <div className="mb-3 grid gap-2 sm:grid-cols-2">
                      <Metric
                        icon={Clock3}
                        color="var(--dw-muted)"
                        label="Fishing hours"
                        value="0"
                        detail="No matching records"
                      />
                      <Metric
                        icon={Grid2X2}
                        color="var(--dw-muted)"
                        label="Grid locations"
                        value="0"
                        detail="No matching records"
                      />
                    </div>
                    <p className="text-sm leading-relaxed text-muted">
                      Zero fishing exposure recorded for <strong className="text-ink">{selected.name}</strong> in the 2024 dataset.
                      {!selected.inRegion
                        ? ' This cable lies outside the primary regional fishing window.'
                        : ' No hotspot grid locations were nearest-assigned to this route.'}
                    </p>
                  </div>
                )}

                <div className="mt-4 h-[350px]">
                  <RegionalMap
                    cablesData={mapCables.data}
                    pointsData={hotspots.data}
                    hotspotBoundsSource={hotspots.data}
                    selectedId={selected.id}
                    markers={selected.inRegion}
                    regionLabel={selected.inRegion ? 'Indian Ocean' : 'Route reference'}
                  />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Each hotspot location is assigned to the nearest submarine cable route. Proximity indicators do not confirm seabed contact or cable damage.
                </p>
              </>
            )}
          </section>
        </div>
      )}
    </>
  )
}
