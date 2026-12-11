import { useState } from 'react'
import { availabilityBadge, formatDate, formatPrice } from '../format'
import { iconFor, seedFor, themeFor } from '../theme'
import { inputClass, primaryButton } from '../ui'
import Icon from './Icon'

export default function EventCard({ event, onBook, children }) {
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

  function submit(submitted) {
    submitted.preventDefault()
    onBook(event, count)
  }

  return (
    <article className="group flex flex-col">
      <div
        className={`relative aspect-[3/4] overflow-hidden rounded-3xl bg-linear-to-br ${theme.banner} shadow-lg transition duration-300 group-hover:-translate-y-1 group-hover:shadow-2xl ${unavailable ? 'opacity-70 grayscale' : ''}`}
      >
        <div
          className="absolute h-56 w-56 rounded-full bg-white/15"
          style={{ left: `${seed % 50}%`, top: `${-10 + (seed % 30)}%` }}
        />
        <div
          className="absolute h-40 w-40 rounded-full bg-black/15"
          style={{ right: `${(seed * 3) % 40}%`, bottom: `${20 + (seed % 25)}%` }}
        />
        <Icon
          name={iconFor(event.category)}
          className="absolute right-4 top-1/3 h-40 w-40 text-white/25 transition duration-300 group-hover:rotate-6 group-hover:scale-110"
        />
        <div className="absolute left-4 top-4 rounded-2xl bg-white px-3 py-2 text-center shadow-lg">
          <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
            {date.toLocaleString('en-US', { month: 'short' })}
          </p>
          <p className="text-2xl font-extrabold leading-none text-slate-900">{date.getDate()}</p>
        </div>
        <span className="absolute right-4 top-4 rounded-full bg-black/35 px-3 py-1 text-xs font-semibold capitalize text-white backdrop-blur">
          {event.category}
        </span>
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/40 to-transparent p-5 pt-16">
          <h2 className="font-display line-clamp-3 text-3xl font-bold leading-tight text-white">{event.name}</h2>
        </div>
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-3">
        <p className="text-sm font-semibold text-accent">{formatDate(event.starts_at)}</p>
        <p className="flex items-center gap-2 text-sm text-muted">
          <Icon name="pin" className="h-4 w-4" />
          {event.venue}
        </p>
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
        {badge && (
          <span className="w-fit rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-300">
            {badge}
          </span>
        )}
        <form onSubmit={submit} className="mt-auto space-y-2 pt-1">
          <div className="flex items-end gap-3">
            <label className="text-sm font-medium text-muted">
              Tickets
              <input
                type="number"
                min="1"
                max={event.seats_available}
                required
                disabled={unavailable}
                value={tickets}
                onChange={(changed) => setTickets(changed.target.value)}
                className={`${inputClass} w-24`}
              />
            </label>
            <button disabled={unavailable} className={`flex-1 py-2.5 ${primaryButton}`}>
              {label}
            </button>
          </div>
          {total && !unavailable && <p className="text-xs text-muted">Total {total}</p>}
        </form>
        {children}
      </div>
    </article>
  )
}
