import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import UserMenu from './components/UserMenu'

const USER = { id: 1, name: 'Asha', email: 'asha@example.com', role: 'user' }

function setup() {
  const onToggle = vi.fn()
  const onLogout = vi.fn()
  render(<UserMenu user={USER} mode="dark" onToggle={onToggle} onLogout={onLogout} />)
  return { onToggle, onLogout, user: userEvent.setup() }
}

test('opens from the avatar and shows who is signed in', async () => {
  const { user } = setup()
  const trigger = screen.getByRole('button', { name: 'Account menu' })

  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()

  await user.click(trigger)

  expect(trigger).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('menu')).toHaveTextContent('asha@example.com')
  expect(screen.getByRole('menuitem', { name: 'Switch to light theme' })).toHaveFocus()
})

test('moves with the arrow keys and wraps around', async () => {
  const { user } = setup()
  await user.click(screen.getByRole('button', { name: 'Account menu' }))

  await user.keyboard('{ArrowDown}')
  expect(screen.getByRole('menuitem', { name: 'Log out' })).toHaveFocus()
  await user.keyboard('{ArrowDown}')
  expect(screen.getByRole('menuitem', { name: 'Switch to light theme' })).toHaveFocus()
  await user.keyboard('{End}')
  expect(screen.getByRole('menuitem', { name: 'Log out' })).toHaveFocus()
  await user.keyboard('{Home}')
  expect(screen.getByRole('menuitem', { name: 'Switch to light theme' })).toHaveFocus()
})

test('closes on Escape and gives focus back to the avatar', async () => {
  const { user } = setup()
  const trigger = screen.getByRole('button', { name: 'Account menu' })
  await user.click(trigger)

  await user.keyboard('{Escape}')

  expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  expect(trigger).toHaveFocus()
})

test('closes on an outside click', async () => {
  const { user } = setup()
  await user.click(screen.getByRole('button', { name: 'Account menu' }))

  await user.click(document.body)

  expect(screen.queryByRole('menu')).not.toBeInTheDocument()
})

test('switches the theme and logs out from the menu', async () => {
  const { onToggle, onLogout, user } = setup()
  const trigger = screen.getByRole('button', { name: 'Account menu' })

  await user.click(trigger)
  await user.click(screen.getByRole('menuitem', { name: 'Switch to light theme' }))
  expect(onToggle).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()

  await user.click(trigger)
  await user.click(screen.getByRole('menuitem', { name: 'Log out' }))
  expect(onLogout).toHaveBeenCalledTimes(1)
})
