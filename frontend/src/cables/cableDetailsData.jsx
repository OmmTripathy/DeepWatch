// Verified submarine cable details (short & direct) sourced from TeleGeography Submarine Cable Map,
// Submarine Cable Networks, and Wikipedia. Entries only include cables we explicitly verified.
// Keys match lowercase cable IDs or full names from ml/dw_data/cable-geo.json & cable_exposure_2024.csv.

export const VERIFIED_CABLE_DETAILS = {
  'seamewe-3': {
    countries: 'Australia, China, Egypt, France, India, Indonesia, Italy, Malaysia, Oman, Pakistan, Singapore, Sri Lanka, Thailand, UAE, UK, Vietnam (33 total)',
    length: '~39,000 km',
    rfs: '1999 (retired Dec 2024)',
  },
  'seamewe-4': {
    countries: 'Algeria, Bangladesh, Egypt, France, India, Italy, Malaysia, Pakistan, Saudi Arabia, Singapore, Sri Lanka, Thailand, Tunisia, UAE',
    length: '~20,000 km',
    rfs: '2005',
  },
  'seamewe-5': {
    countries: 'Bangladesh, Djibouti, Egypt, France, India, Indonesia, Italy, Malaysia, Myanmar, Oman, Pakistan, Qatar, Saudi Arabia, Singapore, Sri Lanka, UAE, Yemen',
    length: '~20,000 km',
    rfs: '2016',
  },
  'seamewe-6': {
    countries: 'Bahrain, Bangladesh, Djibouti, Egypt, France, India, Indonesia, Italy, Malaysia, Maldives, Myanmar, Oman, Pakistan, Qatar, Saudi Arabia, Singapore, Sri Lanka, Thailand, Turkey, UAE, Yemen',
    length: '~19,200–21,700 km',
    rfs: '2026 / 2027 (rollout)',
  },
  'asia-africa-europe-1-aae-1': {
    countries: 'Cambodia, Djibouti, Egypt, France, Greece, Hong Kong, India, Italy, Malaysia, Myanmar, Oman, Pakistan, Qatar, Saudi Arabia, Singapore, Thailand, UAE, Vietnam, Yemen',
    length: '~25,000 km',
    rfs: '2017',
  },
  falcon: {
    countries: 'Bahrain, Egypt, India, Iraq, Kuwait, Maldives, Oman, Qatar, Saudi Arabia, Sri Lanka, Sudan, UAE, Yemen',
    length: '~10,300 km',
    rfs: '2006',
  },
  'flag-europe-asia-fea': {
    countries: 'China, Egypt, Hong Kong, India, Italy, Japan, Jordan, Malaysia, Saudi Arabia, South Korea, Spain, Thailand, UAE, UK',
    length: '~28,000 km',
    rfs: '1997',
  },
  '2africa': {
    countries: '33 countries across Africa, Europe, Middle East & India (incl. India, Kenya, Oman, Pakistan, Qatar, Saudi Arabia, South Africa, Tanzania, UAE)',
    length: '~45,000 km',
    rfs: 'Phased (2024–2025)',
  },
  'eac-c2c': {
    countries: 'China, Hong Kong, Japan, Philippines, Singapore, South Korea, Taiwan, Vietnam',
    length: '~36,500 km',
    rfs: '2001–2002 (merged 2007)',
  },
  'apcn-2': {
    countries: 'China, Hong Kong, Japan, Malaysia, Philippines, Singapore, South Korea, Taiwan',
    length: '~19,000 km',
    rfs: '2000',
  },
  'asia-direct-cable-adc': {
    countries: 'China, Hong Kong, Japan, Philippines, Singapore, Thailand, Vietnam',
    length: '9,988 km',
    rfs: '2024',
  },
  'tata-tgn-intra-asia-tgn-ia': {
    countries: 'Guam (USA), Hong Kong, Japan, Philippines, Singapore, Vietnam',
    length: '~6,700 km',
    rfs: '2009',
  },
  'asia-america-gateway-aag-cable-system': {
    countries: 'Brunei, Guam (USA), Hawaii (USA), Hong Kong, Malaysia, Philippines, Singapore, Thailand, USA, Vietnam',
    length: '~20,000 km',
    rfs: '2009',
  },
  'hainan-to-hong-kong-express-h2he': {
    countries: 'China (Hainan, Guangdong), Hong Kong',
    length: '~675 km',
    rfs: '2021',
  },
  'gulf-bridge-international-cable-system-gbicsmiddle-east-north-africa-mena-cable-system': {
    countries: 'Bahrain, Djibouti, Egypt, India, Iraq, Italy, Kuwait, Oman, Qatar, Saudi Arabia, UAE',
    length: '~8,800 km (MENA)',
    rfs: '2012–2014',
  },
  'southeast-asia-japan-cable-sjc': {
    countries: 'Brunei, China, Hong Kong, Indonesia, Japan, Philippines, Singapore, Thailand',
    length: '~8,900 km',
    rfs: '2013',
  },
  'asia-pacific-gateway-apg': {
    countries: 'China, Hong Kong, Japan, Malaysia, Singapore, South Korea, Taiwan, Thailand, Vietnam',
    length: '~10,400 km',
    rfs: '2016',
  },
  'flag-north-asia-loopreach-north-asia-loop': {
    countries: 'Hong Kong, Japan, South Korea, Taiwan',
    length: '~9,500–10,000 km',
    rfs: '2001',
  },
  'asia-submarine-cable-express-asecahaya-malaysia': {
    countries: 'China, Hong Kong, Japan, Malaysia, Philippines, Singapore',
    length: '~8,148 km',
    rfs: '2012',
  },
  'fiber-optic-gulf-fog': {
    countries: 'Bahrain, Kuwait, Qatar, UAE',
    length: '~1,300 km',
    rfs: '1998',
  },
  'tata-tgn-gulf': {
    countries: 'Bahrain, Oman, Qatar, Saudi Arabia, UAE',
    length: '~4,031 km',
    rfs: '2011',
  },
  'sea-h2x': {
    countries: 'China (Hainan), Hong Kong, Malaysia, Philippines, Singapore, Thailand',
    length: '~5,746 km',
    rfs: '2026',
  },
  'singapore-myanmar-sigmar': {
    countries: 'Myanmar, Singapore',
    length: '~2,227 km',
    rfs: '2023',
  },
  'southeast-asia-japan-cable-2-sjc2': {
    countries: 'Cambodia, China, Hong Kong, Japan, Singapore, South Korea, Taiwan, Thailand, Vietnam',
    length: '~10,500 km',
    rfs: '2025',
  },
  'tata-tgn-tata-indicom': {
    countries: 'India, Singapore',
    length: '~3,175 km',
    rfs: '2004',
  },
  'i2i-cable-network-i2icn': {
    countries: 'India, Singapore',
    length: '~3,200 km',
    rfs: '2002',
  },
  'india-asia-xpress-iax': {
    countries: 'India, Malaysia, Singapore, Sri Lanka, Thailand',
    rfs: '2023–2024',
  },
  mist: {
    countries: 'India, Malaysia, Myanmar, Singapore, Thailand',
    length: '~8,100 km',
    rfs: '2025',
  },
  'kuwait-iran': {
    countries: 'Iran, Kuwait',
    length: '~380 km',
    rfs: '2005',
  },
  'bay-of-bengal-gateway-bbg': {
    countries: 'India, Malaysia, Oman, Sri Lanka, UAE',
    length: '~8,100 km',
    rfs: '2016',
  },
  'malaysia-cambodia-thailand-mct-cable': {
    countries: 'Cambodia, Malaysia, Thailand',
    length: '~1,300 km',
    rfs: '2017',
  },
  'peace-cable': {
    countries: 'Cyprus, Djibouti, Egypt, France, Kenya, Maldives, Malta, Pakistan, Saudi Arabia, Seychelles, Singapore, Somalia, Tunisia',
    length: '~15,000–25,000 km',
    rfs: '2022',
  },
  safe: {
    countries: 'India, La Réunion, Malaysia, Mauritius, South Africa',
    length: '~13,104 km',
    rfs: '2002',
  },
  imewe: {
    countries: 'Egypt, France, India, Italy, Lebanon, Pakistan, Saudi Arabia, UAE',
    length: '~12,091 km',
    rfs: '2010',
  },
  'oman-australia-cable-oac': {
    countries: 'Australia, Cocos (Keeling) Islands, Diego Garcia, Oman',
    length: '~9,800 km',
    rfs: '2022',
  },
}

export function getVerifiedCableDetails(id, name) {
  const idKey = String(id || '').trim().toLowerCase()
  const nameKey = String(name || '').trim().toLowerCase()
  return VERIFIED_CABLE_DETAILS[idKey] || VERIFIED_CABLE_DETAILS[nameKey] || null
}

function formatSegmentLabel(segment) {
  const cleaned = segment.trim()
  if (!cleaned) return ''
  const acronymMatch = cleaned.match(/\(([^()]{2,14})\)/)
  if (acronymMatch && cleaned.length > 18) {
    return acronymMatch[1].trim().toUpperCase()
  }
  const stripped = cleaned
    .replace(/\b(submarine cable system|cable system|submarine cable|cable network|cable|system)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  return stripped || cleaned
}

export function formatCableShortName(name, fallbackId) {
  const raw = String(name || fallbackId || '').trim()
  if (!raw) return 'Route'
  if (raw.includes('/')) {
    const parts = raw.split('/').map(formatSegmentLabel).filter(Boolean)
    if (parts.length) return parts.join(' / ')
  }
  return formatSegmentLabel(raw)
}
