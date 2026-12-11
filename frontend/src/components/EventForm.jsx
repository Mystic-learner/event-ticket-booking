import { useState } from 'react'

const FIELDS = [
  ['code', 'Code', 'text'],
  ['name', 'Name', 'text'],
  ['venue', 'Venue', 'text'],
  ['category', 'Category', 'text'],
  ['starts_at', 'Starts at', 'datetime-local'],
  ['price', 'Price', 'number'],
  ['seats_available', 'Seats', 'number'],
]

function toLocalInput(iso) {
  const date = new Date(iso)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function EventForm({ event, onSave, onClose }) {
  const [values, setValues] = useState(() =>
    event ? { ...event, starts_at: toLocalInput(event.starts_at) } : {},
  )
  const fields = event ? FIELDS.filter(([name]) => name !== 'seats_available') : FIELDS

  function submit(submitted) {
    submitted.preventDefault()
    const { code, name, venue, category } = values
    const body = {
      code,
      name,
      venue,
      category,
      starts_at: new Date(values.starts_at).toISOString(),
      price: Number(values.price),
    }
    if (!event) body.seats_available = Number(values.seats_available)
    onSave(body)
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-xl bg-white p-4 shadow sm:grid-cols-2">
      <h2 className="text-lg font-bold sm:col-span-2">{event ? 'Edit event' : 'New event'}</h2>
      {fields.map(([name, label, type]) => (
        <label key={name} className="text-sm font-medium text-slate-700">
          {label}
          <input
            type={type}
            required
            min={type === 'number' ? 0 : undefined}
            step={name === 'price' ? '0.01' : undefined}
            value={values[name] ?? ''}
            onChange={(changed) => setValues({ ...values, [name]: changed.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 p-2"
          />
        </label>
      ))}
      <div className="flex gap-2 sm:col-span-2">
        <button className="rounded-md bg-indigo-600 px-4 py-2 font-semibold text-white">Save event</button>
        <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-4 py-2">
          Close
        </button>
      </div>
    </form>
  )
}
