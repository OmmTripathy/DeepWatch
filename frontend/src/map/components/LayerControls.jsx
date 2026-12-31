import { Cable, Layers3 } from 'lucide-react'

const layerOptions = [
  { id: 'hotspots', label: 'Fishing activity' },
  { id: 'kmeans', label: 'K-Means' },
  { id: 'dbscan', label: 'DBSCAN' },
]

export default function LayerControls({ layer, setLayer, routes, setRoutes, markers, setMarkers }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Fishing data layer">
        <Layers3 size={16} strokeWidth={1.5} className="mr-1 text-muted" aria-hidden="true" />
        {layerOptions.map(({ id, label }) => {
          const active = id === layer
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setLayer(id)
                setMarkers(true)
              }}
              className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-[13px] transition-colors duration-150 ${
                active
                  ? 'border-inverse bg-inverse font-medium text-inverse-ink'
                  : 'border-line bg-panel font-normal text-secondary hover:border-line-strong hover:bg-raised hover:text-ink'
              }`}
            >
              <span>{label}</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-secondary">
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 transition-colors hover:text-ink">
          <input
            type="checkbox"
            className="size-4 rounded border-line-strong accent-ink"
            checked={routes}
            onChange={(event) => setRoutes(event.target.checked)}
          />
          <Cable size={16} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
          <span>Cable routes</span>
        </label>
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 transition-colors hover:text-ink">
          <input
            type="checkbox"
            className="size-4 rounded border-line-strong accent-ink"
            checked={markers}
            onChange={(event) => setMarkers(event.target.checked)}
          />
          <span>Show markers</span>
        </label>
      </div>
    </div>
  )
}
