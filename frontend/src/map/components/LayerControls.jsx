import { Cable, Layers3 } from 'lucide-react'

const layerOptions = [
  { id: 'hotspots', label: 'Fishing activity', color: 'var(--dw-solar)' },
  { id: 'kmeans', label: 'K-Means', color: 'var(--dw-signal)' },
  { id: 'dbscan', label: 'DBSCAN', color: 'var(--dw-lunar)' },
]

export default function LayerControls({ layer, setLayer, routes, setRoutes, markers, setMarkers }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Fishing data layer">
        <Layers3 size={18} className="mr-1 text-muted" aria-hidden="true" />
        {layerOptions.map(({ id, label, color }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === layer}
            onClick={() => {
              setLayer(id)
              setMarkers(true)
            }}
            className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition-colors ${
              id === layer ? 'border-signal/40 bg-selected text-signal' : 'border-line text-muted hover:border-signal'
            }`}
          >
            <span className="size-2 rounded-full" style={{ background: color }} />
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink">
        <label className="flex min-h-11 cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-signal"
            checked={routes}
            onChange={(event) => setRoutes(event.target.checked)}
          />
          <Cable size={16} aria-hidden="true" />
          Cable routes
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-signal"
            checked={markers}
            onChange={(event) => setMarkers(event.target.checked)}
          />
          Show markers
        </label>
      </div>
    </div>
  )
}
