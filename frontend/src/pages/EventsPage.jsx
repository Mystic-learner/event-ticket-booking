import { useState } from 'react'
import { useAuth } from '../auth'
import AdminActions from '../components/AdminActions'
import EventCard from '../components/EventCard'
import EventForm from '../components/EventForm'
import Icon from '../components/Icon'
import Notices from '../components/Notices'
import SearchForm from '../components/SearchForm'
import { useList } from '../useList'

export default function EventsPage() {
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const { items, message, error, send } = useList(
    query ? `/api/events/search?${query}` : '/api/events',
  )
  const isAdmin = user.role === 'admin'

  function book(event, tickets) {
    const noun = tickets === 1 ? 'ticket' : 'tickets'
    send(
      `/api/events/${event.id}/book`,
      { method: 'POST', body: { tickets } },
      `Booked ${tickets} ${noun} for ${event.name}`,
    )
  }

  async function save(body) {
    const { event } = editing
    const url = event ? `/api/events/${event.id}` : '/api/events'
    const method = event ? 'PUT' : 'POST'
    if (await send(url, { method, body }, 'Event saved')) setEditing(null)
  }

  function remove(event) {
    if (!window.confirm(`Delete ${event.name}?`)) return
    send(`/api/events/${event.id}`, { method: 'DELETE' }, 'Event deleted')
  }

  function addSeats(event, seats) {
    return send(`/api/events/${event.id}/add-seats`, { method: 'POST', body: { seats } }, 'Seats added')
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-700 via-violet-700 to-fuchsia-600 px-8 pb-20 pt-10 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 right-40 h-56 w-56 rounded-full bg-fuchsia-400/20" />
        <Icon name="ticket" className="pointer-events-none absolute right-10 top-8 hidden h-32 w-32 rotate-12 text-white/15 md:block" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-200">Live events</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">Upcoming events</h1>
            <p className="mt-3 max-w-xl text-lg text-indigo-100">
              Find something worth leaving the house for. Search, choose your tickets and book in seconds.
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={() => setEditing({ event: null })}
              className="rounded-xl bg-white px-5 py-2.5 font-semibold text-indigo-700 shadow hover:bg-indigo-50"
            >
              Add event
            </button>
          )}
        </div>
      </section>
      <div className="relative -mt-16 px-4">
        <SearchForm onSearch={setQuery} />
      </div>
      {editing && (
        <EventForm
          key={editing.event?.id ?? 'new'}
          event={editing.event}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      <Notices message={message} error={error} />
      {items === null && <p className="text-slate-500">Loading events...</p>}
      {items && items.length > 0 && (
        <p className="text-sm font-medium text-slate-500">
          {items.length} {items.length === 1 ? 'event' : 'events'}
        </p>
      )}
      {items?.length === 0 && (
        <p className="rounded-3xl border-2 border-dashed border-slate-300 p-12 text-center text-slate-500">
          No events found.
        </p>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items?.map((event) => (
          <EventCard key={event.id} event={event} onBook={book}>
            {isAdmin && (
              <AdminActions
                onEdit={() => setEditing({ event })}
                onDelete={() => remove(event)}
                onAddSeats={(seats) => addSeats(event, seats)}
              />
            )}
          </EventCard>
        ))}
      </div>
    </div>
  )
}
