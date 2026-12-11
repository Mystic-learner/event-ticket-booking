import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BookingDialog from './components/BookingDialog'

const RUPEE = '\u20B9'
const EVENT = {
  id: 1,
  name: 'Rock Night',
  venue: 'Grand Arena',
  category: 'concert',
  starts_at: '2099-06-15T12:00:00Z',
  price: 45.5,
  seats_available: 30,
}

function setup(props = {}) {
  const onConfirm = vi.fn()
  const onCancel = vi.fn()
  render(<BookingDialog event={EVENT} tickets={3} onConfirm={onConfirm} onCancel={onCancel} {...props} />)
  return { onConfirm, onCancel, user: userEvent.setup() }
}

test('summarises the booking before it is confirmed', () => {
  setup()
  const dialog = screen.getByRole('dialog', { name: 'Confirm your booking' })

  expect(dialog).toHaveTextContent('Rock Night')
  expect(dialog).toHaveTextContent('Grand Arena')
  expect(dialog).toHaveTextContent('3 tickets')
  expect(dialog).toHaveTextContent(`${RUPEE}45.50`)
  expect(dialog).toHaveTextContent(`${RUPEE}136.50`)
})

test('puts focus on the confirm button and confirms or cancels on request', async () => {
  const { onConfirm, onCancel, user } = setup()
  const confirm = screen.getByRole('button', { name: 'Confirm booking' })

  expect(confirm).toHaveFocus()
  await user.click(confirm)
  expect(onConfirm).toHaveBeenCalledTimes(1)

  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(onCancel).toHaveBeenCalledTimes(1)
})

test('closes on Escape', async () => {
  const { onCancel, user } = setup()

  await user.keyboard('{Escape}')

  expect(onCancel).toHaveBeenCalledTimes(1)
})

test('keeps focus inside the dialog when tabbing', async () => {
  const { user } = setup()

  await user.tab()
  expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  await user.tab()
  expect(screen.getByRole('button', { name: 'Confirm booking' })).toHaveFocus()
})

test('locks everything while the booking is being made', async () => {
  const { onCancel, user } = setup({ busy: true })

  expect(screen.getByRole('button', { name: 'Booking...' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
  await user.keyboard('{Escape}')
  expect(onCancel).not.toHaveBeenCalled()
})
