const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function normalizeMonthLabel(raw) {
  if (raw === null || raw === undefined || raw === '') return ''
  const str = String(raw).trim()
  const numeric = Number(str)
  if (Number.isInteger(numeric) && numeric >= 1 && numeric <= 12) return MONTH_NAMES[numeric - 1]
  const match = str.match(/^(\d{4})-(\d{2})/)
  if (match) {
    const idx = Number(match[2]) - 1
    if (idx >= 0 && idx < 12) return MONTH_NAMES[idx]
  }
  const lower = str.slice(0, 3).toLowerCase()
  const found = MONTH_NAMES.find((m) => m.toLowerCase() === lower)
  return found || str
}

export function formatGearLabel(raw) {
  if (!raw) return 'Other gear'
  const text = String(raw).replace(/[_-]+/g, ' ').trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function extractMonthlyData(apiMonthly, hotspotFeatures = []) {
  if (Array.isArray(apiMonthly) && apiMonthly.length > 0) {
    return apiMonthly.map((item) => ({
      month: normalizeMonthLabel(item.month ?? item._id ?? item.label ?? ''),
      hours: Number(item.fishing_hours ?? item.hours ?? item.total_hours ?? 0),
    }))
  }

  const buckets = new Map()
  for (const feature of hotspotFeatures) {
    const props = feature?.properties || {}
    const hours = Number(props.fishing_hours ?? props.hours ?? 0)
    if (Array.isArray(props.monthly)) {
      props.monthly.forEach((value, idx) => {
        const label = MONTH_NAMES[idx] || String(idx + 1)
        buckets.set(label, (buckets.get(label) || 0) + (Number(value) || 0))
      })
      continue
    }
    const rawMonth = props.month ?? props.period ?? props.date ?? props.year_month
    if (rawMonth !== undefined && rawMonth !== null && rawMonth !== '') {
      const label = normalizeMonthLabel(rawMonth)
      if (label) buckets.set(label, (buckets.get(label) || 0) + hours)
    }
  }

  if (buckets.size === 0) return []
  return Array.from(buckets.entries())
    .sort((a, b) => {
      const ia = MONTH_NAMES.indexOf(a[0])
      const ib = MONTH_NAMES.indexOf(b[0])
      if (ia >= 0 && ib >= 0) return ia - ib
      return a[0].localeCompare(b[0])
    })
    .map(([month, hours]) => ({ month, hours: Math.round(hours * 10) / 10 }))
}

export function extractGearData(apiGear, hotspotFeatures = []) {
  let rows = []
  if (Array.isArray(apiGear) && apiGear.length > 0) {
    rows = apiGear.map((item) => ({
      name: formatGearLabel(item.gear_type ?? item.name ?? item._id ?? 'Other gear'),
      value: Number(item.fishing_hours ?? item.hours ?? item.value ?? 0),
    }))
  } else {
    const buckets = new Map()
    for (const feature of hotspotFeatures) {
      const props = feature?.properties || {}
      const gearHours = props.gear_hours ?? props.gearHours
      if (gearHours && typeof gearHours === 'object' && !Array.isArray(gearHours)) {
        for (const [k, v] of Object.entries(gearHours)) {
          const name = formatGearLabel(k)
          buckets.set(name, (buckets.get(name) || 0) + (Number(v) || 0))
        }
        continue
      }
      const rawGear = props.gear_type ?? props.geartype ?? props.dominant_gear ?? props.gear
      if (rawGear) {
        const name = formatGearLabel(rawGear)
        const hours = Number(props.fishing_hours ?? props.hours ?? 0)
        buckets.set(name, (buckets.get(name) || 0) + hours)
      }
    }
    rows = Array.from(buckets.entries()).map(([name, value]) => ({ name, value }))
  }

  const filtered = rows.filter((item) => item.value > 0).sort((a, b) => b.value - a.value)
  const total = filtered.reduce((acc, item) => acc + item.value, 0)
  return filtered.map((item) => ({
    ...item,
    share: total > 0 ? (100 * item.value) / total : 0,
  }))
}

export function computeHotspotBounds(hotspotFeatures = []) {
  let minLat = Infinity
  let maxLat = -Infinity
  let minLng = Infinity
  let maxLng = -Infinity
  let count = 0

  for (const feature of hotspotFeatures) {
    const coords = feature?.geometry?.coordinates
    if (!Array.isArray(coords) || coords.length < 2) continue
    const lng = Number(coords[0])
    const lat = Number(coords[1])
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
    if (lng < minLng) minLng = lng
    if (lng > maxLng) maxLng = lng
    count += 1
  }

  if (!count) return null
  return [
    [minLat, minLng],
    [maxLat, maxLng],
  ]
}

export function medianNearestDistance(hotspotFeatures = []) {
  const distances = hotspotFeatures
    .map((feature) => Number(feature?.properties?.avg_nearest_cable_km))
    .filter((value) => Number.isFinite(value) && value >= 0)
    .sort((a, b) => a - b)

  if (!distances.length) return null
  const mid = Math.floor(distances.length / 2)
  return distances.length % 2 === 0 ? (distances[mid - 1] + distances[mid]) / 2 : distances[mid]
}

export function extractCableId(item) {
  const name = item?.properties?.name || item?.name || ''
  return String(item?.properties?.id || item?.id || item?._id || name)
}

export function extractCableName(item) {
  return String(item?.properties?.name || item?.name || item?.properties?.id || item?.id || 'Unnamed cable')
}

export function extractCableRegion(item) {
  return String(item?.properties?.region || item?.region || item?.properties?.ocean || '')
}

export function cableLines(feature) {
  const geom = feature?.geometry
  if (!geom || !Array.isArray(geom.coordinates)) return []
  if (geom.type === 'LineString') {
    const line = geom.coordinates
      .filter((pt) => Array.isArray(pt) && pt.length >= 2 && Number.isFinite(pt[0]) && Number.isFinite(pt[1]))
      .map(([lng, lat]) => [lat, lng])
    return line.length >= 2 ? [line] : []
  }
  if (geom.type === 'MultiLineString') {
    return geom.coordinates
      .map((segment) =>
        (Array.isArray(segment) ? segment : [])
          .filter((pt) => Array.isArray(pt) && pt.length >= 2 && Number.isFinite(pt[0]) && Number.isFinite(pt[1]))
          .map(([lng, lat]) => [lat, lng]),
      )
      .filter((line) => line.length >= 2)
  }
  return []
}

export function getCableBounds(cableFeature) {
  const lines = cableLines(cableFeature)
  let minLat = Infinity
  let maxLat = -Infinity
  let minLng = Infinity
  let maxLng = -Infinity
  let found = false
  for (const line of lines) {
    for (const [lat, lng] of line) {
      if (lat < minLat) minLat = lat
      if (lat > maxLat) maxLat = lat
      if (lng < minLng) minLng = lng
      if (lng > maxLng) maxLng = lng
      found = true
    }
  }
  if (!found) return null
  return [
    [minLat, minLng],
    [maxLat, maxLng],
  ]
}

export function isCableInBounds(cableFeature, bounds, paddingDeg = 2) {
  if (!bounds) return false
  const [[minLat, minLng], [maxLat, maxLng]] = bounds
  const pMinLat = minLat - paddingDeg
  const pMaxLat = maxLat + paddingDeg
  const pMinLng = minLng - paddingDeg
  const pMaxLng = maxLng + paddingDeg
  const lines = cableLines(cableFeature)
  for (const line of lines) {
    for (const [lat, lng] of line) {
      if (lat >= pMinLat && lat <= pMaxLat && lng >= pMinLng && lng <= pMaxLng) {
        return true
      }
    }
  }
  return false
}

export function extractRegionalCableIds(hotspotFeatures = []) {
  const ids = new Set()
  for (const feature of hotspotFeatures) {
    const props = feature?.properties || {}
    const cid = props.nearest_cable_id ?? props.cable_id ?? props.nearest_cable ?? props.cable
    if (cid !== undefined && cid !== null && cid !== '') {
      ids.add(String(cid).toLowerCase())
    }
  }
  return ids
}

export function exportMonthlyCsv(monthly, yearLabel = '2024') {
  const csv = [['Dataset period', 'Month', 'Fishing hours'], ...monthly.map(({ month, hours }) => [yearLabel, month, hours])]
    .map((row) => row.join(','))
    .join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `deepwatch-monthly-${yearLabel}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
