import { useEffect, useId, useState } from 'react'
import { availabilityBadge, formatDate, formatPrice, formatRelative, formatTime, seatLevel } from '../format'
import { primaryButton } from '../ui'
import Icon from './Icon'
import Poster from './Poster'

export const MAX_PER_BOOKING = 10

const SEAT_STYLE = {
  plenty: { dot: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-300' },
  limited: { dot: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-300' },
  low: { dot: 'bg-red-500', text: 'text-red-700 dark:text-red-300' },
  soldout: { dot: 'bg-red-500', text: 'text-red-700 dark:text-red-300' },
}

const stepButton =
  'grid h-10 w-10 place-items-center text-lg font-bold text-fg transition hover:bg-surface active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-30 motion-reduce:transition-none'

export default function EventCard({ event, onBook, children }) {
  const inputId = useId()
  const hintId = useId()
  const [tickets, setTickets] = useState('1')
  const started = new Date(event.starts_at) <= new Date()
  const soldOut = event.seats_available <= 0
  const unavailable = started || soldOut
  const label = started ? 'Started' : soldOut ? 'Sold out' : 'Book'
  const badge = started ? null : availabilityBadge(event.seats_available)
  const seat = SEAT_STYLE[seatLevel(event.seats_available)]
  const cap = Math.min(event.seats_available, MAX_PER_BOOKING)
  const count = Number(tickets)
  const total = count >= 1 ? formatPrice(count * Number(event.price)) : null
  let hint = null
  if (!unavailable && event.seats_available <= MAX_PER_BOOKING) hint = `Only ${event.seats_available} left`
  else if (!unavailable && count >= cap) hint = `Max ${MAX_PER_BOOKING} per booking`

  useEffect(() => {
    if (cap >= 1 && Number(tickets) > cap) setTickets(String(cap))
  }, [cap, tickets])

  function step(by) {
    const current = Number(tickets) || 1
    setTickets(String(Math.min(cap, Math.max(1, current + by))))
  }

  function submit(submitted) {
    submitted.preventDefault()
    onBook(event, count)
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lift focus-within:ring-2 focus-within:ring-accent/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Poster event={event} badge={badge} dimmed={unavailable} />

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1 text-sm">
          <p className="flex flex-wrap items-center gap-x-2">
            <Icon name="calendar" className="h-4 w-4 text-muted" />
            <time dateTime={event.starts_at} title={formatDate(event.starts_at)} className="font-semibold text-accent-text">
              {formatRelative(event.starts_at)}
            </time>
            <span className="text-muted">· {formatTime(event.starts_at)}</span>
          </p>
          <p className="flex items-center gap-2 text-muted">
            <Icon name="pin" className="h-4 w-4" />
            {event.venue}
          </p>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2">
          <p className="font-display text-3xl font-bold leading-none text-fg">
            {formatPrice(event.price)}
            <span className="ml-1 font-sans text-sm font-medium text-muted">per ticket</span>
          </p>
          <p aria-live="polite" className={`flex items-center gap-1.5 text-sm font-semibold ${seat.text}`}>
            <span className={`h-2 w-2 rounded-full ${seat.dot}`} aria-hidden="true" />
            {event.seats_available} seats left
          </p>
        </div>
      </div>

      <div className="relative" aria-hidden="true">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full border border-line bg-bg" />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full border border-line bg-bg" />
        <div className="mx-5 border-t-2 border-dashed border-line" />
      </div>

      <form onSubmit={submit} className="space-y-2 p-4 pt-5">
        <div className="flex items-end gap-3">
          <div>
            <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-muted">
              Tickets
            </label>
            <div className="mt-1 flex items-center overflow-hidden rounded-control border border-line bg-surface-2 focus-within:ring-2 focus-within:ring-accent/50">
              <button
                type="button"
                aria-label="Fewer tickets"
                onClick={() => step(-1)}
                disabled={unavailable || count <= 1}
                className={stepButton}
              >
                −
              </button>
              <input
                id={inputId}
                type="number"
                min="1"
                max={cap}
                required
                disabled={unavailable}
                aria-describedby={hint ? hintId : undefined}
                value={tickets}
                onChange={(changed) => setTickets(changed.target.value)}
                className="h-10 w-12 bg-transparent text-center text-sm font-bold text-fg outline-none [appearance:textfield] disabled:opacity-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                type="button"
                aria-label="More tickets"
                onClick={() => step(1)}
                disabled={unavailable || count >= cap}
                className={stepButton}
              >
                +
              </button>
            </div>
          </div>
          <button disabled={unavailable} className={`h-11 flex-1 ${primaryButton}`}>
            {label}
          </button>
        </div>
        <div className="flex min-h-4 items-center justify-between gap-2 text-xs">
          <span className="font-medium text-muted">{total && !unavailable ? `Total ${total}` : ''}</span>
          {hint && (
            <span id={hintId} className="font-semibold text-amber-700 dark:text-amber-300">
              {hint}
            </span>
          )}
        </div>
      </form>

      {children && <div className="px-4 pb-4">{children}</div>}
    </article>
  )
}
