import { useEffect, useId, useRef, useState } from 'react'
import { EMPTY_FILTERS, SORTS, activeFilters, buildQuery, validateFilters } from '../filters'
import { inputClass, labelClass, secondaryButton } from '../ui'
import { useDebounced } from '../useDebounced'

const DEBOUNCE_MS = 300
const NO_FACETS = { venues: [], categories: [] }

const chipClass = (on) =>
  `rounded-full border px-3.5 py-1.5 text-sm font-semibold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none ${
    on ? 'border-accent bg-accent text-accent-fg' : 'border-line bg-surface text-fg hover:bg-surface-2'
  }`

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5 shrink-0 text-muted" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

function FunnelIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
      <path d="M3 5h18l-7 8v6l-4-2v-4z" />
    </svg>
  )
}

export default function SearchForm({ facets = NO_FACETS, onChange }) {
  const id = useId()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [sort, setSort] = useState('date')
  const [open, setOpen] = useState(false)
  const settled = useDebounced(filters, DEBOUNCE_MS)
  const notify = useRef(onChange)
  const lastQuery = useRef('')

  useEffect(() => {
    notify.current = onChange
  })

  useEffect(() => {
    if (Object.keys(validateFilters(settled)).length === 0) lastQuery.current = buildQuery(settled)
    notify.current({ query: lastQuery.current, sort })
  }, [settled, sort])

  const errors = validateFilters(filters)
  const active = activeFilters(filters)
  const panelCount = active.filter((item) => item.key !== 'name').length
  const set = (key) => (changed) => setFilters((current) => ({ ...current, [key]: changed.target.value }))
  const remove = (key) => setFilters((current) => ({ ...current, [key]: '' }))
  const field = (name) => `${id}-${name}`

  return (
    <section aria-label="Search events" className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 rounded-card border border-line bg-surface p-2 shadow-card">
        <div className="flex min-w-48 flex-1 items-center gap-2 px-3">
          <SearchIcon />
          <input
            type="search"
            aria-label="Search name"
            placeholder="Search events by name"
            value={filters.name}
            onChange={set('name')}
            className="w-full bg-transparent py-2 text-sm text-fg outline-none placeholder:text-muted"
          />
        </div>
        <select
          aria-label="Sort by"
          value={sort}
          onChange={(changed) => setSort(changed.target.value)}
          className="rounded-control border border-line bg-surface-2 px-3 py-2 text-sm font-medium text-fg focus:outline-none focus:ring-2 focus:ring-accent/40"
        >
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={field('panel')}
          onClick={() => setOpen((value) => !value)}
          className={`flex items-center gap-2 ${secondaryButton}`}
        >
          <FunnelIcon />
          Filters
          {panelCount > 0 && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-accent-fg">
              {panelCount}
            </span>
          )}
        </button>
        {active.length > 0 && (
          <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className={secondaryButton}>
            Clear
          </button>
        )}
      </div>

      {facets.categories.length > 0 && (
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={filters.category === ''}
            onClick={() => setFilters((current) => ({ ...current, category: '' }))}
            className={chipClass(filters.category === '')}
          >
            All
          </button>
          {facets.categories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={filters.category === category}
              onClick={() => setFilters((current) => ({ ...current, category }))}
              className={chipClass(filters.category === category)}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {open && (
        <div id={field('panel')} className="space-y-3 rounded-card border border-line bg-surface p-4 shadow-card">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor={field('venue')} className={labelClass}>
                Venue
              </label>
              <select id={field('venue')} value={filters.venue} onChange={set('venue')} className={inputClass}>
                <option value="">All venues</option>
                {facets.venues.map((venue) => (
                  <option key={venue} value={venue}>
                    {venue}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={field('from')} className={labelClass}>
                From date
              </label>
              <input
                id={field('from')}
                type="date"
                max={filters.dateTo || undefined}
                value={filters.dateFrom}
                onChange={set('dateFrom')}
                aria-invalid={Boolean(errors.date)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={field('to')} className={labelClass}>
                To date
              </label>
              <input
                id={field('to')}
                type="date"
                min={filters.dateFrom || undefined}
                value={filters.dateTo}
                onChange={set('dateTo')}
                aria-invalid={Boolean(errors.date)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={field('min')} className={labelClass}>
                Min price
              </label>
              <input
                id={field('min')}
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="0"
                value={filters.minPrice}
                onChange={set('minPrice')}
                aria-invalid={Boolean(errors.price)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={field('max')} className={labelClass}>
                Max price
              </label>
              <input
                id={field('max')}
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="Any"
                value={filters.maxPrice}
                onChange={set('maxPrice')}
                aria-invalid={Boolean(errors.price)}
                className={inputClass}
              />
            </div>
          </div>
          {(errors.price || errors.date) && (
            <div aria-live="polite" className="space-y-1 text-sm font-semibold text-red-700 dark:text-red-300">
              {errors.price && <p>{errors.price}</p>}
              {errors.date && <p>{errors.date}</p>}
            </div>
          )}
        </div>
      )}

      {active.length > 0 && (
        <ul aria-label="Active filters" className="flex flex-wrap gap-2">
          {active.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                aria-label={`Remove filter ${item.label}`}
                onClick={() => remove(item.key)}
                className="flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-semibold text-fg transition hover:border-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
              >
                {item.label}
                <span aria-hidden="true">&times;</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
