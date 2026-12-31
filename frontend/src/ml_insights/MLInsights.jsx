import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Activity, ArrowUpRight, MapPin, ScanLine } from 'lucide-react'
import { Button } from '@mui/material'
import { Link } from 'react-router-dom'
import { number } from '../shared/format'
import { EmptyState, Metric, PageHeading, PanelHeading, panel, QueryState } from '../shared/ui'
import ClusterDistribution from './components/ClusterDistribution'
import { getDBSCAN, getDredge, getMLSummary } from './mlApi'

const colors = Array.from({ length: 7 }, (_, index) => `var(--dw-series-${index + 1})`)

export default function MLInsights() {
  const [geographic, setGeographic] = useState(false)
  const summary = useQuery({ queryKey: ['ml-summary'], queryFn: getMLSummary })
  const dbscan = useQuery({ queryKey: ['ml-dbscan'], queryFn: getDBSCAN, enabled: geographic })
  const dredge = useQuery({ queryKey: ['ml-dredge'], queryFn: getDredge })

  const behaviorGroups = useMemo(() => {
    const sizes = summary.data?.kmeans_cluster_sizes
    if (!Array.isArray(sizes)) return []
    return sizes
      .map((item, idx) => ({
        id: item._id,
        label: `Cluster ${item._id}`,
        grids: Number(item.locations ?? 0),
        color: colors[idx % colors.length],
      }))
      .sort((a, b) => String(a.id).localeCompare(String(b.id)))
  }, [summary.data])

  const geographyGroups = useMemo(() => {
    const rows = Array.isArray(dbscan.data) ? dbscan.data : Array.isArray(dbscan.data?.features) ? dbscan.data.features : []
    const counts = new Map()
    for (const row of rows) {
      const props = row?.properties || row || {}
      const raw = props.spatial_cluster ?? props.cluster ?? -1
      const id = Number(raw)
      counts.set(id, (counts.get(id) || 0) + 1)
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([id, grids], idx) => ({
        id,
        label: id < 0 ? 'Noise' : `Cluster ${id}`,
        grids,
        color: id < 0 ? 'var(--dw-noise)' : colors[idx % colors.length],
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
        title="ML Insights"
        description="Explore unsupervised behavioural and geographic clustering results within the regional 5 km fishing dataset."
      >
        <Button component={Link} to="/map" variant="outlined" endIcon={<ArrowUpRight size={16} />}>
          Explore map layers
        </Button>
      </PageHeading>
      {!data ? (
        <QueryState query={summary} errorMessage="ML results could not be loaded." />
      ) : (
        <>
          <div className="mb-5 grid gap-3 sm:grid-cols-3 sm:gap-4">
            <Metric
              icon={Activity}
              color="var(--dw-signal)"
              label="K-Means locations"
              value={number(data.kmeans_locations)}
              detail="Behavioural gear profiles"
            />
            <Metric
              icon={MapPin}
              color="var(--dw-lunar)"
              label="DBSCAN spatial clusters"
              value={number(data.dbscan_cluster_count)}
              detail="Dense geographic groups"
            />
            <Metric
              icon={ScanLine}
              color="var(--dw-solar)"
              label="Noise locations"
              value={number(noiseCount)}
              detail={`${noiseShare}% of represented grids`}
            />
          </div>

          <div className="mb-5 grid items-start gap-5 xl:grid-cols-[1.75fr_1fr]">
            {activeGroups.length > 0 ? (
              <ClusterDistribution groups={activeGroups} geographic={geographic} onChange={setGeographic} />
            ) : (
              <section className={`${panel} p-4 sm:p-5`}>
                <PanelHeading title="Cluster Distribution" description="Grid locations represented in each cluster" />
                <EmptyState title={geographic && dbscan.isLoading ? 'Loading DBSCAN clusters…' : 'No cluster data'}>
                  Select another clustering method or check the backend endpoint.
                </EmptyState>
              </section>
            )}
            <section className={`${panel} p-4 sm:p-5`}>
              <PanelHeading
                title="How to Read These Results"
                description="Clustering describes patterns; it does not predict incidents."
              />
              <dl className="mt-4 space-y-4 text-sm leading-relaxed text-muted">
                <div className="border-l-2 border-signal pl-3">
                  <dt className="font-semibold text-ink">K-Means · Behaviour</dt>
                  <dd className="mt-1">
                    Groups sample locations by fishing-behaviour profile. K=3 was selected to isolate a small dredge-heavy profile; the silhouette score measures cluster separation, not real-world correctness.
                  </dd>
                </div>
                <div className="border-l-2 border-lunar pl-3">
                  <dt className="font-semibold text-ink">DBSCAN · Geography</dt>
                  <dd className="mt-1">
                    Groups dense geographic locations near cables. Noise points did not meet the local spatial density threshold.
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          <section className={`${panel} p-4 sm:p-5`}>
            <PanelHeading
              title="Dredge-Heavy Cluster Investigation"
              description="Leading dredge-associated fishing locations near submarine cables"
            />
            <p className="mt-4 rounded-lg border border-solar/30 bg-solar/8 px-3 py-2.5 text-sm leading-relaxed text-solar">
              The nine leading Persian Gulf locations account for approximately 93.17% of the dredge-associated hours in this analysis. AIS gear categories may be uncertain, and proximity does not confirm seabed contact or cable damage.
            </p>
            {dredge.isLoading ? (
              <EmptyState title="Loading dredge analysis…" />
            ) : dredgeRows.length > 0 ? (
              <div className="mt-4 overflow-hidden rounded-lg border border-line">
                <table className="w-full table-fixed border-collapse text-left text-sm">
                  <caption className="sr-only">Dredge-heavy locations summary</caption>
                  <thead className="bg-sidebar text-ink">
                    <tr>
                      <th scope="col" className="p-2 font-semibold sm:p-3">Location</th>
                      <th scope="col" className="p-2 font-semibold sm:p-3">Coordinates</th>
                      <th scope="col" className="p-2 text-right font-semibold sm:p-3">Fishing hours</th>
                      <th scope="col" className="p-2 text-right font-semibold sm:p-3">Distance (km)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dredgeRows.slice(0, 10).map((row, idx) => {
                      const lat = row.lat ?? row.latitude ?? row.geometry?.coordinates?.[1]
                      const lon = row.lon ?? row.lng ?? row.longitude ?? row.geometry?.coordinates?.[0]
                      const hours = row.fishing_hours ?? row.dredge_hours ?? row.hours ?? 0
                      const dist = row.avg_nearest_cable_km ?? row.distance_km
                      return (
                        <tr key={row._id || row.id || idx} className="border-t border-line">
                          <th scope="row" className="p-2 font-medium sm:p-3">
                            {row.name || row.grid_id || `Location ${idx + 1}`}
                          </th>
                          <td className="p-2 text-muted tabular-nums sm:p-3">
                            {lat !== undefined && lon !== undefined
                              ? `${Number(lat).toFixed(2)}, ${Number(lon).toFixed(2)}`
                              : '—'}
                          </td>
                          <td className="p-2 text-right tabular-nums sm:p-3">{number(hours)}</td>
                          <td className="p-2 text-right tabular-nums sm:p-3">
                            {dist !== undefined && dist !== null ? Number(dist).toFixed(2) : '—'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">
                Locations in analysis: {number(dredgeRows.length)}
              </p>
            )}
          </section>
        </>
      )}
    </>
  )
}
