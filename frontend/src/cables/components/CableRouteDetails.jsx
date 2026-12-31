import { Calendar, Globe2, Ruler } from 'lucide-react'
import { number } from '../../shared/format'
import { getVerifiedCableDetails } from '../cableDetailsData'

export default function CableRouteDetails({ cable }) {
  const details = getVerifiedCableDetails(cable.id, cable.name)
  const hasHours = Number(cable.fishing_hours) > 0
  const hasLocations = Number(cable.locations) > 0

  return (
    <div className="mt-1 rounded-lg border border-line bg-panel px-3 py-2.5 text-xs leading-relaxed text-muted">
      {cable.name && cable.shortName && cable.name !== cable.shortName && (
        <p className="mb-2 font-medium text-ink">{cable.name}</p>
      )}
      {details ? (
        <dl className="grid gap-1.5">
          {details.countries && (
            <div className="flex items-start gap-2">
              <Globe2 size={13} className="mt-0.5 shrink-0 text-signal" aria-hidden="true" />
              <div>
                <dt className="inline font-semibold text-ink">Countries: </dt>
                <dd className="inline">{details.countries}</dd>
              </div>
            </div>
          )}
          {(details.length || details.rfs) && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {details.length && (
                <div className="flex items-center gap-1.5">
                  <Ruler size={13} className="shrink-0 text-solar" aria-hidden="true" />
                  <dt className="font-semibold text-ink">Length:</dt>
                  <dd>{details.length}</dd>
                </div>
              )}
              {details.rfs && (
                <div className="flex items-center gap-1.5">
                  <Calendar size={13} className="shrink-0 text-lunar" aria-hidden="true" />
                  <dt className="font-semibold text-ink">RFS:</dt>
                  <dd>{details.rfs}</dd>
                </div>
              )}
            </div>
          )}
        </dl>
      ) : (
        <p>Verified landing details are not cataloged for this route yet.</p>
      )}
      {(hasHours || hasLocations) && (
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-2 text-[11px] text-muted">
          {hasHours && <span>{number(cable.fishing_hours)} fishing hrs</span>}
          {hasLocations && <span>{number(cable.locations)} grid cells</span>}
        </div>
      )}
    </div>
  )
}
