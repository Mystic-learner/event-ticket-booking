import { useState } from 'react'
import { inputClass, labelClass, primaryButton, secondaryButton } from '../ui'
import Icon from './Icon'

const FILTERS = [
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

  function change(name, value) {
    setValues({ ...values, [name]: value })
  }

  function submit(event) {
    event.preventDefault()
    onSearch(toQuery(values))
  }

  function clear() {
    setValues({})
    onSearch('')
  }

  return (
    <form onSubmit={submit} aria-label="Search events" className="space-y-3">
      <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-2 shadow-sm">
        <div className="relative flex-1">
          <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
          <input
            type="text"
            aria-label="Search name"
            placeholder="Search events by name"
            value={values.name ?? ''}
            onChange={(event) => change('name', event.target.value)}
            className="w-full bg-transparent py-3 pl-12 pr-3 text-base text-fg outline-none placeholder:text-muted"
          />
        </div>
        <button className={primaryButton}>Search</button>
        <button type="button" onClick={clear} className={secondaryButton}>
          Clear
        </button>
      </div>
      <div className="grid gap-3 rounded-2xl border border-line bg-surface/60 p-4 sm:grid-cols-2 lg:grid-cols-6">
        {FILTERS.map(([name, label, type]) => (
          <label key={name} className={labelClass}>
            {label}
            <input
              type={type}
              min={type === 'number' ? 0 : undefined}
              step={type === 'number' ? '0.01' : undefined}
              value={values[name] ?? ''}
              onChange={(event) => change(name, event.target.value)}
              className={inputClass}
            />
          </label>
        ))}
      </div>
    </form>
  )
}
