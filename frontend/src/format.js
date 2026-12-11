const CURRENCY = 'USD'
const SELLING_FAST_AT = 10

const priceFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: CURRENCY })
const dateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

export function formatPrice(amount) {
  return priceFormat.format(amount)
}

export function formatDate(iso) {
  return dateFormat.format(new Date(iso))
}

export function availabilityBadge(seatsLeft) {
  return seatsLeft > 0 && seatsLeft <= SELLING_FAST_AT ? 'Selling fast' : null
}
