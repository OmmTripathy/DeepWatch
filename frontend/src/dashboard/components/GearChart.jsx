import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { chartText, PanelHeading, panel, tooltipStyle } from '../../shared/ui'
import { number, short } from '../../shared/format'

export default function GearChart({ gear, hours }) {
  const topGears = gear.slice(0, 5)
  const breakdown = topGears.map(({ name, share }) => `${name}: ${share.toFixed(1)}%`).join(', ')
  return (
    <section className={`${panel} flex flex-col p-4 sm:p-5`}>
      <PanelHeading
        title="Fishing Gear Distribution"
        description="Share of total fishing hours by gear type"
      />
      <div
        className="relative mx-auto mt-1 h-[184px] w-full max-w-[280px]"
        role="img"
        aria-label={`Fishing gear share: ${breakdown}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={topGears}
              dataKey="value"
              nameKey="name"
              innerRadius="65%"
              outerRadius="88%"
              paddingAngle={3}
              stroke="none"
              isAnimationActive={false}
              startAngle={90}
              endAngle={-270}
            >
              {topGears.map((entry, index) => (
                <Cell key={entry.name} fill={`var(--dw-series-${(index % 7) + 1})`} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipStyle}
              itemStyle={chartText}
              formatter={(value) => [`${number(value)} h`, 'Fishing hours']}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[29px] leading-tight font-bold tracking-tight tabular-nums">
            {short(hours)}
          </span>
          <span className="text-sm text-muted">Total hours</span>
        </div>
      </div>
      <ul className="mt-1 divide-y divide-line">
        {topGears.map(({ name, share }, index) => (
          <li key={name} className="flex items-center gap-2.5 py-1.5 text-sm">
            <span
              className="size-2.5 shrink-0 rounded-[3px]"
              style={{ backgroundColor: `var(--dw-series-${(index % 7) + 1})` }}
            />
            <span className="text-muted">{name}</span>
            <strong className="ml-auto font-display font-semibold tabular-nums">{share.toFixed(1)}%</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}
