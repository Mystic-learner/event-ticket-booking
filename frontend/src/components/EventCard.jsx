import { useState } from 'react'
import { availabilityBadge, formatDate, formatPrice } from '../format'
import { iconFor, themeFor } from '../theme'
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
  const count = Number(tickets)
  const total = count >= 1 ? formatPrice(count * event.price) : null
  const dot = soldOut ? 'bg-red-500' : badge ? 'bg-amber-500' : 'bg-emerald-500'

  function submit(submitted) {
    submitted.preventDefault()
    onBook(event, count)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 transition duration-200 hover:-translate-y-1 hover:shadow-xl">
      <div
        className={`relative h-40 overflow-hidden bg-linear-to-br ${theme.banner} ${unavailable ? 'opacity-60 grayscale' : ''}`}
      >
        <Icon
          name={iconFor(event.category)}
          className="absolute -bottom-8 -right-6 h-44 w-44 text-white/20 transition duration-300 group-hover:scale-110"
        />
        <div className="absolute left-4 top-4 rounded-2xl bg-white px-3 py-2 text-center shadow-lg">
          <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
            {date.toLocaleString('en-US', { month: 'short' })}
          </p>
          <p className="text-2xl font-extrabold leading-none text-slate-900">{date.getDate()}</p>
        </div>
        <span className="absolute right-4 top-4 rounded-full bg-black/30 px-3 py-1 text-xs font-semibold capitalize text-white backdrop-blur">
          {event.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h2 className="text-xl font-extrabold leading-tight tracking-tight text-slate-900">{event.name}</h2>
          <div className="mt-2 space-y-1 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <Icon name="pin" className="h-4 w-4 text-slate-400" />
              {event.venue}
            </p>
            <p className="flex items-center gap-2">
              <Icon name="calendar" className="h-4 w-4 text-slate-400" />
              {formatDate(event.starts_at)}
            </p>
          </div>
        </div>
        <div className="flex items-end justify-between">
          <p className="text-3xl font-extrabold tracking-tight text-slate-900">
            {formatPrice(event.price)}
            <span className="text-sm font-medium text-slate-500"> / ticket</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${dot}`} aria-hidden="true" />
          <p className="text-sm font-medium text-slate-600">{event.seats_available} seats left</p>
          {badge && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              {badge}
            </span>
          )}
        </div>
        <form onSubmit={submit} className="mt-auto space-y-2 pt-1">
          <div className="flex items-end gap-3">
            <label className="text-sm font-medium text-slate-700">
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
          {total && !unavailable && <p className="text-xs text-slate-500">Total {total}</p>}
        </form>
        {children}
      </div>
    </article>
  )
}
