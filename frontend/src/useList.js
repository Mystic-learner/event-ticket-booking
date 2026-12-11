import { useCallback, useEffect, useState } from 'react'
import { request } from './api'
import { useAuth } from './auth'

export function useList(path) {
  const { token } = useAuth()
  const [items, setItems] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(
    () =>
      request(path, { token })
        .then(setItems)
        .catch((failure) => setError(failure.message)),
    [path, token],
  )

  useEffect(() => {
    setError('')
    setMessage('')
    load()
  }, [load])

  async function send(url, options, success) {
    setError('')
    setMessage('')
    let ok = false
    try {
      await request(url, { ...options, token })
      setMessage(success)
      ok = true
    } catch (failure) {
      setError(failure.message)
    }
    await load()
    return ok
  }

  return { items, message, error, send }
}
