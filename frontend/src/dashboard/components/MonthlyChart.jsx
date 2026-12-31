import { ChevronDown } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { number, short } from '../../shared/format'
import { chartText, chartTick, PanelHeading, panel, tooltipStyle } from '../../shared/ui'

export default function MonthlyChart({
  data,
  title = 'Monthly fishing activity',
  description = 'Fishing effort across the study region by month',
}) {
  return (
    <section className={`${panel} p-5`}>
      <PanelHeading title={title} description={description}>
        <span className="inline-flex items-center gap-2 font-mono text-[12px] text-secondary">
          <span className="h-[2px] w-3 rounded-full bg-signal" aria-hidden="true" />
          <span>Fishing hours</span>
        </span>
      </PanelHeading>
      <div className="mt-5 h-[240px] min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="effortFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--dw-signal)" stopOpacity={0.22} />
                <stop offset="100%" stopColor="var(--dw-signal)" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--dw-line)" strokeDasharray="3 4" />
            <XAxis dataKey="month" tick={chartTick} tickLine={false} axisLine={false} minTickGap={12} />
            <YAxis tickFormatter={short} tick={chartTick} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={tooltipStyle}
              labelStyle={chartText}
              itemStyle={chartText}
              formatter={(value) => [`${number(value)} hrs`, 'Fishing hours']}
            />
            <Area
              type="monotone"
              dataKey="hours"
              stroke="var(--dw-signal)"
              strokeWidth={1.75}
              fill="url(#effortFill)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <details className="group mt-3 text-[13px] text-muted">
        <summary className="inline-flex h-9 cursor-pointer list-none items-center gap-1.5 text-secondary transition-colors duration-150 hover:text-ink">
          <span>Monthly values</span>
          <ChevronDown size={15} strokeWidth={1.5} className="transition-transform duration-150 group-open:rotate-180" />
        </summary>
        <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-6">
          {data.map(({ month, hours }) => (
            <div key={month} className="flex justify-between gap-2 rounded-lg border border-line bg-sidebar px-2.5 py-1.5 font-mono text-[12px]">
              <dt className="text-muted">{month}</dt>
              <dd className="tabular-nums text-ink">{number(hours)} hrs</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  )
}
