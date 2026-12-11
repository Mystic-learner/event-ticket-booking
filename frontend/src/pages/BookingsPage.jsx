import Notices from '../components/Notices'
import { formatDate, formatPrice } from '../format'
import { dangerButton } from '../ui'
import { useList } from '../useList'

const STATUS_STYLE = {
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-slate-200 text-slate-600',
}

export default function BookingsPage() {
  const { items, message, error, send } = useList('/api/bookings/me')

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">My bookings</h1>
      <Notices message={message} error={error} />
      {items === null && <p className="text-slate-500">Loading bookings...</p>}
      {items?.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
          You have no bookings yet.
        </p>
      )}
      <div className="space-y-4">
        {items?.map((booking) => (
          <article
            key={booking.id}
            className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">{booking.event_name}</h2>
              <p className="font-medium text-slate-700">{booking.venue}</p>
              <p className="text-sm text-slate-600">{formatDate(booking.starts_at)}</p>
              <p className="text-sm text-slate-600">
                Tickets: {booking.tickets} | Total: {formatPrice(booking.total_price)}
              </p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[booking.status] ?? STATUS_STYLE.cancelled}`}
              >
                {booking.status}
              </span>
              {booking.can_cancel && (
                <button
                  onClick={() =>
                    send(`/api/bookings/${booking.id}/cancel`, { method: 'POST' }, 'Booking cancelled')
                  }
                  className={dangerButton}
                >
                  Cancel booking
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
