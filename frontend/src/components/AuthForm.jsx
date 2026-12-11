import { useState } from 'react'
import { inputClass, labelClass, primaryButton } from '../ui'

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
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-100 p-4">
      <p className="text-3xl font-extrabold tracking-tight text-indigo-700">Event Tickets</p>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-5 rounded-2xl bg-white p-8 shadow-lg ring-1 ring-slate-200"
      >
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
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
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <button disabled={busy} className={`w-full ${primaryButton}`}>
          {submitLabel}
        </button>
        {children}
      </form>
    </main>
  )
}
