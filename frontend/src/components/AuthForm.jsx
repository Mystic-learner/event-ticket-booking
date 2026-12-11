import { useState } from 'react'
import { inputClass, labelClass, primaryButton } from '../ui'
import Icon from './Icon'

const PERKS = [
  'Search by name, venue, date or price',
  'Instant booking confirmation',
  'Cancel any time before the event starts',
]

export default function AuthForm({ title, fields, submitLabel, onSubmit, children }) {
  const [values, setValues] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await onSubmit(values)
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-bg lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-amber-600 via-orange-700 to-rose-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-black/15" />
        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-black/25">
            <Icon name="ticket" className="h-6 w-6" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">Event Tickets</span>
        </div>
        <div className="relative space-y-8">
          <p className="font-display text-5xl font-bold leading-tight tracking-tight">Pick a night. Grab your seats.</p>
          <ul className="space-y-3 text-lg text-white">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-center gap-3">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-black/25">
                  <Icon name="check" className="h-4 w-4" />
                </span>
                {perk}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/90">Concerts, theatre, conferences and more.</p>
      </aside>
      <section className="flex items-center justify-center p-6">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md space-y-5 rounded-card border border-line bg-surface p-8 shadow-lift"
        >
          <div className="flex items-center gap-2 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-accent-fg">
              <Icon name="ticket" className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold text-fg">Event Tickets</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-fg">{title}</h1>
          {fields.map(({ name, label, ...input }) => (
            <label key={name} className={labelClass}>
              {label}
              <input
                {...input}
                required
                value={values[name] ?? ''}
                onChange={(event) => setValues({ ...values, [name]: event.target.value })}
                className={inputClass}
              />
            </label>
          ))}
          {error && (
            <p
              role="alert"
              className="rounded-control border border-red-500/30 bg-red-500/10 p-3 text-sm font-medium text-red-700 dark:text-red-300"
            >
              {error}
            </p>
          )}
          <button disabled={busy} className={`w-full py-3 ${primaryButton}`}>
            {submitLabel}
          </button>
          {children}
        </form>
      </section>
    </main>
  )
}
