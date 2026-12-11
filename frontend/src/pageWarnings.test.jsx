import { screen } from '@testing-library/react'
import { fakeServer, renderApp, USER } from './test/server'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the events page renders without duplicate React keys', async () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
  localStorage.setItem('token', 'abc')
  fakeServer({ 'GET /api/auth/me': [200, USER], 'GET /api/events': [200, []] })

  renderApp('/')
  await screen.findByText('No events found.')

  const duplicateKeys = errors.mock.calls.filter(([message]) => String(message).includes('same key'))
  expect(duplicateKeys).toEqual([])
})
