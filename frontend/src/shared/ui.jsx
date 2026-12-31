import { Button } from '@mui/material'
import { CircleAlert, Database, LoaderCircle } from 'lucide-react'

export const panel = 'min-w-0 rounded-lg border border-line bg-panel'

export const tooltipStyle = {
  background: 'var(--dw-panel)',
  border: '1px solid var(--dw-line-strong)',
  borderRadius: 6,
  color: 'var(--dw-ink)',
  fontSize: 12,
  fontFamily: 'var(--font-sans)',
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.22)',
}

export const chartText = {
  color: 'var(--dw-ink)',
  fontFamily: 'var(--font-sans)',
  fontWeight: 500,
}

export const chartTick = {
  fill: 'var(--dw-muted)',
  fontSize: 11,
  fontFamily: 'var(--font-mono)',
}

export function CableSignature({ className = '' }) {
  return (
    <span aria-hidden="true" className={`inline-flex items-center ${className}`}>
      <span className="size-1.5 rounded-full bg-ink" />
      <span className="h-px w-5 bg-ink/55" />
      <span className="size-1 rounded-full border border-ink bg-canvas" />
      <span className="h-px w-4 bg-ink/30" />
    </span>
  )
}

export function PageHeading({ eyebrow, title, description, children }) {
  return (
    <div className="mb-5 border-b border-line pb-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2 font-mono text-[12px] text-secondary">
            <CableSignature />
            <span>{eyebrow}</span>
          </div>
          <h1 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-ink sm:text-[32px]">
            {title}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-secondary">{description}</p>
        </div>
        {children && <div className="shrink-0">{children}</div>}
      </div>
    </div>
  )
}

export function PanelHeading({ title, description, children }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[15px] leading-snug font-medium text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-[13px] leading-snug text-muted">{description}</p>}
      </div>
      {children}
    </header>
  )
}

export function Metric({ label, value, unit, detail, accent = false }) {
  return (
    <article
      className={`min-w-0 rounded-lg border p-4 sm:p-5 ${
        accent
          ? 'border-inverse bg-inverse text-inverse-ink'
          : 'border-line bg-panel text-ink'
      }`}
    >
      <h2
        className={`text-[13px] leading-tight font-normal ${
          accent ? 'text-inverse-ink/75' : 'text-secondary'
        }`}
      >
        {label}
      </h2>
      <div
        className={`mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 font-mono text-[26px] leading-none font-medium tabular-nums sm:text-[28px] ${
          accent ? 'text-inverse-ink' : 'text-ink'
        }`}
      >
        <span>{value}</span>
        {unit && (
          <span
            className={`font-sans text-[13px] font-normal ${
              accent ? 'text-inverse-ink/70' : 'text-muted'
            }`}
          >
            {unit}
          </span>
        )}
      </div>
      <p
        className={`mt-2.5 text-[12px] leading-snug ${
          accent ? 'text-inverse-ink/70' : 'text-muted'
        }`}
      >
        {detail}
      </p>
    </article>
  )
}

export function EmptyState({ title, children }) {
  return (
    <div className="grid min-h-40 place-content-center justify-items-center gap-2 px-5 py-8 text-center text-[13px] text-muted">
      <Database size={18} strokeWidth={1.5} className="mb-1 text-muted" />
      <strong className="text-sm font-medium text-ink">{title}</strong>
      {children}
    </div>
  )
}

export function QueryState({ query, errorMessage = 'Study data could not be loaded' }) {
  return (
    <div
      className={`${panel} grid min-h-52 place-content-center justify-items-center gap-3 p-6 text-center text-[13px] text-muted`}
      role={query.isError ? 'alert' : 'status'}
    >
      {query.isError ? (
        <>
          <CircleAlert size={18} strokeWidth={1.5} className="text-hotspot" />
          <strong className="text-sm font-medium text-ink">{errorMessage}</strong>
          <Button variant="outlined" onClick={() => query.refetch()}>
            Try again
          </Button>
        </>
      ) : (
        <>
          <LoaderCircle size={18} strokeWidth={1.5} className="animate-spin text-ink" />
          <span>Loading study data</span>
        </>
      )}
    </div>
  )
}
