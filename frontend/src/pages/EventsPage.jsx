import { useState } from 'react'
import { useAuth } from '../auth'
import AdminActions from '../components/AdminActions'
import EventCard from '../components/EventCard'
import EventForm from '../components/EventForm'
import Notices from '../components/Notices'
import SearchForm from '../components/SearchForm'
import { primaryButton } from '../ui'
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Upcoming events</h1>
        {isAdmin && (
          <button onClick={() => setEditing({ event: null })} className={primaryButton}>
            Add event
          </button>
        )}
      </div>
      {editing && (
        <EventForm
          key={editing.event?.id ?? 'new'}
          event={editing.event}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      <SearchForm onSearch={setQuery} />
      <Notices message={message} error={error} />
      {items === null && <p className="text-slate-500">Loading events...</p>}
      {items?.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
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
