import Icon from '../components/Icon'
import Notices from '../components/Notices'
import { formatDate, formatPrice } from '../format'
import { dangerButton } from '../ui'
import { useList } from '../useList'

const STATUS_STYLE = {
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-slate-200 text-slate-600',
}
const STUB_STYLE = {
  confirmed: 'bg-linear-to-b from-emerald-500 to-teal-600',
  cancelled: 'bg-slate-400',
}

export default function BookingsPage() {
  const { items, message, error, send } = useList('/api/bookings/me')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">My bookings</h1>
        <p className="mt-1 text-slate-500">Your tickets, newest first.</p>
      </div>
      <Notices message={message} error={error} />
      {items === null && <p className="text-slate-500">Loading bookings...</p>}
      {items?.length === 0 && (
        <p className="rounded-3xl border-2 border-dashed border-slate-300 p-12 text-center text-slate-500">
          You have no bookings yet.
        </p>
      )}
      <div className="space-y-4">
        {items?.map((booking) => (
          <article
            key={booking.id}
            className="flex overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200"
          >
            <div
              className={`flex w-28 shrink-0 flex-col items-center justify-center gap-1 text-white ${STUB_STYLE[booking.status] ?? STUB_STYLE.cancelled}`}
            >
              <Icon name="ticket" className="h-6 w-6 text-white/80" />
              <p className="text-3xl font-extrabold leading-none">{booking.tickets}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/80">tickets</p>
            </div>
            <div className="flex flex-1 flex-wrap items-start justify-between gap-4 border-l-2 border-dashed border-slate-200 p-5">
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900">{booking.event_name}</h2>
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <Icon name="pin" className="h-4 w-4 text-slate-400" />
                  {booking.venue}
                </p>
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <Icon name="calendar" className="h-4 w-4 text-slate-400" />
                  {formatDate(booking.starts_at)}
                </p>
                <p className="pt-1 text-sm font-semibold text-slate-800">
                  Total {formatPrice(booking.total_price)}
                </p>
              </div>
              <div className="flex flex-col items-end gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLE[booking.status] ?? STATUS_STYLE.cancelled}`}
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
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
