import { useState } from 'react'
import EventCard from '../components/EventCard'
import Notices from '../components/Notices'
import SearchForm from '../components/SearchForm'
import { useList } from '../useList'

export default function EventsPage() {
  const [query, setQuery] = useState('')
  const { items, message, error, send } = useList(
    query ? `/api/events/search?${query}` : '/api/events',
  )

  function book(event, tickets) {
    const noun = tickets === 1 ? 'ticket' : 'tickets'
    send(
      `/api/events/${event.id}/book`,
      { method: 'POST', body: { tickets } },
      `Booked ${tickets} ${noun} for ${event.name}`,
    )
  }

  return (
    <div className="space-y-4">
      <SearchForm onSearch={setQuery} />
      <Notices message={message} error={error} />
      {items === null && <p>Loading events...</p>}
      {items?.length === 0 && <p>No events found.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items?.map((event) => (
          <EventCard key={event.id} event={event} onBook={book} />
        ))}
      </div>
    </div>
  )
}
