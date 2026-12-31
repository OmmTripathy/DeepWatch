import { ChevronDown } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { number, short } from '../../shared/format'
import { chartText, chartTick, PanelHeading, panel, tooltipStyle } from '../../shared/ui'

export default function ClusterDistribution({ groups, geographic, onChange }) {
  return (
    <section className={`${panel} p-5`}>
      <PanelHeading title="Cluster distribution" description="Grid locations represented in each cluster">
        <div role="group" aria-label="Clustering method" className="inline-flex gap-1 rounded-lg border border-line bg-sidebar p-1">
          {[
            ['K-Means', false],
            ['DBSCAN', true],
          ].map(([label, value]) => {
            const active = geographic === value
            return (
              <button
                type="button"
                key={label}
                aria-pressed={active}
                onClick={() => onChange(value)}
                className={`h-7 rounded-md px-3 text-[12px] transition-colors duration-150 ${
                  active
                    ? 'bg-inverse font-medium text-inverse-ink'
                    : 'font-normal text-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
      </PanelHeading>
      <div className="mt-5 min-w-0" style={{ height: Math.max(216, groups.length * 36 + 36) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={groups} layout="vertical" margin={{ left: 4, right: 20, top: 4, bottom: 4 }}>
            <CartesianGrid horizontal={false} stroke="var(--dw-line)" strokeDasharray="3 4" />
            <XAxis type="number" tickFormatter={short} tick={chartTick} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="label" interval={0} width={88} tick={chartTick} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: 'var(--dw-raised)' }}
              contentStyle={tooltipStyle}
              labelStyle={chartText}
              itemStyle={chartText}
              formatter={(value) => [number(value), 'Grid locations']}
            />
            <Bar dataKey="grids" radius={[0, 4, 4, 0]} maxBarSize={20} minPointSize={4} isAnimationActive={false}>
              {groups.map((group) => (
                <Cell key={group.id} fill={group.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="group mt-3 text-[13px] text-muted">
        <summary className="inline-flex h-9 cursor-pointer list-none items-center gap-1.5 text-secondary transition-colors duration-150 hover:text-ink">
          <span>Cluster values</span>
          <ChevronDown size={15} strokeWidth={1.5} className="transition-transform duration-150 group-open:rotate-180" />
        </summary>
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
          {groups.map(({ id, label, grids }) => (
            <div key={id} className="flex justify-between gap-2 rounded-lg border border-line bg-sidebar px-2.5 py-1.5 font-mono text-[12px]">
              <dt className="text-muted">{label}</dt>
              <dd className="tabular-nums text-ink">{number(grids)}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  )
}
