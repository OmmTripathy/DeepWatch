import { PanelHeading, panel } from '../../shared/ui'
import { number } from '../../shared/format'

export default function GearChart({ gear, hours }) {
  const topGears = gear.slice(0, 5)
  const maxShare = Math.max(...topGears.map((item) => item.share), 1)
  const breakdown = topGears.map(({ name, share }) => `${name}: ${share.toFixed(1)}%`).join(', ')

  return (
    <section className={`${panel} flex flex-col p-5`}>
      <PanelHeading
        title="Fishing gear distribution"
        description="Share of total fishing hours by gear type"
      />

      <div className="mt-5 flex items-baseline justify-between border-b border-line pb-4">
        <span className="text-[12px] text-muted">Total tracked effort</span>
        <span className="font-mono text-[20px] leading-none font-medium tabular-nums text-ink">
          {number(hours)}
          <span className="ml-1 font-sans text-[12px] font-normal text-muted">hrs</span>
        </span>
      </div>

      <ul
        className="mt-4 flex flex-1 flex-col justify-between gap-4"
        aria-label={`Fishing gear share: ${breakdown}`}
      >
        {topGears.map(({ name, value, share }, index) => {
          const isLead = index === 0
          const width = Math.max((share / maxShare) * 100, 2)
          return (
            <li key={name} className="min-w-0">
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className={`truncate ${isLead ? 'font-medium text-ink' : 'text-secondary'}`}>
                  {name}
                </span>
                <span className="shrink-0 font-mono text-[12px] tabular-nums text-ink">
                  {share.toFixed(1)}%
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-[3px] bg-raised">
                <div
                  className={`h-full rounded-[3px] ${isLead ? 'bg-signal' : 'bg-muted/45'}`}
                  style={{ width: `${width}%` }}
                />
              </div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-muted">
                {number(value)} hrs
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
