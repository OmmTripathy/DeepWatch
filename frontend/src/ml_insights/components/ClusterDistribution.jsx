import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { number, short } from '../../shared/format'
import { chartText, chartTick, PanelHeading, panel, tooltipStyle } from '../../shared/ui'

export default function ClusterDistribution({ groups, geographic, onChange }) {
  return (
    <section className={`${panel} p-4 sm:p-5`}>
      <PanelHeading title="Cluster Distribution" description="Grid locations represented in each cluster">
        <div role="group" aria-label="Clustering method" className="flex gap-1 rounded-lg border border-line bg-sidebar p-1">
          {[
            ['K-Means', false],
            ['DBSCAN', true],
          ].map(([label, value]) => (
            <button
              type="button"
              key={label}
              aria-pressed={geographic === value}
              onClick={() => onChange(value)}
              className={`min-h-11 rounded-md px-3 text-sm font-semibold transition-colors ${
                geographic === value ? 'bg-selected text-signal' : 'text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </PanelHeading>
      <div className="mt-5 min-w-0" style={{ height: Math.max(210, groups.length * 36 + 40) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={groups} layout="vertical" margin={{ left: 3, right: 20, top: 3, bottom: 4 }}>
            <CartesianGrid horizontal={false} stroke="var(--dw-line)" strokeDasharray="3 5" />
            <XAxis type="number" tickFormatter={short} tick={chartTick} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="label" interval={0} width={90} tick={chartTick} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: 'var(--dw-selected)' }}
              contentStyle={tooltipStyle}
              labelStyle={chartText}
              itemStyle={chartText}
              formatter={(value) => [number(value), 'Grid locations']}
            />
            <Bar dataKey="grids" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={false}>
              {groups.map((group) => (
                <Cell key={group.id} fill={group.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-2 text-sm text-muted">
        <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-ink">
          Cluster values <span aria-hidden="true">▾</span>
        </summary>
        <dl className="grid gap-1.5 sm:grid-cols-2">
          {groups.map(({ id, label, grids }) => (
            <div key={id} className="flex justify-between gap-2 rounded border border-line px-2 py-1">
              <dt>{label}</dt>
              <dd>{number(grids)}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  )
}
