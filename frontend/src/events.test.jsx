import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { fakeServer, renderApp, USER } from './test/server'

const EVENT = {
  id: 1,
  code: 'EVT-1',
  name: 'Rock Night',
  venue: 'Grand Arena',
  category: 'concert',
  starts_at: '2099-01-01T18:00:00Z',
  price: 20,
  seats_available: 10,
}

const OTHER = {
  id: 2,
  code: 'EVT-2',
  name: 'Dev Conference',
  venue: 'Expo Centre',
  category: 'conference',
  starts_at: '2099-02-01T09:00:00Z',
  price: 99,
  seats_available: 300,
}

function setup(events, extra = {}) {
  localStorage.setItem('token', 'abc')
  const fetchMock = fakeServer({
    'GET /api/auth/me': [200, USER],
    'GET /api/events': [200, events],
    ...extra,
  })
  renderApp('/')
  return { fetchMock, user: userEvent.setup() }
}

const posted = (fetchMock) => fetchMock.mock.calls.some(([, options]) => options?.method === 'POST')

test('lists upcoming events', async () => {
  setup([EVENT])

  expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument()
  expect(screen.getByText('10 seats left')).toBeInTheDocument()
})

test('searches as you type with only the filled filters', async () => {
  const { fetchMock, user } = setup([EVENT], { 'GET /api/events/search': [200, []] })

  await user.type(await screen.findByLabelText('Search name'), 'rock')
  await user.click(screen.getByRole('button', { name: 'Filters' }))
  await user.type(screen.getByLabelText('Min price'), '10')

  await waitFor(() =>
    expect(fetchMock.mock.calls.at(-1)[0]).toContain('/api/events/search?name=rock&min_price=10'),
  )
  expect(await screen.findByText('No events found.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Search' })).not.toBeInTheDocument()
})

test('offers to clear the filters when nothing matches', async () => {
  const { user } = setup([EVENT], { 'GET /api/events/search': [200, []] })

  await user.type(await screen.findByLabelText('Search name'), 'zzz')
  expect(await screen.findByText('No events match your filters.')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Clear filters' }))

  expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument()
})

test('flags a minimum price above the maximum instead of searching', async () => {
  const { fetchMock, user } = setup([EVENT])

  await user.click(await screen.findByRole('button', { name: 'Filters' }))
  await user.type(screen.getByLabelText('Min price'), '50')
  await user.type(screen.getByLabelText('Max price'), '10')

  expect(await screen.findByText('Min price must not be above max price')).toBeInTheDocument()
  await new Promise((resolve) => setTimeout(resolve, 450))
  expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/search'))).toBe(false)
})

test('sorts the events by price', async () => {
  const { user } = setup([EVENT, OTHER])
  await screen.findByRole('heading', { name: 'Rock Night' })
  const titles = () => screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)

  expect(titles()).toEqual(['Rock Night', 'Dev Conference'])
  await user.click(screen.getByRole('combobox', { name: 'Sort by' }))
  await user.click(screen.getByRole('option', { name: 'Price (high to low)' }))

  expect(titles()).toEqual(['Dev Conference', 'Rock Night'])
})

test('filters by category with the chips', async () => {
  const { fetchMock, user } = setup([EVENT, OTHER], { 'GET /api/events/search': [200, [OTHER]] })

  await user.click(await screen.findByRole('button', { name: 'conference' }))

  await waitFor(() => expect(fetchMock.mock.calls.at(-1)[0]).toContain('/api/events/search?category=conference'))
  expect(screen.getByRole('button', { name: 'conference' })).toHaveAttribute('aria-pressed', 'true')
})

test('asks for confirmation, then books the chosen number of tickets', async () => {
  const { fetchMock, user } = setup([EVENT], { 'POST /api/events/1/book': [201, { id: 5 }] })

  const tickets = await screen.findByLabelText('Tickets')
  await user.clear(tickets)
  await user.type(tickets, '2')
  await user.click(screen.getByRole('button', { name: 'Book' }))

  const dialog = await screen.findByRole('dialog')
  expect(dialog).toHaveTextContent('Rock Night')
  expect(dialog).toHaveTextContent('2 tickets')
  expect(posted(fetchMock)).toBe(false)

  await user.click(screen.getByRole('button', { name: 'Confirm booking' }))

  expect(await screen.findByRole('status')).toHaveTextContent('Booked 2 tickets for Rock Night')
  const call = fetchMock.mock.calls.find(([, options]) => options?.method === 'POST')
  expect(JSON.parse(call[1].body)).toEqual({ tickets: 2 })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('books nothing when the confirmation is cancelled', async () => {
  const { fetchMock, user } = setup([EVENT])

  await user.click(await screen.findByRole('button', { name: 'Book' }))
  await user.click(await screen.findByRole('button', { name: 'Cancel' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(posted(fetchMock)).toBe(false)
})

test('shows why a booking failed', async () => {
  const { user } = setup([EVENT], {
    'POST /api/events/1/book': [409, { error: { message: 'Not enough seats are available' } }],
  })

  await user.click(await screen.findByRole('button', { name: 'Book' }))
  await user.click(await screen.findByRole('button', { name: 'Confirm booking' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Not enough seats are available')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('disables booking for a sold out event', async () => {
  setup([{ ...EVENT, seats_available: 0 }])

  expect(await screen.findByRole('button', { name: 'Sold out' })).toBeDisabled()
})

test('disables booking for a started event', async () => {
  setup([{ ...EVENT, starts_at: '2000-01-01T00:00:00Z' }])

  expect(await screen.findByRole('button', { name: 'Started' })).toBeDisabled()
})

test('flags events that are nearly sold out', async () => {
  setup([{ ...EVENT, seats_available: 3 }])

  expect(await screen.findByText('Selling fast')).toBeInTheDocument()
})

test('does not flag events with plenty of seats', async () => {
  setup([{ ...EVENT, seats_available: 50 }])

  await screen.findByRole('heading', { name: 'Rock Night' })

  expect(screen.queryByText('Selling fast')).not.toBeInTheDocument()
})

test('links to My Bookings after a successful booking', async () => {
  const { user } = setup([EVENT], { 'POST /api/events/1/book': [201, { id: 5 }] })

  await user.click(await screen.findByRole('button', { name: 'Book' }))
  await user.click(await screen.findByRole('button', { name: 'Confirm booking' }))

  expect(await screen.findByRole('link', { name: 'View my bookings' })).toHaveAttribute('href', '/bookings')
})
