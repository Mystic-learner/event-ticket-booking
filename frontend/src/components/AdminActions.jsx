import { useState } from 'react'

export default function AdminActions({ onEdit, onDelete, onAddSeats }) {
  const [seats, setSeats] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (await onAddSeats(Number(seats))) setSeats('')
  }

  return (
    <div className="space-y-2 border-t border-slate-200 pt-2">
      <form onSubmit={submit} className="flex items-end gap-2">
        <label className="text-sm">
          Seats to add
          <input
            type="number"
            min="1"
            required
            value={seats}
            onChange={(event) => setSeats(event.target.value)}
            className="mt-1 block w-24 rounded-md border border-slate-300 p-2"
          />
        </label>
        <button className="rounded-md border border-indigo-600 px-3 py-2 text-indigo-700">Add seats</button>
      </form>
      <div className="flex gap-2">
        <button onClick={onEdit} className="rounded-md border border-slate-300 px-3 py-1">
          Edit
        </button>
        <button onClick={onDelete} className="rounded-md border border-red-600 px-3 py-1 text-red-700">
          Delete
        </button>
      </div>
    </div>
  )
}
