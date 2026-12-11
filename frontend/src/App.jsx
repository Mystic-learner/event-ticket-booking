import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import BookingsPage from './pages/BookingsPage'
import EventsPage from './pages/EventsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

function Layout() {
  const { token, user, error, logout } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (!user) return <p className="p-6">{error || 'Loading...'}</p>

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-2 bg-indigo-600 p-4 text-white">
        <p>Signed in as {user.name}</p>
        <nav className="flex gap-4 font-semibold">
          <Link to="/">Events</Link>
          <Link to="/bookings">My Bookings</Link>
        </nav>
        <button onClick={logout} className="rounded-md bg-white px-3 py-1 text-indigo-700">
          Log out
        </button>
      </header>
      <main className="mx-auto max-w-5xl p-4">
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
