import { useCallback, useEffect, useRef, useState } from 'react'
import { request } from './api'
import { useAuth } from './auth'

export function useList(path) {
  const { token } = useAuth()
  const [items, setItems] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const latest = useRef(0)

  // Only the most recent load may update the screen, so a slow older response cannot overwrite a newer one.
  const load = useCallback(() => {
    latest.current += 1
    const mine = latest.current
    return request(path, { token })
      .then((data) => {
        if (mine === latest.current) setItems(data)
      })
      .catch((failure) => {
        if (mine === latest.current) setError(failure.message)
      })
  }, [path, token])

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
