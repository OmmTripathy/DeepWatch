const integer = new Intl.NumberFormat('en', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('en', { maximumFractionDigits: 1 })
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

export const number = (value) => integer.format(Number(value) || 0)
export const decimalNumber = (value) => decimal.format(Number(value) || 0)
export const short = (value) => compact.format(Number(value) || 0)
export const sum = (items, key) => items.reduce((total, item) => total + (Number(item?.[key]) || 0), 0)
