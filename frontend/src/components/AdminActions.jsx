import { useState } from 'react'
import { dangerButton, inputClass, secondaryButton } from '../ui'

export default function AdminActions({ onEdit, onDelete, onAddSeats }) {
  const [seats, setSeats] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (await onAddSeats(Number(seats))) setSeats('')
  }

  return (
    <div className="space-y-3 border-t border-slate-200 pt-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Admin</p>
      <form onSubmit={submit} className="flex items-end gap-2">
        <label className="text-sm font-medium text-slate-700">
          Seats to add
          <input
            type="number"
            min="1"
            required
            value={seats}
            onChange={(event) => setSeats(event.target.value)}
            className={`${inputClass} w-24`}
          />
        </label>
        <button className={secondaryButton}>Add seats</button>
      </form>
      <div className="flex gap-2">
        <button onClick={onEdit} className={secondaryButton}>
          Edit
        </button>
        <button onClick={onDelete} className={dangerButton}>
          Delete
        </button>
      </div>
    </div>
  )
}
