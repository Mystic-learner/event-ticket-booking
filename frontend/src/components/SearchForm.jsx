import { useState } from 'react'

const FIELDS = [
  ['name', 'Search name', 'text'],
  ['venue', 'Search venue', 'text'],
  ['category', 'Search category', 'text'],
  ['date_from', 'From date', 'date'],
  ['date_to', 'To date', 'date'],
  ['min_price', 'Min price', 'number'],
  ['max_price', 'Max price', 'number'],
]

function toQuery(values) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(values)) {
    if (!value) continue
    if (key === 'date_from') params.set(key, new Date(`${value}T00:00:00`).toISOString())
    else if (key === 'date_to') params.set(key, new Date(`${value}T23:59:59`).toISOString())
    else params.set(key, value)
  }
  return params.toString()
}

export default function SearchForm({ onSearch }) {
  const [values, setValues] = useState({})

  function submit(event) {
    event.preventDefault()
    onSearch(toQuery(values))
  }

  function clear() {
    setValues({})
    onSearch('')
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-xl bg-white p-4 shadow sm:grid-cols-2 lg:grid-cols-4">
      {FIELDS.map(([name, label, type]) => (
        <label key={name} className="text-sm font-medium text-slate-700">
          {label}
          <input
            type={type}
            min={type === 'number' ? 0 : undefined}
            step={type === 'number' ? '0.01' : undefined}
            value={values[name] ?? ''}
            onChange={(event) => setValues({ ...values, [name]: event.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 p-2"
          />
        </label>
      ))}
      <div className="flex items-end gap-2">
        <button className="rounded-md bg-indigo-600 px-4 py-2 font-semibold text-white">Search</button>
        <button type="button" onClick={clear} className="rounded-md border border-slate-300 px-4 py-2">
          Clear
        </button>
      </div>
    </form>
  )
}
