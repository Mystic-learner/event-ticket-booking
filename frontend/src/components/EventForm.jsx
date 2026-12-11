import { useState } from 'react'
import { inputClass, labelClass, primaryButton, secondaryButton } from '../ui'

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
    <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-line bg-surface p-6 shadow-sm sm:grid-cols-2">
      <h2 className="font-display text-xl font-bold text-fg sm:col-span-2">{event ? 'Edit event' : 'New event'}</h2>
      {fields.map(([name, label, type]) => (
        <label key={name} className={labelClass}>
          {label}
          <input
            type={type}
            required
            min={type === 'number' ? 0 : undefined}
            step={name === 'price' ? '0.01' : undefined}
            value={values[name] ?? ''}
            onChange={(changed) => setValues({ ...values, [name]: changed.target.value })}
            className={inputClass}
          />
        </label>
      ))}
      <div className="flex gap-2 sm:col-span-2">
        <button className={primaryButton}>Save event</button>
        <button type="button" onClick={onClose} className={secondaryButton}>
          Close
        </button>
      </div>
    </form>
  )
}
