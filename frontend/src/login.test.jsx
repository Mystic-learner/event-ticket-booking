import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { fakeServer, renderApp, USER } from './test/server'

const SIGNED_IN = {
  'POST /api/auth/login': [200, { access_token: 'abc' }],
  'GET /api/auth/me': [200, USER],
}

async function logIn() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Email'), USER.email)
  await user.type(screen.getByLabelText('Password'), 's3cret-pass')
  await user.click(screen.getByRole('button', { name: 'Log in' }))
  return user
}

test('sends an anonymous visitor to the login page', async () => {
  fakeServer({})
  renderApp('/')

  expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
})

test('shows who is signed in after logging in', async () => {
  fakeServer(SIGNED_IN)
  renderApp('/login')

  await logIn()

  expect(await screen.findByText('Signed in as Asha')).toBeInTheDocument()
})

test('shows the server message when login fails', async () => {
  fakeServer({
    'POST /api/auth/login': [401, { error: { message: 'Invalid email or password' } }],
  })
  renderApp('/login')

  await logIn()

  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
})

test('logs out back to the login page', async () => {
  fakeServer(SIGNED_IN)
  renderApp('/login')
  const user = await logIn()

  await user.click(await screen.findByRole('button', { name: 'Account menu' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Log out' }))

  expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  expect(localStorage.getItem('token')).toBeNull()
})

test('drops an expired token and asks to log in again', async () => {
  localStorage.setItem('token', 'old')
  fakeServer({ 'GET /api/auth/me': [401, { error: { message: 'expired' } }] })
  renderApp('/')

  expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
})
