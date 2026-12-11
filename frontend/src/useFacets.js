import { useEffect, useMemo, useState } from 'react'
import { request } from './api'
import { useAuth } from './auth'
import { facetsFrom } from './filters'

// Venues and categories come from the unfiltered list, so the options never shrink while searching.
export function useFacets() {
  const { token } = useAuth()
  const [events, setEvents] = useState([])

  useEffect(() => {
    let current = true
    request('/api/events', { token })
      .then((data) => {
        if (current && Array.isArray(data)) setEvents(data)
      })
      .catch(() => {})
    return () => {
      current = false
    }
  }, [token])

  return useMemo(() => facetsFrom(events), [events])
}
