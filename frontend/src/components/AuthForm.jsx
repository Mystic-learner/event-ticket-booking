import { useState } from 'react'
import { labelClass, primaryButton } from '../ui'
import Icon from './Icon'

const PERKS = [
  'Search by name, venue, date or price',
  'Instant booking confirmation',
  'Cancel any time before the event starts',
]

const STEPS = ['Pick an event', 'Choose your tickets', 'Confirm and you are in']

const authInput =
  'mt-1.5 block w-full rounded-control border border-line bg-surface-2 px-4 py-3 text-base text-fg placeholder:text-muted transition hover:border-muted/60 focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/30 motion-reduce:transition-none'

const dotGrid = { backgroundImage: 'radial-gradient(var(--line) 1.2px, transparent 1.2px)', backgroundSize: '22px 22px' }

function Waves() {
  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 w-full">
      <g fill="none" stroke="white" strokeOpacity="0.1" strokeWidth="2">
        {[0, 1, 2, 3, 4, 5].map((row) => {
          const y = 40 + row * 28
          return <path key={row} d={`M-20 ${y} Q 50 ${y - 18} 100 ${y} T 220 ${y} T 340 ${y} T 460 ${y}`} />
        })}
      </g>
    </svg>
  )
}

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
      <aside className="relative hidden items-center justify-center overflow-hidden bg-[#0b0b0f] p-12 text-white lg:flex xl:p-20">
        <div className="pointer-events-none absolute -left-32 -top-32 h-[32rem] w-[32rem] rounded-full bg-amber-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-rose-600/20 blur-3xl" />
        <Waves />
        <div className="relative w-full max-w-lg space-y-10 2xl:max-w-xl">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-400 text-amber-950">
              <Icon name="ticket" className="h-6 w-6" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight">Event Tickets</span>
          </div>

          <p className="font-display text-5xl font-bold leading-tight tracking-tight xl:text-6xl 2xl:text-7xl">
            Pick a night. Grab your seats.
          </p>

          <ol className="space-y-4">
            {STEPS.map((step, index) => (
              <li key={step} className="flex items-center gap-4 text-lg font-semibold">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-amber-400/50 bg-amber-400/10 font-display text-base font-bold text-amber-300">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>

          <ul className="space-y-2.5 border-t border-white/10 pt-6 text-base text-white/80">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-center gap-3">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber-400/20 text-amber-300">
                  <Icon name="check" className="h-3.5 w-3.5" />
                </span>
                {perk}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <section className="relative flex items-center justify-center overflow-hidden p-4 sm:p-10" style={dotGrid}>
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-rose-500/10 blur-3xl" />
        <form
          onSubmit={handleSubmit}
          className="relative w-full max-w-md overflow-hidden rounded-card border border-line bg-surface shadow-lift"
        >
          <div className="h-1.5 bg-linear-to-r from-amber-400 via-orange-500 to-rose-500" />
          <div className="space-y-3 p-6 pb-6 sm:p-10 sm:pb-7">
            <div className="flex items-center gap-2.5 lg:hidden">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-fg">
                <Icon name="ticket" className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-bold text-fg">Event Tickets</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">{title}</h1>
            <p className="text-sm text-muted">Enter your details to continue.</p>
          </div>

          <div className="relative" aria-hidden="true">
            <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full border border-line bg-bg" />
            <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full border border-line bg-bg" />
            <div className="mx-6 border-t-2 border-dashed border-line sm:mx-8" />
          </div>

          <div className="space-y-5 p-6 pt-7 sm:space-y-6 sm:p-10 sm:pt-8">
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
          </div>
        </form>
      </section>
    </main>
  )
}
