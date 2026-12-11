export default function Notices({ message, error, action = null }) {
  return (
    <>
      {message && (
        <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          {message}
          {action && <span className="ml-3 font-bold underline underline-offset-4">{action}</span>}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-medium text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
    </>
  )
}
