import { screen } from '@testing-library/react'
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

test('lists upcoming events', async () => {
  setup([EVENT])

  expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument()
  expect(screen.getByText('10 seats left')).toBeInTheDocument()
})

test('searches with only the filled filters', async () => {
  const { fetchMock, user } = setup([EVENT], { 'GET /api/events/search': [200, []] })

  await user.type(await screen.findByLabelText('Search name'), 'rock')
  await user.type(screen.getByLabelText('Min price'), '10')
  await user.click(screen.getByRole('button', { name: 'Search' }))

  expect(await screen.findByText('No events found.')).toBeInTheDocument()
  expect(fetchMock.mock.calls.at(-1)[0]).toContain('/api/events/search?name=rock&min_price=10')
})

test('books the chosen number of tickets', async () => {
  const { fetchMock, user } = setup([EVENT], { 'POST /api/events/1/book': [201, { id: 5 }] })

  const tickets = await screen.findByLabelText('Tickets')
  await user.clear(tickets)
  await user.type(tickets, '2')
  await user.click(screen.getByRole('button', { name: 'Book' }))

  expect(await screen.findByRole('status')).toHaveTextContent('Booked 2 tickets for Rock Night')
  const call = fetchMock.mock.calls.find(([, options]) => options.method === 'POST')
  expect(JSON.parse(call[1].body)).toEqual({ tickets: 2 })
})

test('shows why a booking failed', async () => {
  const { user } = setup([EVENT], {
    'POST /api/events/1/book': [409, { error: { message: 'Not enough seats are available' } }],
  })

  await user.click(await screen.findByRole('button', { name: 'Book' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Not enough seats are available')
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
