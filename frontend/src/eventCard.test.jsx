import { fireEvent, render, screen } from '@testing-library/react'
import EventCard from './components/EventCard'

const EVENT = {
  id: 1,
  name: 'Rock Night',
  venue: 'Grand Arena',
  category: 'concert',
  starts_at: '2099-06-15T12:00:00Z',
  price: 45.5,
  seats_available: 3,
}

test('steps the ticket count between one and the seats left', () => {
  render(<EventCard event={EVENT} onBook={() => {}} />)
  const input = screen.getByLabelText('Tickets')
  const more = screen.getByRole('button', { name: 'More tickets' })
  const fewer = screen.getByRole('button', { name: 'Fewer tickets' })

  fireEvent.click(fewer)
  expect(input).toHaveValue(1)

  fireEvent.click(more)
  fireEvent.click(more)
  fireEvent.click(more)
  expect(input).toHaveValue(3)

  fireEvent.click(fewer)
  expect(input).toHaveValue(2)
})

test('books the number of tickets chosen with the stepper', () => {
  const onBook = vi.fn()
  render(<EventCard event={EVENT} onBook={onBook} />)

  fireEvent.click(screen.getByRole('button', { name: 'More tickets' }))
  fireEvent.click(screen.getByRole('button', { name: 'Book' }))

  expect(onBook).toHaveBeenCalledWith(EVENT, 2)
})

test('caps a booking at ten tickets even when more seats are left', () => {
  render(<EventCard event={{ ...EVENT, seats_available: 50 }} onBook={() => {}} />)
  const more = screen.getByRole('button', { name: 'More tickets' })

  for (let i = 0; i < 12; i += 1) fireEvent.click(more)

  expect(screen.getByLabelText('Tickets')).toHaveValue(10)
  expect(more).toBeDisabled()
  expect(screen.getByText('Max 10 per booking')).toBeInTheDocument()
})

test('warns when only a few seats are left', () => {
  render(<EventCard event={{ ...EVENT, seats_available: 5 }} onBook={() => {}} />)

  expect(screen.getByText('Only 5 left')).toBeInTheDocument()
})

test('shows how soon the event starts, with the full date on hover', () => {
  const soon = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
  render(<EventCard event={{ ...EVENT, starts_at: soon }} onBook={() => {}} />)

  const label = screen.getByText('In 14 days')
  expect(label.closest('time')).toHaveAttribute('title', expect.stringContaining(String(new Date(soon).getFullYear())))
})

test('lowers the ticket count when fewer seats are left after a refresh', () => {
  const { rerender } = render(<EventCard event={{ ...EVENT, seats_available: 8 }} onBook={() => {}} />)
  const more = screen.getByRole('button', { name: 'More tickets' })

  for (let i = 0; i < 7; i += 1) fireEvent.click(more)
  expect(screen.getByLabelText('Tickets')).toHaveValue(8)

  rerender(<EventCard event={{ ...EVENT, seats_available: 3 }} onBook={() => {}} />)

  expect(screen.getByLabelText('Tickets')).toHaveValue(3)
})
