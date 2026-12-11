import { secondaryButton } from '../ui'

export default function ListStates({ items, loadError, onRetry, loadingText, errorTitle, skeleton, children }) {
  if (loadError && !items?.length) {
    return (
      <div role="alert" className="rounded-card border border-red-500/30 bg-red-500/10 p-8 text-center">
        <p className="font-display text-xl font-bold text-fg">{errorTitle}</p>
        <p className="mt-1 text-sm text-muted">{loadError}</p>
        <button type="button" onClick={onRetry} className={`mt-4 ${secondaryButton}`}>
          Retry
        </button>
      </div>
    )
  }
  if (items === null) {
    return (
      <div aria-busy="true">
        <p className="sr-only">{loadingText}</p>
        {skeleton}
      </div>
    )
  }
  if (items.length === 0) return children
  return null
}
