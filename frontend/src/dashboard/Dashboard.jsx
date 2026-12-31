import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@mui/material'
import { ArrowUpRight, Cable, CalendarDays, Clock3, Download, Grid2X2, Ruler } from 'lucide-react'
import { Link } from 'react-router-dom'
import { decimalNumber, number } from '../shared/format'
import { EmptyState, Metric, PageHeading, PanelHeading, panel, QueryState } from '../shared/ui'
import {
  exportMonthlyCsv,
  extractGearData,
  extractMonthlyData,
  medianNearestDistance,
} from '../shared/dataUtils'
import RegionalMap from '../map/components/RegionalMap'
import { getCables as getMapCables, getHotspots } from '../map/mapApi'
import GearChart from './components/GearChart'
import MonthlyChart from './components/MonthlyChart'
import { getGear, getMonthly, getSummary } from './dashboardApi'

export default function Dashboard() {
  const summary = useQuery({ queryKey: ['summary'], queryFn: getSummary })
  const monthly = useQuery({ queryKey: ['monthly'], queryFn: getMonthly })
  const gear = useQuery({ queryKey: ['gear'], queryFn: getGear })
  const mapCables = useQuery({ queryKey: ['map-cables'], queryFn: getMapCables })
  const hotspots = useQuery({ queryKey: ['map-hotspots'], queryFn: getHotspots })

  const hotspotFeatures = useMemo(
    () => (Array.isArray(hotspots.data?.features) ? hotspots.data.features : []),
    [hotspots.data],
  )

  const monthlyData = useMemo(
    () => extractMonthlyData(monthly.data, hotspotFeatures),
    [monthly.data, hotspotFeatures],
  )

  const gearData = useMemo(
    () => extractGearData(gear.data, hotspotFeatures),
    [gear.data, hotspotFeatures],
  )

  const medianDistance = useMemo(
    () => medianNearestDistance(hotspotFeatures),
    [hotspotFeatures],
  )

  const totalFishingHours = Number(summary.data?.within_5km_hours ?? summary.data?.fishing_hours ?? 0)
  const totalGearHours = gearData.reduce((acc, item) => acc + item.value, 0) || totalFishingHours
  const locations = Number(summary.data?.locations ?? hotspotFeatures.length ?? 0)
  const cableCount = Number(summary.data?.cables ?? mapCables.data?.features?.length ?? 0)
  const monthlyFromFallback = (!Array.isArray(monthly.data) || monthly.data.length === 0) && monthlyData.length > 0
  const gearFromFallback = (!Array.isArray(gear.data) || gear.data.length === 0) && gearData.length > 0

  const metrics = summary.data
    ? [
        {
          icon: Clock3,
          color: 'var(--dw-signal)',
          label: 'Total Fishing Hours',
          value: number(totalFishingHours),
          unit: 'hrs',
          detail: 'Across all fishing gear',
        },
        {
          icon: Grid2X2,
          color: 'var(--dw-lunar)',
          label: 'Fishing Grid Locations',
          value: number(locations),
          detail: 'Active grid locations',
        },
        {
          icon: Cable,
          color: 'var(--dw-series-3)',
          label: 'Submarine Cables',
          value: number(cableCount),
          detail: 'Routes in the study region',
        },
        {
          icon: Ruler,
          color: 'var(--dw-solar)',
          label: 'Median Cable Distance',
          value: medianDistance === null ? '—' : decimalNumber(medianDistance),
          unit: medianDistance === null ? undefined : 'km',
          detail:
            summary.data?.within_1km_hours !== undefined
              ? `${number(summary.data.within_1km_hours)} hrs within 1 km`
              : `${number(locations)} active grid locations`,
        },
      ]
    : []

  return (
    <>
      <PageHeading
        featured
        eyebrow="Exposure intelligence"
        title="Fishing Exposure Overview"
        description="Fishing activity and proximity to submarine cable routes across the Indian Ocean to Western Pacific region (40°S–30°N, 20°E–120°E)."
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-panel px-3 text-sm font-medium text-ink">
            <CalendarDays size={16} className="text-muted" />
            Jan – Dec 2024
          </div>
          <Button
            variant="outlined"
            disabled={!monthlyData.length}
            onClick={() => exportMonthlyCsv(monthlyData, '2024')}
            startIcon={<Download size={16} />}
            sx={{ bgcolor: 'var(--dw-panel)', px: 1.5 }}
          >
            Export CSV
          </Button>
        </div>
      </PageHeading>

      {!summary.data ? (
        <QueryState
          query={summary}
          errorMessage="Could not load dashboard. Check that the backend and MongoDB are running."
        />
      ) : (
        <>
          <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 min-[1150px]:grid-cols-4">
            {metrics.map((metric) => (
              <Metric key={metric.label} {...metric} />
            ))}
          </div>

          <div className="mb-5 grid gap-5 min-[1150px]:grid-cols-[minmax(0,2.12fr)_minmax(280px,1fr)]">
            <section className={`${panel} p-4 sm:p-5`}>
              <PanelHeading
                title="Regional Exposure Map"
                description="Submarine cable routes and fishing activity hotspots"
              >
                <Button component={Link} to="/map" variant="outlined" endIcon={<ArrowUpRight size={15} />}>
                  Open explorer
                </Button>
              </PanelHeading>
              <div className="mt-4 h-[292px] sm:h-[310px]">
                <RegionalMap
                  cablesData={mapCables.data}
                  pointsData={hotspots.data}
                  hotspotBoundsSource={hotspots.data}
                  layer="hotspots"
                  regionLabel="Indian Ocean"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
                <span className="flex items-center gap-2">
                  <span className="h-0.5 w-5 rounded bg-lunar" />
                  Cable route
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-solar ring-3 ring-solar/20" />
                  Fishing hotspot
                </span>
                <span className="xl:ml-auto">Click a route or hotspot for details</span>
              </div>
            </section>

            {gearData.length > 0 ? (
              <GearChart gear={gearData} hours={totalGearHours} />
            ) : (
              <section className={`${panel} flex flex-col justify-center p-4 sm:p-5`}>
                <PanelHeading
                  title="Fishing Gear Distribution"
                  description="Share of total fishing hours by gear type"
                />
                <EmptyState title="No gear breakdown available">
                  {gear.isLoading || hotspots.isLoading
                    ? 'Loading gear summaries…'
                    : 'No gear summary records were returned by the analytics endpoint or hotspot dataset.'}
                </EmptyState>
              </section>
            )}
          </div>

          {monthlyData.length > 0 ? (
            <MonthlyChart
              data={monthlyData}
              description={
                monthlyFromFallback
                  ? 'Derived from active fishing hotspot records'
                  : 'Fishing effort across the study region in 2024'
              }
            />
          ) : (
            <section className={`${panel} p-4 sm:p-5`}>
              <PanelHeading
                title="Monthly Fishing Activity"
                description="Fishing effort across the study region by month"
              />
              <EmptyState title="No monthly breakdown available">
                {monthly.isLoading || hotspots.isLoading
                  ? 'Loading monthly summaries…'
                  : 'The analytics collection returned no monthly records and hotspot records contain no month field.'}
              </EmptyState>
            </section>
          )}

          {(monthlyFromFallback || gearFromFallback) && (
            <p className="mt-3 text-sm text-muted">
              Note: Charts without pre-aggregated analytics records are computed client-side from the hotspot dataset.
            </p>
          )}
        </>
      )}
    </>
  )
}
