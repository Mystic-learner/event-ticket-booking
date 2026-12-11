import { request } from './api'

function stubFetch(status, body) {
  const text = body === null ? null : JSON.stringify(body)
  const fetchMock = vi.fn().mockResolvedValue(new Response(text, { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

test('sends the token and JSON body and returns the data', async () => {
  const fetchMock = stubFetch(201, { id: 1 })

  const data = await request('/api/things', { method: 'POST', body: { a: 1 }, token: 'abc' })

  expect(data).toEqual({ id: 1 })
  const [url, options] = fetchMock.mock.calls[0]
  expect(url).toBe('http://localhost:8000/api/things')
  expect(options.headers.Authorization).toBe('Bearer abc')
  expect(options.body).toBe('{"a":1}')
})

test('turns an error response into an error with its code and message', async () => {
  stubFetch(409, { error: { code: 'NOT_ENOUGH_SEATS', message: 'Not enough seats are available' } })

  await expect(request('/api/things')).rejects.toMatchObject({
    status: 409,
    code: 'NOT_ENOUGH_SEATS',
    message: 'Not enough seats are available',
  })
})

test('returns null for an empty 204 response', async () => {
  stubFetch(204, null)

  await expect(request('/api/things', { method: 'DELETE' })).resolves.toBeNull()
})
