import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { request } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setError('')
  }, [])

  useEffect(() => {
    if (!token) return undefined
    let active = true
    request('/api/auth/me', { token })
      .then((me) => active && setUser(me))
      .catch((failure) => {
        if (!active) return
        if (failure.status === 401) logout()
        else setError('Could not reach the server')
      })
    return () => {
      active = false
    }
  }, [token, logout])

  async function login(email, password) {
    const data = await request('/api/auth/login', { method: 'POST', body: { email, password } })
    localStorage.setItem('token', data.access_token)
    setToken(data.access_token)
  }

  return (
    <AuthContext.Provider value={{ token, user, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
