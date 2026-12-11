import { act, renderHook } from '@testing-library/react'
import { request } from './api'
import { useList } from './useList'

vi.mock('./auth', () => ({ useAuth: () => ({ token: 't' }) }))
vi.mock('./api', () => ({ request: vi.fn() }))

function deferred() {
  let resolve
  const promise = new Promise((done) => {
    resolve = done
  })
  return { promise, resolve }
}

test('keeps the newest results when an older request finishes last', async () => {
  const slow = deferred()
  const fast = deferred()
  request.mockImplementation((path) => (path === '/slow' ? slow.promise : fast.promise))

  const { result, rerender } = renderHook(({ path }) => useList(path), { initialProps: { path: '/slow' } })
  rerender({ path: '/fast' })

  await act(async () => {
    fast.resolve(['new'])
  })
  await act(async () => {
    slow.resolve(['old'])
  })

  expect(result.current.items).toEqual(['new'])
})
