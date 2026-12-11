import { EMPTY_FILTERS, activeFilters, buildQuery, facetsFrom, sortEvents, validateFilters } from './filters'

const RUPEE = '\u20B9'
const filled = (values) => ({ ...EMPTY_FILTERS, ...values })

test('builds a query from only the filled filters, in a stable order', () => {
  expect(buildQuery(EMPTY_FILTERS)).toBe('')
  expect(buildQuery(filled({ minPrice: '10', name: ' rock ' }))).toBe('name=rock&min_price=10')
  expect(buildQuery(filled({ venue: 'Grand Arena', category: 'concert', maxPrice: '99.5' }))).toBe(
    'venue=Grand+Arena&category=concert&max_price=99.5',
  )
})

test('turns the date range into whole local days', () => {
  const params = new URLSearchParams(buildQuery(filled({ dateFrom: '2030-01-10', dateTo: '2030-01-12' })))

  expect(params.get('date_from')).toBe(new Date(2030, 0, 10, 0, 0, 0).toISOString())
  expect(params.get('date_to')).toBe(new Date(2030, 0, 12, 23, 59, 59).toISOString())
})

test('accepts empty and sensible ranges', () => {
  expect(validateFilters(EMPTY_FILTERS)).toEqual({})
  expect(
    validateFilters(filled({ minPrice: '10', maxPrice: '10', dateFrom: '2030-01-10', dateTo: '2030-01-10' })),
  ).toEqual({})
})

test('rejects a minimum above the maximum and a start after the end', () => {
  expect(validateFilters(filled({ minPrice: '50', maxPrice: '10' })).price).toBe('Min price must not be above max price')
  expect(validateFilters(filled({ dateFrom: '2030-02-01', dateTo: '2030-01-01' })).date).toBe(
    'From date must not be after To date',
  )
})

test('rejects prices the API would refuse', () => {
  for (const bad of ['-5', 'abc', '1.234']) {
    expect(validateFilters(filled({ minPrice: bad })).price).toBe('Enter a price such as 500 or 499.99')
  }
})

test('lists the active filters so each can be removed', () => {
  expect(activeFilters(EMPTY_FILTERS)).toEqual([])
  expect(
    activeFilters(filled({ name: ' rock ', venue: 'Blue Hall', minPrice: '10', dateFrom: '2030-01-10' })),
  ).toEqual([
    { key: 'name', label: 'Name: rock' },
    { key: 'venue', label: 'Venue: Blue Hall' },
    { key: 'dateFrom', label: 'From 2030-01-10' },
    { key: 'minPrice', label: `Min ${RUPEE}10` },
  ])
})

const A = { id: 1, name: 'A', price: 50, seats_available: 10, starts_at: '2030-01-03T10:00:00Z' }
const B = { id: 2, name: 'B', price: 80, seats_available: 30, starts_at: '2030-01-01T10:00:00Z' }
const C = { id: 3, name: 'C', price: 20, seats_available: 5, starts_at: '2030-01-02T10:00:00Z' }

test('sorts by date, price and seats left without touching the input', () => {
  const events = [A, B, C]
  const names = (sort) => sortEvents(events, sort).map((event) => event.name)

  expect(names('date')).toEqual(['B', 'C', 'A'])
  expect(names('price-asc')).toEqual(['C', 'A', 'B'])
  expect(names('price-desc')).toEqual(['B', 'A', 'C'])
  expect(names('seats')).toEqual(['C', 'A', 'B'])
  expect(names('nonsense')).toEqual(['B', 'C', 'A'])
  expect(events).toEqual([A, B, C])
})

test('collects unique, sorted venues and categories', () => {
  expect(
    facetsFrom([
      { venue: 'Blue Hall', category: 'concert' },
      { venue: 'Arena', category: 'concert' },
      { venue: 'Blue Hall', category: '' },
    ]),
  ).toEqual({ venues: ['Arena', 'Blue Hall'], categories: ['concert'] })
})
