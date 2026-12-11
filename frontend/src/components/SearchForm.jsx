import { useState } from 'react'
import { inputClass, labelClass, primaryButton, secondaryButton } from '../ui'
import Icon from './Icon'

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
    <form
      onSubmit={submit}
      aria-label="Search events"
      className="grid gap-4 rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-4"
    >
      {FIELDS.map(([name, label, type]) => (
        <label key={name} className={labelClass}>
          {label}
          <input
            type={type}
            min={type === 'number' ? 0 : undefined}
            step={type === 'number' ? '0.01' : undefined}
            value={values[name] ?? ''}
            onChange={(event) => setValues({ ...values, [name]: event.target.value })}
            className={inputClass}
          />
        </label>
      ))}
      <div className="flex items-end gap-2">
        <button className={`flex items-center gap-2 ${primaryButton}`}>
          <Icon name="search" className="h-4 w-4" />
          Search
        </button>
        <button type="button" onClick={clear} className={secondaryButton}>
          Clear
        </button>
      </div>
    </form>
  )
}
