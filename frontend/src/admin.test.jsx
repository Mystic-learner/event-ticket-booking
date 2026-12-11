import { fireEvent, screen } from '@testing-library/react'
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

function setup(role = 'admin') {
  localStorage.setItem('token', 'abc')
  const fetchMock = fakeServer({
    'GET /api/auth/me': [200, { ...USER, role }],
    'GET /api/events': [200, [EVENT]],
    'POST /api/events': [201, EVENT],
    'PUT /api/events/1': [200, EVENT],
    'DELETE /api/events/1': [204, null],
    'POST /api/events/1/add-seats': [200, EVENT],
  })
  renderApp('/')
  return { fetchMock, user: userEvent.setup() }
}

function sent(fetchMock, method) {
  return fetchMock.mock.calls.find(([, options]) => options.method === method)
}

test('hides admin tools from regular users', async () => {
  setup('user')

  await screen.findByRole('heading', { name: 'Rock Night' })

  expect(screen.queryByRole('button', { name: 'Add event' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
})

test('adds an event', async () => {
  const { fetchMock, user } = setup()

  await user.click(await screen.findByRole('button', { name: 'Add event' }))
  await user.type(screen.getByLabelText('Code'), 'NEW-1')
  await user.type(screen.getByLabelText('Name'), 'Jazz')
  await user.type(screen.getByLabelText('Venue'), 'Hall')
  await user.type(screen.getByLabelText('Category'), 'music')
  fireEvent.change(screen.getByLabelText('Starts at'), { target: { value: '2099-02-01T18:00' } })
  await user.type(screen.getByLabelText('Price'), '25')
  await user.type(screen.getByLabelText('Seats'), '50')
  await user.click(screen.getByRole('button', { name: 'Save event' }))

  expect(await screen.findByRole('status')).toHaveTextContent('Event saved')
  expect(JSON.parse(sent(fetchMock, 'POST')[1].body)).toMatchObject({
    code: 'NEW-1',
    price: 25,
    seats_available: 50,
  })
})

test('edits an event without sending seats', async () => {
  const { fetchMock, user } = setup()

  await user.click(await screen.findByRole('button', { name: 'Edit' }))
  await user.clear(screen.getByLabelText('Name'))
  await user.type(screen.getByLabelText('Name'), 'New name')
  await user.click(screen.getByRole('button', { name: 'Save event' }))

  expect(await screen.findByRole('status')).toHaveTextContent('Event saved')
  const body = JSON.parse(sent(fetchMock, 'PUT')[1].body)
  expect(body.name).toBe('New name')
  expect(body).not.toHaveProperty('seats_available')
})

test('adds seats', async () => {
  const { fetchMock, user } = setup()

  await user.type(await screen.findByLabelText('Seats to add'), '5')
  await user.click(screen.getByRole('button', { name: 'Add seats' }))

  expect(await screen.findByRole('status')).toHaveTextContent('Seats added')
  expect(JSON.parse(sent(fetchMock, 'POST')[1].body)).toEqual({ seats: 5 })
})

test('deletes an event after confirming', async () => {
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  const { fetchMock, user } = setup()

  await user.click(await screen.findByRole('button', { name: 'Delete' }))

  expect(await screen.findByRole('status')).toHaveTextContent('Event deleted')
  expect(sent(fetchMock, 'DELETE')).toBeDefined()
})
