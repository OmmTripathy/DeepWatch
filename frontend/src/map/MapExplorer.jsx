import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, Info } from 'lucide-react'
import { PageHeading, PanelHeading, panel, QueryState } from '../shared/ui'
import {
  computeHotspotBounds,
  extractCableId,
  extractCableName,
  extractRegionalCableIds,
  isCableInBounds,
} from '../shared/dataUtils'
import { getCables, getClusters, getHotspots } from './mapApi'
import RegionalMap from './components/RegionalMap'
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
    'Colors show fishing activity hotspots across the Indian Ocean to Western Pacific study window.',
  kmeans:
    'Colors identify K-Means behavioral groups with similar fishing-hour shares by gear type.',
  dbscan:
    'Colors identify dense DBSCAN geographic groups. Gray points are noise below the density threshold.',
}

export default function MapExplorer() {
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
        title="Map Explorer"
        description="Explore fishing activity, behavioral clusters, and geographic density along submarine cable routes."
      />
      {cables.isLoading || hotspots.isLoading ? (
        <QueryState query={cables.isLoading ? cables : hotspots} errorMessage="Map data could not be loaded." />
      ) : cables.isError || hotspots.isError ? (
        <QueryState query={cables.isError ? cables : hotspots} errorMessage="Map data could not be loaded." />
      ) : (
        <section className={`${panel} p-4 sm:p-5`}>
          <PanelHeading
            title="Study Region Map"
            description="Pan, zoom, and select routes or markers to inspect the study data."
          >
            <label className="flex items-center gap-2.5 text-sm text-muted">
              <span className="shrink-0">Focus route</span>
              <span className="relative inline-flex items-center">
                <select
                  aria-label="Focus route"
                  value={selectedCable}
                  onChange={(event) => {
                    setParams(event.target.value ? { cable: event.target.value } : {})
                    setRoutes(true)
                  }}
                  className="min-h-11 min-w-[172px] max-w-[240px] appearance-none rounded-lg border border-line bg-panel py-2 pr-9 pl-3.5 text-sm font-medium text-ink transition-colors hover:border-signal/60 focus:border-ink focus:outline-none"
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
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 text-muted"
                />
              </span>
            </label>
          </PanelHeading>
          <div className="mt-4 mb-3">
            <LayerControls {...{ layer, setLayer, routes, setRoutes, markers, setMarkers }} />
          </div>
          <div className="h-[clamp(360px,57vh,720px)]">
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
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
            <span className="flex items-center gap-2">
              <span className="h-0.5 w-5 rounded bg-lunar" />
              Cable route
            </span>
            <span className="flex items-center gap-2">
              <span
                className="size-2.5 rounded-full ring-3"
                style={{
                  background:
                    layer === 'hotspots'
                      ? 'var(--dw-solar)'
                      : layer === 'kmeans'
                        ? 'var(--dw-signal)'
                        : 'var(--dw-lunar)',
                  boxShadow:
                    layer === 'hotspots'
                      ? '0 0 0 3px color-mix(in srgb, var(--dw-solar) 20%, transparent)'
                      : layer === 'kmeans'
                        ? '0 0 0 3px color-mix(in srgb, var(--dw-signal) 20%, transparent)'
                        : '0 0 0 3px color-mix(in srgb, var(--dw-lunar) 20%, transparent)',
                }}
              />
              {layer === 'hotspots' ? 'Fishing activity location' : `${layer.toUpperCase()} cluster location`}
            </span>
          </div>
          <div className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-muted">
            <Info size={17} className="mt-0.5 shrink-0 text-signal" />
            <p>
              {layerNotes[layer]}
              {layer !== 'hotspots' && clusters.isLoading ? ' Loading cluster points…' : ''}
              {!pointData?.features?.length && !clusters.isLoading ? ' No locations are available for this layer.' : ''}
            </p>
          </div>
        </section>
      )}
    </>
  )
}
