const CURRENCY = 'INR'
const SELLING_FAST_AT = 10
const LOW_SEATS_AT = 10
const LIMITED_SEATS_AT = 25
const DAY_MS = 24 * 60 * 60 * 1000
const RELATIVE_DAYS = 30

const wholePrice = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})
const exactPrice = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const dateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })
const weekdayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long' })

export function formatPrice(amount) {
  const value = Number(amount)
  return (Number.isInteger(value) ? wholePrice : exactPrice).format(value)
}

export function formatDate(iso) {
  return dateFormat.format(new Date(iso))
}

export function formatTime(iso) {
  return timeFormat.format(new Date(iso))
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function formatRelative(iso, now = new Date()) {
  const date = new Date(iso)
  if (date <= now) return 'Started'
  const days = Math.round((startOfDay(date) - startOfDay(now)) / DAY_MS)
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days <= RELATIVE_DAYS) return `In ${days} days`
  return weekdayFormat.format(date)
}

export function availabilityBadge(seatsLeft) {
  return seatsLeft > 0 && seatsLeft <= SELLING_FAST_AT ? 'Selling fast' : null
}

export function seatLevel(seatsLeft) {
  if (seatsLeft <= 0) return 'soldout'
  if (seatsLeft <= LOW_SEATS_AT) return 'low'
  if (seatsLeft <= LIMITED_SEATS_AT) return 'limited'
  return 'plenty'
}
