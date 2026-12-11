import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { fakeServer, renderApp, USER } from './test/server'

test('creates an account and signs the new user in', async () => {
  const fetchMock = fakeServer({
    'POST /api/auth/register': [201, USER],
    'POST /api/auth/login': [200, { access_token: 'abc' }],
    'GET /api/auth/me': [200, USER],
  })
  renderApp('/register')
  const user = userEvent.setup()

  await user.type(await screen.findByLabelText('Name'), USER.name)
  await user.type(screen.getByLabelText('Email'), USER.email)
  await user.type(screen.getByLabelText('Password'), 's3cret-pass')
  await user.click(screen.getByRole('button', { name: 'Create account' }))

  expect(await screen.findByText('Signed in as Asha')).toBeInTheDocument()
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
    name: 'Asha',
    email: USER.email,
    password: 's3cret-pass',
  })
})
