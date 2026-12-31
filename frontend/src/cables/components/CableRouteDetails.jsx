import { Calendar, Globe2, Ruler } from 'lucide-react'
import { number } from '../../shared/format'
import { getVerifiedCableDetails } from '../cableDetailsData'

export default function CableRouteDetails({ cable }) {
  const details = getVerifiedCableDetails(cable.id, cable.name)
  const hasHours = Number(cable.fishing_hours) > 0
  const hasLocations = Number(cable.locations) > 0

  return (
    <div className="mt-1 mb-1 rounded-lg border border-line bg-sidebar px-3 py-2.5 text-[12px] leading-relaxed text-secondary">
      {cable.name && cable.shortName && cable.name !== cable.shortName && (
        <p className="mb-2 font-medium text-ink">{cable.name}</p>
      )}
      {details ? (
        <dl className="grid gap-1.5">
          {details.countries && (
            <div className="flex items-start gap-2">
              <Globe2 size={14} strokeWidth={1.5} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
              <div>
                <dt className="inline font-medium text-ink">Countries: </dt>
                <dd className="inline">{details.countries}</dd>
              </div>
            </div>
          )}
          {(details.length || details.rfs) && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {details.length && (
                <div className="flex items-center gap-1.5">
                  <Ruler size={14} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
                  <dt className="font-medium text-ink">Length:</dt>
                  <dd className="font-mono text-[11px]">{details.length}</dd>
                </div>
              )}
              {details.rfs && (
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
                  <dt className="font-medium text-ink">RFS:</dt>
                  <dd className="font-mono text-[11px]">{details.rfs}</dd>
                </div>
              )}
            </div>
          )}
        </dl>
      ) : (
        <p className="text-muted">Verified landing details are not cataloged for this route yet.</p>
      )}
      {(hasHours || hasLocations) && (
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-2 font-mono text-[11px] text-muted">
          {hasHours && <span>{number(cable.fishing_hours)} hrs</span>}
          {hasLocations && <span>{number(cable.locations)} grid cells</span>}
        </div>
      )}
    </div>
  )
}
