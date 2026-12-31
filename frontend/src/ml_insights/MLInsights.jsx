import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight } from 'lucide-react'
import { Button } from '@mui/material'
import { Link } from 'react-router-dom'
import { number } from '../shared/format'
import { EmptyState, Metric, PageHeading, PanelHeading, panel, QueryState } from '../shared/ui'
import ClusterDistribution from './components/ClusterDistribution'
import { getDBSCAN, getDredge, getMLSummary } from './mlApi'

export default function MLInsights() {
  const [geographic, setGeographic] = useState(false)
  const summary = useQuery({ queryKey: ['ml-summary'], queryFn: getMLSummary })
  const dbscan = useQuery({ queryKey: ['ml-dbscan'], queryFn: getDBSCAN, enabled: geographic })
  const dredge = useQuery({ queryKey: ['ml-dredge'], queryFn: getDredge })

  const behaviorGroups = useMemo(() => {
    const sizes = summary.data?.kmeans_cluster_sizes
    if (!Array.isArray(sizes)) return []
    const sorted = sizes
      .map((item) => ({
        id: item._id,
        label: `Cluster ${item._id}`,
        grids: Number(item.locations ?? 0),
      }))
      .sort((a, b) => String(a.id).localeCompare(String(b.id)))
    const maxGrids = Math.max(...sorted.map((item) => item.grids), 0)
    return sorted.map((item, idx) => ({
      ...item,
      color: item.grids === maxGrids && idx === sorted.findIndex((s) => s.grids === maxGrids)
        ? 'var(--dw-signal)'
        : 'var(--dw-series-3)',
    }))
  }, [summary.data])

  const geographyGroups = useMemo(() => {
    const rows = Array.isArray(dbscan.data)
      ? dbscan.data
      : Array.isArray(dbscan.data?.features)
        ? dbscan.data.features
        : []
    const counts = new Map()
    for (const row of rows) {
      const props = row?.properties || row || {}
      const raw = props.spatial_cluster ?? props.cluster ?? -1
      const id = Number(raw)
      counts.set(id, (counts.get(id) || 0) + 1)
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
    const firstNonNoiseIndex = sorted.findIndex(([id]) => id >= 0)
    return sorted.map(([id, grids], idx) => ({
      id,
      label: id < 0 ? 'Noise' : `Cluster ${id}`,
      grids,
      color:
        id < 0
          ? 'var(--dw-noise)'
          : idx === firstNonNoiseIndex
            ? 'var(--dw-signal)'
            : 'var(--dw-series-3)',
    }))
  }, [dbscan.data])

  const data = summary.data
  const activeGroups = geographic ? geographyGroups : behaviorGroups
  const totalKMeans = Number(data?.kmeans_locations ?? 0)
  const noiseCount = Number(data?.dbscan_noise_locations ?? 0)
  const noiseShare = totalKMeans > 0 ? ((100 * noiseCount) / totalKMeans).toFixed(1) : '0.0'
  const dredgeRows = Array.isArray(dredge.data) ? dredge.data : []

  return (
    <>
      <PageHeading
        eyebrow="Machine learning"
        title="ML insights"
        description="Explore unsupervised behavioral and geographic clustering results within the regional 5 km fishing dataset"
      >
        <Button component={Link} to="/map" variant="outlined" endIcon={<ArrowUpRight size={15} strokeWidth={1.5} />}>
          Explore map layers
        </Button>
      </PageHeading>
      {!data ? (
        <QueryState query={summary} errorMessage="ML results could not be loaded" />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <Metric
              label="K-Means locations"
              value={number(data.kmeans_locations)}
              detail="Behavioral gear profiles"
              accent
            />
            <Metric
              label="DBSCAN spatial clusters"
              value={number(data.dbscan_cluster_count)}
              detail="Dense geographic groups"
            />
            <Metric
              label="Noise locations"
              value={number(noiseCount)}
              detail={`${noiseShare}% of represented grids`}
            />
          </div>

          <div className="mb-6 grid items-start gap-4 xl:grid-cols-[1.75fr_1fr]">
            {activeGroups.length > 0 ? (
              <ClusterDistribution groups={activeGroups} geographic={geographic} onChange={setGeographic} />
            ) : (
              <section className={`${panel} p-5`}>
                <PanelHeading title="Cluster distribution" description="Grid locations represented in each cluster" />
                <EmptyState title={geographic && dbscan.isLoading ? 'Loading DBSCAN clusters' : 'No cluster data'}>
                  Select another clustering method or check the backend endpoint.
                </EmptyState>
              </section>
            )}
            <section className={`${panel} p-5`}>
              <PanelHeading
                title="How to read these results"
                description="Clustering describes patterns; it does not predict incidents"
              />
              <dl className="mt-4 space-y-4 text-[13px] leading-relaxed text-secondary">
                <div className="border-l-2 border-signal pl-3">
                  <dt className="font-medium text-ink">K-Means · Behavior</dt>
                  <dd className="mt-1">
                    Groups sample locations by fishing-behavior profile. K=3 was selected to isolate a small dredge-heavy profile; the silhouette score measures cluster separation, not real-world correctness.
                  </dd>
                </div>
                <div className="border-l-2 border-route pl-3">
                  <dt className="font-medium text-ink">DBSCAN · Geography</dt>
                  <dd className="mt-1">
                    Groups dense geographic locations near cables. Noise points did not meet the local spatial density threshold.
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          <section className={`${panel} p-5`}>
            <PanelHeading
              title="Dredge-heavy cluster investigation"
              description="Leading dredge-associated fishing locations near submarine cables"
            />
            <p className="mt-4 rounded-lg border border-hotspot/30 bg-hotspot/8 px-3.5 py-2.5 text-[13px] leading-relaxed text-hotspot">
              The nine leading Persian Gulf locations account for approximately 93.17% of the dredge-associated hours in this analysis. AIS gear categories may be uncertain, and proximity does not confirm seabed contact or cable damage.
            </p>
            {dredge.isLoading ? (
              <EmptyState title="Loading dredge analysis" />
            ) : dredgeRows.length > 0 ? (
              <div className="mt-4 overflow-x-auto rounded-lg border border-line">
                <table className="w-full min-w-[520px] table-fixed border-collapse text-left text-[13px]">
                  <caption className="sr-only">Dredge-heavy locations summary</caption>
                  <thead className="bg-sidebar text-secondary">
                    <tr>
                      <th scope="col" className="px-3 py-2.5 font-medium">Location</th>
                      <th scope="col" className="px-3 py-2.5 font-medium">Coordinates</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-medium">Fishing hours</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-medium">Distance (km)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dredgeRows.slice(0, 10).map((row, idx) => {
                      const lat = row.lat ?? row.latitude ?? row.geometry?.coordinates?.[1]
                      const lon = row.lon ?? row.lng ?? row.longitude ?? row.geometry?.coordinates?.[0]
                      const hours = row.fishing_hours ?? row.dredge_hours ?? row.hours ?? 0
                      const dist = row.avg_nearest_cable_km ?? row.distance_km
                      return (
                        <tr key={row._id || row.id || idx} className="border-t border-line transition-colors duration-150 hover:bg-raised/60">
                          <th scope="row" className="px-3 py-2.5 font-medium text-ink">
                            {row.name || row.grid_id || `Location ${idx + 1}`}
                          </th>
                          <td className="px-3 py-2.5 font-mono text-[12px] tabular-nums text-secondary">
                            {lat !== undefined && lon !== undefined
                              ? `${Number(lat).toFixed(2)}, ${Number(lon).toFixed(2)}`
                              : '—'}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono text-[12px] tabular-nums text-ink">
                            {number(hours)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono text-[12px] tabular-nums text-secondary">
                            {dist !== undefined && dist !== null ? Number(dist).toFixed(2) : '—'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-[13px] text-muted">
                Locations in analysis: <span className="font-mono tabular-nums text-ink">{number(dredgeRows.length)}</span>
              </p>
            )}
          </section>
        </>
      )}
    </>
  )
}
