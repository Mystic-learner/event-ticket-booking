import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { AuthProvider } from '../auth'

export const USER = { id: 1, name: 'Asha', email: 'asha@example.com', role: 'user' }

export function fakeServer(routes) {
  const fetchMock = vi.fn(async (url, options) => {
    const key = `${options.method} ${new URL(url).pathname}`
    const [status, body] = routes[key] ?? [404, { error: { message: `no fake for ${key}` } }]
    return new Response(status === 204 ? null : JSON.stringify(body), { status })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

export function renderApp(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
}
