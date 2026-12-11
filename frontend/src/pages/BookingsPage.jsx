import { useState } from 'react'
import Icon from '../components/Icon'
import ListStates from '../components/ListStates'
import Notices from '../components/Notices'
import { BookingSkeleton } from '../components/Skeletons'
import { formatDate, formatPrice } from '../format'
import { dangerButton, primaryButton } from '../ui'
import { useList } from '../useList'

const STATUS_STYLE = {
  confirmed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  cancelled: 'bg-surface-2 text-muted',
}
const STUB_STYLE = {
  confirmed: 'bg-linear-to-b from-amber-400 to-amber-500 text-amber-950',
  cancelled: 'bg-surface-2 text-muted',
}

function BookingsView({ onRetry }) {
  const { items, message, error, send } = useList('/api/bookings/me')
  const loadError = items?.length ? '' : error

  return (
    <>
      <Notices message={message} error={loadError ? '' : error} />
      <ListStates
        items={items}
        loadError={loadError}
        onRetry={onRetry}
        loadingText="Loading bookings..."
        errorTitle="Couldn't load your bookings"
        skeleton={
          <div className="space-y-4">
            {[0, 1, 2].map((slot) => (
              <BookingSkeleton key={slot} />
            ))}
          </div>
        }
      >
        <div className="rounded-card border-2 border-dashed border-line p-12 text-center">
          <p className="font-display text-xl font-bold text-fg">You have no bookings yet.</p>
          <p className="mt-1 text-sm text-muted">Find something worth going to and it will show up here.</p>
          <a href="/" className={`mt-4 inline-block ${primaryButton}`}>
            Browse events
          </a>
        </div>
      </ListStates>
      {items?.length > 0 && (
        <div className="space-y-4">
          {items.map((booking) => (
            <article
              key={booking.id}
              className="flex overflow-hidden rounded-card border border-line bg-surface shadow-card"
            >
              <div
                className={`flex w-28 shrink-0 flex-col items-center justify-center gap-1 ${STUB_STYLE[booking.status] ?? STUB_STYLE.cancelled}`}
              >
                <Icon name="ticket" className="h-6 w-6" />
                <p className="font-display text-3xl font-bold leading-none">{booking.tickets}</p>
                <p className="text-[11px] font-semibold uppercase tracking-wider">tickets</p>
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
      )}
    </>
  )
}

export default function BookingsPage() {
  const [attempt, setAttempt] = useState(0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight text-fg sm:text-5xl">My bookings</h1>
        <p className="mt-2 text-muted">Your tickets, newest first.</p>
      </div>
      <BookingsView key={attempt} onRetry={() => setAttempt((count) => count + 1)} />
    </div>
  )
}
