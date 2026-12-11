import { NavLink, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import BookingsPage from './pages/BookingsPage'
import EventsPage from './pages/EventsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

function navClass({ isActive }) {
  const base = 'rounded-lg px-3 py-1.5 text-sm font-medium transition'
  return isActive ? `${base} bg-white/20 text-white` : `${base} text-indigo-100 hover:bg-white/10`
}

function Layout() {
  const { token, user, error, logout } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (!user) return <p className="p-6">{error || 'Loading...'}</p>

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-10 bg-indigo-700 text-white shadow">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-6">
            <span className="text-lg font-extrabold tracking-tight">Event Tickets</span>
            <nav className="flex gap-1">
              <NavLink to="/" end className={navClass}>
                Events
              </NavLink>
              <NavLink to="/bookings" className={navClass}>
                My Bookings
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {user.role === 'admin' && (
              <span className="rounded-full bg-amber-300 px-2 py-0.5 text-xs font-bold text-amber-900">
                Admin
              </span>
            )}
            <p>Signed in as {user.name}</p>
            <button
              onClick={logout}
              className="rounded-lg bg-white px-3 py-1.5 font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4 py-8">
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
