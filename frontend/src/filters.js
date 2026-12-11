import { formatPrice } from './format'

export const EMPTY_FILTERS = { name: '', venue: '', category: '', dateFrom: '', dateTo: '', minPrice: '', maxPrice: '' }

export const SORTS = [
  { value: 'date', label: 'Date (soonest)' },
  { value: 'price-asc', label: 'Price (low to high)' },
  { value: 'price-desc', label: 'Price (high to low)' },
  { value: 'seats', label: 'Fewest seats left' },
]

const PRICE = /^\d{1,8}(\.\d{1,2})?$/
const PRICE_MESSAGE = 'Enter a price such as 500 or 499.99'

function localIso(day, time) {
  const value = new Date(`${day}T${time}`)
  return Number.isNaN(value.getTime()) ? '' : value.toISOString()
}

export function buildQuery(filters) {
  const params = new URLSearchParams()
  const put = (key, value) => {
    if (value) params.set(key, value)
  }
  put('name', filters.name.trim())
  put('venue', filters.venue.trim())
  put('category', filters.category.trim())
  if (filters.dateFrom) put('date_from', localIso(filters.dateFrom, '00:00:00'))
  if (filters.dateTo) put('date_to', localIso(filters.dateTo, '23:59:59'))
  put('min_price', filters.minPrice.trim())
  put('max_price', filters.maxPrice.trim())
  return params.toString()
}

export function validateFilters(filters) {
  const errors = {}
  const min = filters.minPrice.trim()
  const max = filters.maxPrice.trim()
  if ((min && !PRICE.test(min)) || (max && !PRICE.test(max))) errors.price = PRICE_MESSAGE
  else if (min && max && Number(min) > Number(max)) errors.price = 'Min price must not be above max price'
  if (filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo) {
    errors.date = 'From date must not be after To date'
  }
  return errors
}

function money(value) {
  return Number.isFinite(Number(value)) ? formatPrice(Number(value)) : value
}

export function activeFilters(filters) {
  const items = []
  const add = (key, label) => items.push({ key, label })
  if (filters.name.trim()) add('name', `Name: ${filters.name.trim()}`)
  if (filters.venue) add('venue', `Venue: ${filters.venue}`)
  if (filters.category) add('category', `Category: ${filters.category}`)
  if (filters.dateFrom) add('dateFrom', `From ${filters.dateFrom}`)
  if (filters.dateTo) add('dateTo', `To ${filters.dateTo}`)
  if (filters.minPrice.trim()) add('minPrice', `Min ${money(filters.minPrice.trim())}`)
  if (filters.maxPrice.trim()) add('maxPrice', `Max ${money(filters.maxPrice.trim())}`)
  return items
}

const COMPARE = {
  date: () => 0,
  'price-asc': (a, b) => Number(a.price) - Number(b.price),
  'price-desc': (a, b) => Number(b.price) - Number(a.price),
  seats: (a, b) => a.seats_available - b.seats_available,
}

export function sortEvents(events, sort) {
  const compare = COMPARE[sort] ?? COMPARE.date
  return [...events].sort(
    (a, b) => compare(a, b) || new Date(a.starts_at) - new Date(b.starts_at) || a.id - b.id,
  )
}

export function facetsFrom(events) {
  const unique = (values) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b))
  return {
    venues: unique(events.map((event) => event.venue)),
    categories: unique(events.map((event) => event.category)),
  }
}
