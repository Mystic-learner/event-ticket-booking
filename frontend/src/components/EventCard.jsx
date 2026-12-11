import { useState } from 'react'

export default function EventCard({ event, onBook, children }) {
  const [tickets, setTickets] = useState('1')
  const started = new Date(event.starts_at) <= new Date()
  const soldOut = event.seats_available === 0
  const label = started ? 'Started' : soldOut ? 'Sold out' : 'Book'

  function submit(submitted) {
    submitted.preventDefault()
    onBook(event, Number(tickets))
  }

  return (
    <article className="flex flex-col gap-2 rounded-xl bg-white p-4 shadow">
      <h2 className="text-lg font-bold text-slate-900">{event.name}</h2>
      <p className="text-slate-600">{event.venue}</p>
      <p className="text-sm capitalize text-indigo-700">{event.category}</p>
      <p className="text-sm text-slate-600">{new Date(event.starts_at).toLocaleString()}</p>
      <p className="font-semibold">{event.price.toFixed(2)} per ticket</p>
      <p className="text-sm text-slate-600">{event.seats_available} seats left</p>
      <form onSubmit={submit} className="mt-auto flex items-end gap-2">
        <label className="text-sm">
          Tickets
          <input
            type="number"
            min="1"
            max={event.seats_available}
            required
            disabled={started || soldOut}
            value={tickets}
            onChange={(changed) => setTickets(changed.target.value)}
            className="mt-1 block w-20 rounded-md border border-slate-300 p-2"
          />
        </label>
        <button
          disabled={started || soldOut}
          className="rounded-md bg-indigo-600 px-4 py-2 font-semibold text-white disabled:bg-slate-400"
        >
          {label}
        </button>
      </form>
      {children}
    </article>
  )
}
