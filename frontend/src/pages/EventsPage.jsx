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
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-accent">Live events</p>
          <h1 className="font-display mt-1 text-4xl font-bold tracking-tight text-fg sm:text-5xl">
            Upcoming events
          </h1>
          <p className="mt-2 text-muted">Pick a night, choose your tickets, done.</p>
        </div>
        {isAdmin && (
          <button onClick={() => setEditing({ event: null })} className={primaryButton}>
            Add event
          </button>
        )}
      </div>
      <SearchForm onSearch={setQuery} />
      {editing && (
        <EventForm
          key={editing.event?.id ?? 'new'}
          event={editing.event}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      <Notices message={message} error={error} />
      {items === null && <p className="text-muted">Loading events...</p>}
      {items && items.length > 0 && (
        <p className="text-sm font-medium text-muted">
          {items.length} {items.length === 1 ? 'event' : 'events'}
        </p>
      )}
      {items?.length === 0 && (
        <p className="rounded-3xl border-2 border-dashed border-line p-12 text-center text-muted">
          No events found.
        </p>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
