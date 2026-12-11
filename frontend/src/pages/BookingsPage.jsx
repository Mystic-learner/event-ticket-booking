import Icon from '../components/Icon'
import Notices from '../components/Notices'
import { formatDate, formatPrice } from '../format'
import { dangerButton } from '../ui'
import { useList } from '../useList'

const STATUS_STYLE = {
  confirmed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  cancelled: 'bg-slate-500/20 text-muted',
}
const STUB_STYLE = {
  confirmed: 'bg-linear-to-b from-teal-600 to-teal-800 text-white dark:from-amber-500 dark:to-orange-600',
  cancelled: 'bg-surface-2 text-muted',
}

export default function BookingsPage() {
  const { items, message, error, send } = useList('/api/bookings/me')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight text-fg sm:text-5xl">My bookings</h1>
        <p className="mt-2 text-muted">Your tickets, newest first.</p>
      </div>
      <Notices message={message} error={error} />
      {items === null && <p className="text-muted">Loading bookings...</p>}
      {items?.length === 0 && (
        <p className="rounded-3xl border-2 border-dashed border-line p-12 text-center text-muted">
          You have no bookings yet.
        </p>
      )}
      <div className="space-y-4">
        {items?.map((booking) => (
          <article
            key={booking.id}
            className="flex overflow-hidden rounded-2xl border border-line bg-surface shadow-sm"
          >
            <div
              className={`flex w-28 shrink-0 flex-col items-center justify-center gap-1 ${STUB_STYLE[booking.status] ?? STUB_STYLE.cancelled}`}
            >
              <Icon name="ticket" className="h-6 w-6 opacity-80" />
              <p className="font-display text-3xl font-bold leading-none">{booking.tickets}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider opacity-80">tickets</p>
            </div>
            <div className="flex flex-1 flex-wrap items-start justify-between gap-4 border-l-2 border-dashed border-line p-5">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-bold tracking-tight text-fg">{booking.event_name}</h2>
                <p className="flex items-center gap-2 text-sm text-muted">
                  <Icon name="pin" className="h-4 w-4" />
                  {booking.venue}
                </p>
                <p className="flex items-center gap-2 text-sm text-muted">
                  <Icon name="calendar" className="h-4 w-4" />
                  {formatDate(booking.starts_at)}
                </p>
                <p className="pt-1 text-sm font-semibold text-fg">Total {formatPrice(booking.total_price)}</p>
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
