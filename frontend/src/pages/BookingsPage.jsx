import Notices from '../components/Notices'
import { useList } from '../useList'

export default function BookingsPage() {
  const { items, message, error, send } = useList('/api/bookings/me')

  return (
    <div className="space-y-4">
      <Notices message={message} error={error} />
      {items === null && <p>Loading bookings...</p>}
      {items?.length === 0 && <p>You have no bookings yet.</p>}
      {items?.map((booking) => (
        <article key={booking.id} className="rounded-xl bg-white p-4 shadow">
          <h2 className="text-lg font-bold">{booking.event_name}</h2>
          <p className="text-slate-600">{booking.venue}</p>
          <p className="text-sm text-slate-600">{new Date(booking.starts_at).toLocaleString()}</p>
          <p>
            Tickets: {booking.tickets} | Total: {booking.total_price.toFixed(2)}
          </p>
          <p className="capitalize">{booking.status}</p>
          {booking.can_cancel && (
            <button
              onClick={() =>
                send(`/api/bookings/${booking.id}/cancel`, { method: 'POST' }, 'Booking cancelled')
              }
              className="mt-2 rounded-md bg-red-600 px-3 py-1 text-white"
            >
              Cancel booking
            </button>
          )}
        </article>
      ))}
    </div>
  )
}
