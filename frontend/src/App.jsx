import { NavLink, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import Icon from './components/Icon'
import ThemeToggle from './components/ThemeToggle'
import BookingsPage from './pages/BookingsPage'
import EventsPage from './pages/EventsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import { useMode } from './useMode'

function navClass({ isActive }) {
  const base = 'rounded-full px-4 py-1.5 text-sm font-semibold transition'
  return isActive ? `${base} bg-accent text-accent-fg` : `${base} text-muted hover:text-fg`
}

function Layout({ mode, onToggle }) {
  const { token, user, error, logout } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (!user) return <p className="p-6 text-muted">{error || 'Loading...'}</p>

  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-10 border-b border-line bg-bg/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-page py-3">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-accent-fg">
                <Icon name="ticket" className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">Event Tickets</span>
            </div>
            <nav className="flex gap-1 rounded-full border border-line bg-surface p-1">
              <NavLink to="/" end className={navClass}>
                Events
              </NavLink>
              <NavLink to="/bookings" className={navClass}>
                My Bookings
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle mode={mode} onToggle={onToggle} />
            {user.role === 'admin' && (
              <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-bold text-accent-text">Admin</span>
            )}
            <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-sm font-bold text-accent-fg">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <p className="hidden text-sm text-muted md:block">Signed in as {user.name}</p>
            <button
              onClick={logout}
              className="rounded-full border border-line px-4 py-1.5 text-sm font-semibold hover:bg-surface-2"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-page py-10">
        <Outlet />
      </main>
    </div>
  )
}

function WithToggle({ mode, onToggle, children }) {
  return (
    <>
      {children}
      <div className="fixed right-4 top-4 z-20">
        <ThemeToggle mode={mode} onToggle={onToggle} />
      </div>
    </>
  )
}

export default function App() {
  const [mode, toggle] = useMode()

  return (
    <Routes>
      <Route path="/login" element={<WithToggle mode={mode} onToggle={toggle}><LoginPage /></WithToggle>} />
      <Route path="/register" element={<WithToggle mode={mode} onToggle={toggle}><RegisterPage /></WithToggle>} />
      <Route element={<Layout mode={mode} onToggle={toggle} />}>
        <Route path="/" element={<EventsPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
      </Route>
    </Routes>
  )
}
