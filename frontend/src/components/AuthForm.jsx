import { useState } from 'react'
import { labelClass, primaryButton } from '../ui'
import Icon from './Icon'

const PERKS = [
  'Search by name, venue, date or price',
  'Instant booking confirmation',
  'Cancel any time before the event starts',
]

const authInput =
  'mt-1.5 block w-full rounded-control border border-line bg-surface-2 px-4 py-3 text-base text-fg placeholder:text-muted transition hover:border-muted/60 focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/30 motion-reduce:transition-none'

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
    <main className="grid min-h-screen bg-bg lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden items-center justify-center overflow-hidden bg-[#0b0b0f] p-16 text-white lg:flex">
        <div className="pointer-events-none absolute -left-32 -top-32 h-[32rem] w-[32rem] rounded-full bg-amber-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-rose-600/20 blur-3xl" />
        <div className="relative w-full max-w-lg space-y-10">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-400 text-amber-950">
              <Icon name="ticket" className="h-6 w-6" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight">Event Tickets</span>
          </div>

          <div className="space-y-6">
            <p className="font-display text-5xl font-bold leading-tight tracking-tight xl:text-6xl">
              Pick a night. Grab your seats.
            </p>
            <ul className="space-y-3 text-lg text-white/90">
              {PERKS.map((perk) => (
                <li key={perk} className="flex items-center gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-amber-400/20 text-amber-300">
                    <Icon name="check" className="h-4 w-4" />
                  </span>
                  {perk}
                </li>
              ))}
            </ul>
          </div>

          <div aria-hidden="true" className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl">
            <div className="bg-linear-to-br from-amber-500 via-orange-600 to-rose-700 p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-100">Concert &middot; In 14 days</p>
              <p className="font-display mt-6 text-3xl font-bold">Rock Night</p>
            </div>
            <div className="relative">
              <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#0b0b0f]" />
              <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#0b0b0f]" />
              <div className="mx-5 border-t-2 border-dashed border-white/20" />
            </div>
            <div className="flex items-end justify-between p-5">
              <p className="font-display text-2xl font-bold">&#8377;1,499</p>
              <p className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                120 seats left
              </p>
            </div>
          </div>
        </div>
      </aside>

      <section className="flex items-center justify-center p-6 sm:p-10">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md space-y-6 rounded-card border border-line bg-surface p-8 shadow-lift sm:p-10"
        >
          <div className="flex items-center gap-2.5 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-fg">
              <Icon name="ticket" className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold text-fg">Event Tickets</span>
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-fg">{title}</h1>
          {fields.map(({ name, label, ...input }) => (
            <label key={name} className={`${labelClass} font-semibold text-fg`}>
              {label}
              <input
                {...input}
                required
                value={values[name] ?? ''}
                onChange={(event) => setValues({ ...values, [name]: event.target.value })}
                className={authInput}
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
          <button disabled={busy} className={`h-12 w-full ${primaryButton}`}>
            {submitLabel}
          </button>
          <div className="text-center text-sm text-muted [&_a]:font-semibold [&_a]:text-accent-text [&_a]:underline [&_a]:underline-offset-4">
            {children}
          </div>
        </form>
      </section>
    </main>
  )
}
