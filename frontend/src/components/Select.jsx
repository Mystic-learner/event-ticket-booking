export default function Select({ wrapperClassName = '', className = '', children, ...props }) {
  return (
    <div className={`relative ${wrapperClassName}`}>
      <select
        {...props}
        className={`w-full cursor-pointer appearance-none rounded-control border border-line bg-surface-2 py-2.5 pl-3 pr-10 text-sm font-medium text-fg transition hover:border-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 motion-reduce:transition-none [&>option]:bg-surface [&>option]:text-fg ${className}`}
      >
        {children}
      </select>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  )
}
