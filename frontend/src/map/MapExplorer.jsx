import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, Info } from 'lucide-react'
import { useAppearance } from '../shared/appearance'
import { PageHeading, PanelHeading, panel, QueryState } from '../shared/ui'
import {
  computeHotspotBounds,
  extractCableId,
  extractCableName,
  extractRegionalCableIds,
  isCableInBounds,
} from '../shared/dataUtils'
import { getCables, getClusters, getHotspots } from './mapApi'
import RegionalMap, { getPointLegendItems } from './components/RegionalMap'
import LayerControls from './components/LayerControls'

function formatSegmentLabel(segment) {
  const cleaned = segment.trim()
  if (!cleaned) return ''
  const acronymMatch = cleaned.match(/\(([^()]{2,14})\)/)
  if (acronymMatch && cleaned.length > 18) {
    return acronymMatch[1].trim().toUpperCase()
  }
  const stripped = cleaned
    .replace(/\b(submarine cable system|cable system|submarine cable|cable network|cable|system)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  return stripped || cleaned
}

function formatRouteLabel(name, fallbackId) {
  const raw = String(name || fallbackId || '').trim()
  if (!raw) return 'Route'
  if (raw.includes('/')) {
    const parts = raw.split('/').map(formatSegmentLabel).filter(Boolean)
    if (parts.length) return parts.join(' / ')
  }
  return formatSegmentLabel(raw)
}

const layerNotes = {
  hotspots:
    'Point color and size reflect fishing exposure intensity (log-scaled fishing hours) across the Indian Ocean to Western Pacific study window.',
  kmeans:
    'Colors distinguish actual K-Means behavioral cluster assignments based on fishing-hour shares by gear type.',
  dbscan:
    'Colors distinguish detected DBSCAN spatial clusters. Muted gray points represent noise/outliers below the density threshold.',
}

export default function MapExplorer() {
  const { mode } = useAppearance() || { mode: 'night' }
  const [params, setParams] = useSearchParams()
  const [layer, setLayer] = useState('hotspots')
  const [routes, setRoutes] = useState(true)
  const [markers, setMarkers] = useState(true)

  const cables = useQuery({ queryKey: ['map-cables'], queryFn: getCables })
  const hotspots = useQuery({ queryKey: ['map-hotspots'], queryFn: getHotspots })
  const clusters = useQuery({
    queryKey: ['map-clusters', layer],
    queryFn: () => getClusters(layer),
    enabled: layer !== 'hotspots',
  })

  const pointData = layer === 'hotspots' ? hotspots.data : clusters.data

  const legendItems = useMemo(
    () => getPointLegendItems(layer, mode, pointData?.features),
    [layer, mode, pointData?.features],
  )

  const routeOptions = useMemo(() => {
    const features = Array.isArray(cables.data?.features) ? cables.data.features : []
    const hotspotFeatures = Array.isArray(hotspots.data?.features) ? hotspots.data.features : []
    const bounds = computeHotspotBounds(hotspotFeatures)
    const regionalIds = extractRegionalCableIds(hotspotFeatures)
    const seen = new Set()
    const list = []
    for (const item of features) {
      const id = extractCableId(item)
      if (!id || seen.has(id)) continue
      seen.add(id)
      const name = extractCableName(item)
      const inRegion =
        regionalIds.has(id.toLowerCase()) ||
        regionalIds.has(name.toLowerCase()) ||
        isCableInBounds(item, bounds, 3)
      const label = formatRouteLabel(name, id)
      list.push({ id, name, label, inRegion })
    }
    const labelCounts = new Map()
    for (const item of list) {
      labelCounts.set(item.label, (labelCounts.get(item.label) || 0) + 1)
    }
    const normalized = list.map((item) => ({
      ...item,
      label: labelCounts.get(item.label) > 1 ? item.name : item.label,
    }))
    normalized.sort((a, b) => {
      if (a.inRegion !== b.inRegion) return a.inRegion ? -1 : 1
      return a.label.localeCompare(b.label)
    })
    return normalized
  }, [cables.data, hotspots.data])

  const selectedCable = params.get('cable') ?? ''

  return (
    <>
      <PageHeading
        eyebrow="Spatial analysis"
        title="Map explorer"
        description="Explore fishing activity, behavioral clusters, and geographic density along submarine cable routes"
      />
      {cables.isLoading || hotspots.isLoading ? (
        <QueryState query={cables.isLoading ? cables : hotspots} errorMessage="Map data could not be loaded" />
      ) : cables.isError || hotspots.isError ? (
        <QueryState query={cables.isError ? cables : hotspots} errorMessage="Map data could not be loaded" />
      ) : (
        <section className={`${panel} p-5`}>
          <PanelHeading
            title="Study region map"
            description="Pan, zoom, and select routes or markers to inspect the study data"
          >
            <label className="flex items-center gap-2.5 text-[13px] text-secondary">
              <span className="shrink-0">Focus route</span>
              <span className="relative inline-flex items-center">
                <select
                  aria-label="Focus route"
                  value={selectedCable}
                  onChange={(event) => {
                    setParams(event.target.value ? { cable: event.target.value } : {})
                    setRoutes(true)
                  }}
                  className="h-9 min-w-[180px] max-w-[260px] appearance-none rounded-md border border-line-strong bg-panel pr-8 pl-3 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-raised focus:border-ink focus:outline-none"
                >
                  <option value="" className="bg-panel text-ink">All routes</option>
                  {routeOptions.map(({ id, name, label }) => (
                    <option key={id} value={id} title={name} className="bg-panel text-ink">
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 text-muted"
                />
              </span>
            </label>
          </PanelHeading>

          <div className="mt-4 mb-4 border-t border-line pt-4">
            <LayerControls {...{ layer, setLayer, routes, setRoutes, markers, setMarkers }} />
          </div>

          <div className="h-[clamp(400px,62vh,760px)]">
            <RegionalMap
              cablesData={cables.data}
              pointsData={pointData}
              hotspotBoundsSource={hotspots.data}
              layer={layer}
              routes={routes}
              markers={markers}
              selectedId={selectedCable || undefined}
              regionLabel="Indian Ocean"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-secondary">
            <span className="flex items-center gap-2">
              <span className="h-[2px] w-4 rounded-full bg-route" aria-hidden="true" />
              <span>Cable route</span>
            </span>
            <span className="h-3 w-px bg-line-strong" aria-hidden="true" />
            <span className="font-mono text-[11px] text-muted">
              {layer === 'hotspots'
                ? 'Exposure intensity:'
                : layer === 'kmeans'
                  ? 'K-Means clusters:'
                  : 'DBSCAN clusters:'}
            </span>
            {legendItems.map((item) => (
              <span key={item.label} className="flex items-center gap-1.5">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>
            ))}
          </div>

          <div className="mt-3 flex items-start gap-2 border-t border-line pt-3 text-[13px] leading-relaxed text-secondary">
            <Info size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
            <p>
              {layerNotes[layer]}
              {layer !== 'hotspots' && clusters.isLoading ? ' Loading cluster points.' : ''}
              {!pointData?.features?.length && !clusters.isLoading ? ' No locations are available for this layer.' : ''}
            </p>
          </div>
        </section>
      )}
    </>
  )
}
