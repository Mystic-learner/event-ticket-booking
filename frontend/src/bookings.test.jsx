import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { fakeServer, renderApp, USER } from './test/server'

const BOOKING = {
  id: 7,
  event_name: 'Rock Night',
  venue: 'Grand Arena',
  starts_at: '2099-01-01T18:00:00Z',
  tickets: 2,
  total_price: 40,
  status: 'confirmed',
  can_cancel: true,
}
const CANCELLED = { ...BOOKING, id: 8, status: 'cancelled', can_cancel: false }

test('cancels a booking and offers Cancel only where allowed', async () => {
  localStorage.setItem('token', 'abc')
  const routes = {
    'GET /api/auth/me': [200, USER],
    'GET /api/bookings/me': [200, [BOOKING, CANCELLED]],
    'POST /api/bookings/7/cancel': [200, {}],
  }
  fakeServer(routes)
  renderApp('/bookings')
  const user = userEvent.setup()

  const button = await screen.findByRole('button', { name: 'Cancel booking' })
  expect(screen.getAllByRole('heading', { name: 'Rock Night' })).toHaveLength(2)
  routes['GET /api/bookings/me'] = [200, [CANCELLED]]
  await user.click(button)

  expect(await screen.findByRole('status')).toHaveTextContent('Booking cancelled')
})
