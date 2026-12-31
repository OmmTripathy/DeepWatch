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
        title="Cable directory"
        description={`${items.length} matching routes`}
      />
      <label className="relative mt-4 block">
        <Search size={15} strokeWidth={1.5} className="pointer-events-none absolute top-2.5 left-3 text-muted" />
        <input
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Search cables by name"
          placeholder="Search cable name"
          className="h-9 w-full rounded-lg border border-line bg-sidebar pr-3 pl-9 text-[13px] text-ink placeholder:text-muted focus:border-signal focus:outline-none"
        />
      </label>
      {items.length ? (
        <ul className="mt-3 grid max-h-[540px] gap-1 overflow-y-auto pr-1">
          {items.map((cable) => {
            const isSelected = selected === cable.id
            const isExpanded = expandedId === cable.id
            const label = cable.shortName || cable.name
            return (
              <li key={cable.id}>
                <div
                  className={`relative flex h-10 w-full items-center gap-1 rounded-lg border transition-colors duration-150 ${
                    isSelected
                      ? 'border-inverse bg-inverse text-inverse-ink'
                      : 'border-transparent bg-transparent hover:bg-raised'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(cable.id)}
                    aria-pressed={isSelected}
                    className="flex h-full min-w-0 flex-1 items-center gap-2.5 px-2.5 text-left"
                  >
                    <Cable
                      size={15}
                      strokeWidth={1.5}
                      className={`shrink-0 ${isSelected ? 'text-inverse-ink' : 'text-muted'}`}
                    />
                    <span
                      className={`truncate text-[13px] ${
                        isSelected ? 'font-medium text-inverse-ink' : 'font-normal text-secondary'
                      }`}
                      title={cable.name}
                    >
                      {label}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={(event) => toggleExpand(event, cable.id)}
                    aria-expanded={isExpanded}
                    aria-label={isExpanded ? `Collapse details for ${label}` : `Expand details for ${label}`}
                    title={isExpanded ? 'Hide route details' : 'Show route details'}
                    className={`mr-1 grid size-7 shrink-0 place-items-center rounded-md transition-colors duration-150 ${
                      isSelected
                        ? 'text-inverse-ink/75 hover:bg-inverse-ink/15 hover:text-inverse-ink'
                        : 'text-muted hover:bg-panel hover:text-ink'
                    }`}
                  >
                    {isExpanded ? (
                      <ChevronDown size={15} strokeWidth={1.5} />
                    ) : (
                      <ChevronRight size={15} strokeWidth={1.5} />
                    )}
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
