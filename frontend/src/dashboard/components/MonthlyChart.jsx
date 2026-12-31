import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { number, short } from '../../shared/format'
import { chartText, chartTick, PanelHeading, panel, tooltipStyle } from '../../shared/ui'

export default function MonthlyChart({ data, title = 'Monthly Fishing Activity', description = 'Fishing effort across the study region by month' }) {
  return (
    <section className={`${panel} p-4 sm:p-5`}>
      <PanelHeading title={title} description={description}>
        <span className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-muted">
          <span className="size-2 rounded-full bg-signal" />
          Fishing hours
        </span>
      </PanelHeading>
      <div className="mt-5 h-[218px] min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -13, bottom: 2 }}>
            <defs>
              <linearGradient id="effortFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--dw-series-1)" stopOpacity={0.32} />
                <stop offset="100%" stopColor="var(--dw-series-1)" stopOpacity={0.015} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--dw-line)" strokeDasharray="4 5" />
            <XAxis dataKey="month" tick={chartTick} tickLine={false} axisLine={false} minTickGap={12} />
            <YAxis tickFormatter={short} tick={chartTick} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={tooltipStyle}
              labelStyle={chartText}
              itemStyle={chartText}
              formatter={(value) => [`${number(value)} h`, 'Fishing hours']}
            />
            <Area
              type="monotone"
              dataKey="hours"
              stroke="var(--dw-signal)"
              strokeWidth={2.5}
              fill="url(#effortFill)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-2 text-sm text-muted">
        <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-ink">
          Monthly values <span aria-hidden="true">▾</span>
        </summary>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-6">
          {data.map(({ month, hours }) => (
            <div key={month} className="flex justify-between gap-2 rounded-md border border-line px-2 py-1">
              <dt>{month}</dt>
              <dd>{number(hours)} h</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  )
}
