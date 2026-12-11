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
