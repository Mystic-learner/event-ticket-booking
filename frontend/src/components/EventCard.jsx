import { useState } from 'react'
import { availabilityBadge, formatDate, formatPrice } from '../format'
import { inputClass, primaryButton } from '../ui'

export default function EventCard({ event, onBook, children }) {
  const [tickets, setTickets] = useState('1')
  const started = new Date(event.starts_at) <= new Date()
  const soldOut = event.seats_available === 0
  const label = started ? 'Started' : soldOut ? 'Sold out' : 'Book'
  const badge = started ? null : availabilityBadge(event.seats_available)

  function submit(submitted) {
    submitted.preventDefault()
    onBook(event, Number(tickets))
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-md">
      <div className="bg-indigo-700 px-5 py-4 text-white">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
          {event.category}
        </p>
        <h2 className="mt-1 text-xl font-bold leading-tight">{event.name}</h2>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="space-y-1 text-sm text-slate-600">
          <p className="font-medium text-slate-800">{event.venue}</p>
          <p>{formatDate(event.starts_at)}</p>
        </div>
        <p className="text-2xl font-bold text-slate-900">
          {formatPrice(event.price)}
          <span className="text-sm font-normal text-slate-500"> per ticket</span>
        </p>
        <div className="flex items-center gap-2">
          <p className="text-sm text-slate-600">{event.seats_available} seats left</p>
          {badge && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
              {badge}
            </span>
          )}
        </div>
        <form onSubmit={submit} className="mt-auto flex items-end gap-3 pt-2">
          <label className="text-sm font-medium text-slate-700">
            Tickets
            <input
              type="number"
              min="1"
              max={event.seats_available}
              required
              disabled={started || soldOut}
              value={tickets}
              onChange={(changed) => setTickets(changed.target.value)}
              className={`${inputClass} w-24`}
            />
          </label>
          <button disabled={started || soldOut} className={`flex-1 ${primaryButton}`}>
            {label}
          </button>
        </form>
        {children}
      </div>
    </article>
  )
}
