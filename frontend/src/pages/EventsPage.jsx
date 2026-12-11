import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth'
import AdminActions from '../components/AdminActions'
import BookingDialog from '../components/BookingDialog'
import EventCard from '../components/EventCard'
import EventForm from '../components/EventForm'
import ListStates from '../components/ListStates'
import Notices from '../components/Notices'
import SearchForm from '../components/SearchForm'
import { EventCardSkeleton } from '../components/Skeletons'
import { sortEvents } from '../filters'
import { primaryButton, secondaryButton } from '../ui'
import { useFacets } from '../useFacets'
import { useList } from '../useList'

const GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

function EventsView({ query, sort, editing, setEditing, onClearFilters, onRetry }) {
  const { user } = useAuth()
  const { items, message, error, send } = useList(
    query ? `/api/events/search?${query}` : '/api/events',
  )
  const [pending, setPending] = useState(null)
  const [busy, setBusy] = useState(false)
  const isAdmin = user.role === 'admin'
  const loadError = items?.length ? '' : error
  const shown = items ? sortEvents(items, sort) : []

  function book(event, tickets) {
    setPending({ event, tickets })
  }

  async function confirmBooking() {
    if (busy || !pending) return
    const { event, tickets } = pending
    const noun = tickets === 1 ? 'ticket' : 'tickets'
    setBusy(true)
    await send(
      `/api/events/${event.id}/book`,
      { method: 'POST', body: { tickets } },
      `Booked ${tickets} ${noun} for ${event.name}`,
    )
    setBusy(false)
    setPending(null)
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
    <>
      {editing && (
        <EventForm
          key={editing.event?.id ?? 'new'}
          event={editing.event}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      {pending && (
        <BookingDialog
          event={pending.event}
          tickets={pending.tickets}
          busy={busy}
          onConfirm={confirmBooking}
          onCancel={() => setPending(null)}
        />
      )}
      <Notices
        message={message}
        error={loadError ? '' : error}
        action={message.startsWith('Booked') ? <Link to="/bookings">View my bookings</Link> : null}
      />
      <ListStates
        items={items}
        loadError={loadError}
        onRetry={onRetry}
        loadingText="Loading events..."
        errorTitle="Couldn't load events"
        skeleton={
          <div className={GRID}>
            {[0, 1, 2, 3].map((slot) => (
              <EventCardSkeleton key={slot} />
            ))}
          </div>
        }
      >
        <div className="rounded-card border-2 border-dashed border-line p-12 text-center">
          <p className="font-display text-xl font-bold text-fg">No events found.</p>
          <p className="mt-1 text-sm text-muted">
            {query ? 'No events match your filters.' : 'New events will show up here.'}
          </p>
          {query && (
            <button type="button" onClick={onClearFilters} className={`mt-4 ${secondaryButton}`}>
              Clear filters
            </button>
          )}
        </div>
      </ListStates>
      {shown.length > 0 && (
        <>
          <p aria-live="polite" className="text-sm font-medium text-muted">
            {shown.length} {shown.length === 1 ? 'event' : 'events'}
          </p>
          <div className={GRID}>
            {shown.map((event) => (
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
        </>
      )}
    </>
  )
}

export default function EventsPage() {
  const { user } = useAuth()
  const facets = useFacets()
  const [criteria, setCriteria] = useState({ query: '', sort: 'date' })
  const [searchKey, setSearchKey] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [editing, setEditing] = useState(null)
  const isAdmin = user.role === 'admin'

  function clearFilters() {
    setCriteria({ query: '', sort: 'date' })
    setSearchKey((key) => key + 1)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-accent-text">Live events</p>
          <h1 className="font-display mt-1 text-4xl font-bold tracking-tight text-fg sm:text-5xl">Upcoming events</h1>
          <p className="mt-2 text-muted">Pick a night, choose your tickets, done.</p>
        </div>
        {isAdmin && (
          <button onClick={() => setEditing({ event: null })} className={primaryButton}>
            Add event
          </button>
        )}
      </div>
      <SearchForm key={`search-${searchKey}`} facets={facets} onChange={setCriteria} />
      <EventsView
        key={`events-${attempt}`}
        query={criteria.query}
        sort={criteria.sort}
        editing={editing}
        setEditing={setEditing}
        onClearFilters={clearFilters}
        onRetry={() => setAttempt((count) => count + 1)}
      />
    </div>
  )
}
