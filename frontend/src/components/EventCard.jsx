import { useId, useState } from 'react'
import { availabilityBadge, formatDate, formatPrice } from '../format'
import { iconFor, seedFor, themeFor } from '../theme'
import { primaryButton } from '../ui'
import Icon from './Icon'

const stepButton =
  'grid h-10 w-10 place-items-center text-lg font-bold text-fg transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-30'
const glass =
  'bg-white/90 text-slate-900 shadow-sm backdrop-blur-md dark:bg-black/35 dark:text-white dark:shadow-none dark:ring-1 dark:ring-white/20'

export default function EventCard({ event, onBook, children }) {
  const inputId = useId()
  const [tickets, setTickets] = useState('1')
  const date = new Date(event.starts_at)
  const started = date <= new Date()
  const soldOut = event.seats_available === 0
  const unavailable = started || soldOut
  const label = started ? 'Started' : soldOut ? 'Sold out' : 'Book'
  const badge = started ? null : availabilityBadge(event.seats_available)
  const theme = themeFor(event.category)
  const seed = seedFor(event.name)
  const count = Number(tickets)
  const total = count >= 1 ? formatPrice(count * event.price) : null
  const dot = soldOut ? 'bg-red-500' : badge ? 'bg-amber-500' : 'bg-emerald-500'

  function step(by) {
    const current = Number(tickets) || 1
    setTickets(String(Math.min(event.seats_available, Math.max(1, current + by))))
  }

  function submit(submitted) {
    submitted.preventDefault()
    onBook(event, count)
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:hover:shadow-2xl dark:hover:shadow-amber-500/15">
      <div
        className={`relative aspect-[16/10] overflow-hidden bg-linear-to-br ${theme.banner} ${unavailable ? 'opacity-70 grayscale' : ''}`}
      >
        <div
          className="absolute h-40 w-40 rounded-full bg-white/45 dark:bg-white/10"
          style={{ left: `${seed % 55}%`, top: `${-30 + (seed % 25)}%` }}
        />
        <div
          className="absolute h-28 w-28 rounded-full bg-[#172a54]/5 dark:bg-black/25"
          style={{ right: `${(seed * 3) % 45}%`, bottom: `${-10 + (seed % 20)}%` }}
        />
        <Icon
          name={iconFor(event.category)}
          className="absolute -right-3 top-3 h-32 w-32 text-[#172a54]/15 transition duration-300 group-hover:rotate-6 group-hover:scale-110 dark:text-white/20"
        />
        <div className={`absolute left-3 top-3 rounded-xl px-2.5 py-1.5 text-center ${glass}`}>
          <p className="text-[10px] font-bold uppercase tracking-widest text-accent">
            {date.toLocaleString('en-US', { month: 'short' })}
          </p>
          <p className="font-display text-xl font-bold leading-none">{date.getDate()}</p>
        </div>
        <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${glass}`}>
            {event.category}
          </span>
          {badge && (
            <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-amber-950 shadow">
              {badge}
            </span>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-white/40 to-transparent px-4 pb-3 pt-12 dark:from-black/80 dark:via-black/30">
          <h2 className="font-display line-clamp-2 text-2xl font-bold leading-tight text-[#172a54] dark:text-white dark:drop-shadow-md">
            {event.name}
          </h2>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="space-y-1 text-sm">
          <p className="flex items-center gap-2 font-semibold text-accent">
            <Icon name="calendar" className="h-4 w-4" />
            {formatDate(event.starts_at)}
          </p>
          <p className="flex items-center gap-2 text-muted">
            <Icon name="pin" className="h-4 w-4" />
            {event.venue}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-2xl font-bold text-fg">
            {formatPrice(event.price)}
            <span className="font-sans text-sm font-medium text-muted"> / ticket</span>
          </p>
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${dot}`} aria-hidden="true" />
            <p className="text-sm font-medium text-muted">{event.seats_available} seats left</p>
          </div>
        </div>
      </div>

      <div className="relative" aria-hidden="true">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full border border-line bg-bg" />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full border border-line bg-bg" />
        <div className="mx-5 border-t-2 border-dashed border-line" />
      </div>

      <form onSubmit={submit} className="mt-auto space-y-2 p-4">
        <div className="flex items-end gap-3">
          <div>
            <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-muted">
              Tickets
            </label>
            <div className="mt-1 flex items-center overflow-hidden rounded-xl border border-line bg-surface-2">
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
                max={event.seats_available}
                required
                disabled={unavailable}
                value={tickets}
                onChange={(changed) => setTickets(changed.target.value)}
                className="h-10 w-12 bg-transparent text-center text-sm font-bold text-fg outline-none [appearance:textfield] disabled:opacity-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                type="button"
                aria-label="More tickets"
                onClick={() => step(1)}
                disabled={unavailable || count >= event.seats_available}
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
        {total && !unavailable && <p className="text-xs font-medium text-muted">Total {total}</p>}
      </form>

      {children && <div className="px-4 pb-4">{children}</div>}
    </article>
  )
}
