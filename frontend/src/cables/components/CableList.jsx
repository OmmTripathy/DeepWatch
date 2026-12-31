import { useState } from 'react'
import { Cable, ChevronDown, ChevronRight, Search } from 'lucide-react'
import { EmptyState, PanelHeading, panel } from '../../shared/ui'
import CableRouteDetails from './CableRouteDetails'

export default function CableList({ items, filter, setFilter, selected, onSelect }) {
  const [expandedId, setExpandedId] = useState(null)

  const toggleExpand = (event, id) => {
    event.stopPropagation()
    setExpandedId((current) => (current === id ? null : id))
  }

  return (
    <section className={`${panel} p-4 sm:p-5`}>
      <PanelHeading
        title="Cable Directory"
        description={`${items.length} matching routes`}
      />
      <label className="relative mt-4 block">
        <Search size={17} className="pointer-events-none absolute top-3.5 left-3 text-muted" />
        <input
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Search cables by name"
          placeholder="Search cable name"
          className="min-h-11 w-full rounded-lg border border-line bg-sidebar pr-3 pl-9 text-sm placeholder:text-muted"
        />
      </label>
      {items.length ? (
        <ul className="mt-3 grid max-h-[540px] gap-1.5 overflow-y-auto p-1 pr-2">
          {items.map((cable) => {
            const isSelected = selected === cable.id
            const isExpanded = expandedId === cable.id
            const label = cable.shortName || cable.name
            return (
              <li key={cable.id}>
                <div
                  className={`flex min-h-12 w-full items-center gap-1 rounded-lg border transition-colors ${
                    isSelected
                      ? 'border-signal/40 bg-selected'
                      : 'border-transparent bg-sidebar hover:border-line'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(cable.id)}
                    aria-pressed={isSelected}
                    className="flex min-h-12 min-w-0 flex-1 items-center gap-3 px-2.5 py-2 text-left"
                  >
                    <Cable size={17} className="shrink-0 text-signal" />
                    <span className="truncate text-sm font-semibold text-ink" title={cable.name}>
                      {label}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={(event) => toggleExpand(event, cable.id)}
                    aria-expanded={isExpanded}
                    aria-label={isExpanded ? `Collapse details for ${label}` : `Expand details for ${label}`}
                    title={isExpanded ? 'Hide route details' : 'Show route details'}
                    className="mr-1 grid size-9 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-panel hover:text-ink"
                  >
                    {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>
                </div>
                {isExpanded && <CableRouteDetails cable={cable} />}
              </li>
            )
          })}
        </ul>
      ) : (
        <EmptyState title="No matching cables">Try another cable name.</EmptyState>
      )}
    </section>
  )
}
