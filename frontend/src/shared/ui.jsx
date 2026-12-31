import { Button } from '@mui/material'
import { CircleAlert, Database, LoaderCircle } from 'lucide-react'
import OrbitalArt from './OrbitalArt'

export const panel = 'min-w-0 rounded-2xl border border-line bg-panel shadow-[0_8px_28px_-24px_var(--dw-star)]'
export const tooltipStyle = {
  background: 'var(--dw-panel)',
  border: '1px solid var(--dw-line)',
  borderRadius: 10,
  color: 'var(--dw-ink)',
  fontSize: 14,
}
export const chartText = { color: 'var(--dw-ink)' }
export const chartTick = { fill: 'var(--dw-muted)', fontSize: 12 }

export function PageHeading({ eyebrow, title, description, children, featured = false }) {
  return (
    <div
      className={`relative isolate mb-6 flex flex-wrap items-end justify-between gap-4 ${
        featured
          ? 'min-h-[174px] overflow-hidden rounded-2xl border border-line bg-(image:--dw-hero) px-5 py-6 sm:px-7 lg:px-8'
          : 'py-1'
      }`}
    >
      {featured && <OrbitalArt />}
      <div className="relative">
        <div className="mb-2.5 flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[.16em] text-signal">
          <span aria-hidden="true" className="size-2 rotate-45 rounded-[1px] border border-signal" />
          {eyebrow}
        </div>
        <h1 className="font-display text-[32px] leading-[1.12] font-bold tracking-[-.05em] text-ink sm:text-[42px]">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
      </div>
      {children && <div className="relative">{children}</div>}
    </div>
  )
}

export function PanelHeading({ title, description, children }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="font-display text-[18px] font-bold tracking-[-.025em] text-ink">{title}</h2>
        {description && <p className="mt-1 text-sm leading-snug text-muted">{description}</p>}
      </div>
      {children}
    </header>
  )
}

export function Metric({ icon: Icon, color, label, value, unit, detail }) {
  return (
    <article className={`${panel} p-4 sm:px-[18px] sm:py-4 motion-safe:transition-colors hover:border-signal/50`}>
      <div className="flex items-center gap-2.5">
        <span
          className="grid size-9 shrink-0 place-items-center rounded-lg border"
          style={{
            color,
            background: `color-mix(in srgb, ${color} 11%, transparent)`,
            borderColor: `color-mix(in srgb, ${color} 26%, transparent)`,
          }}
        >
          <Icon size={18} strokeWidth={1.8} />
        </span>
        <h2 className="text-sm leading-tight font-semibold text-muted">{label}</h2>
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 font-display text-[26px] leading-none font-bold tracking-[-.045em] tabular-nums sm:text-[34px]">
        {value}
        {unit && <span className="font-sans text-sm font-medium tracking-normal text-muted">{unit}</span>}
      </div>
      <p className="mt-2.5 text-sm leading-snug text-muted">{detail}</p>
    </article>
  )
}

export function EmptyState({ title, children }) {
  return (
    <div className="grid min-h-40 place-content-center justify-items-center gap-2 px-5 py-8 text-center text-sm text-muted">
      <Database size={24} className="mb-1 text-signal" />
      <strong className="text-base text-ink">{title}</strong>
      {children}
    </div>
  )
}

export function QueryState({ query, errorMessage = 'Study data could not be loaded.' }) {
  return (
    <div
      className={`${panel} grid min-h-52 place-content-center justify-items-center gap-3 p-6 text-center text-sm text-muted`}
      role={query.isError ? 'alert' : 'status'}
    >
      {query.isError ? (
        <>
          <CircleAlert className="text-solar" />
          <strong className="text-ink">{errorMessage}</strong>
          <Button variant="outlined" onClick={() => query.refetch()}>
            Try again
          </Button>
        </>
      ) : (
        <>
          <LoaderCircle className="animate-spin text-signal" />
          Loading study data…
        </>
      )}
    </div>
  )
}
