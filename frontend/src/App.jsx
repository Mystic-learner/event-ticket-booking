import { NavLink, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import Icon from './components/Icon'
import BookingsPage from './pages/BookingsPage'
import EventsPage from './pages/EventsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

function navClass({ isActive }) {
  const base = 'rounded-full px-4 py-1.5 text-sm font-semibold transition'
  return isActive ? `${base} bg-white text-indigo-700` : `${base} text-indigo-100 hover:bg-white/15`
}

function Layout() {
  const { token, user, error, logout } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (!user) return <p className="p-6">{error || 'Loading...'}</p>

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-10 bg-slate-900/95 text-white shadow-lg backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-indigo-500 to-fuchsia-500">
                <Icon name="ticket" className="h-5 w-5" />
              </span>
              <span className="text-lg font-extrabold tracking-tight">Event Tickets</span>
            </div>
            <nav className="flex gap-1 rounded-full bg-white/10 p-1">
              <NavLink to="/" end className={navClass}>
                Events
              </NavLink>
              <NavLink to="/bookings" className={navClass}>
                My Bookings
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {user.role === 'admin' && (
              <span className="rounded-full bg-amber-300 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                Admin
              </span>
            )}
            <span className="grid h-9 w-9 place-items-center rounded-full bg-linear-to-br from-indigo-400 to-fuchsia-500 text-sm font-bold">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <p className="hidden text-sm text-slate-300 md:block">Signed in as {user.name}</p>
            <button
              onClick={logout}
              className="rounded-full border border-white/30 px-4 py-1.5 text-sm font-semibold hover:bg-white/10"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<EventsPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
      </Route>
    </Routes>
  )
}
