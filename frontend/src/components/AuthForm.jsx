import { useState } from 'react'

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
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {fields.map(({ name, label, ...input }) => (
          <label key={name} className="block text-sm font-medium text-slate-700">
            {label}
            <input
              {...input}
              required
              value={values[name] ?? ''}
              onChange={(event) => setValues({ ...values, [name]: event.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 p-2"
            />
          </label>
        ))}
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="w-full rounded-md bg-indigo-600 p-2 font-semibold text-white disabled:opacity-50"
        >
          {submitLabel}
        </button>
        {children}
      </form>
    </main>
  )
}
