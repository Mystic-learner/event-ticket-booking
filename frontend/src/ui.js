const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg'

export const labelClass = 'block text-sm font-medium text-muted'

export const inputClass =
  'mt-1 block w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-muted transition hover:border-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-60'

export const primaryButton = `rounded-control bg-accent px-5 py-2.5 text-sm font-bold text-accent-fg shadow-sm transition hover:bg-accent-hover active:scale-[0.98] ${focusRing} disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 motion-reduce:transition-none`

export const secondaryButton = `rounded-control border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-fg transition hover:border-muted/40 hover:bg-surface-2 active:scale-[0.98] ${focusRing} motion-reduce:transition-none`

export const dangerButton = `rounded-control border border-red-500/40 bg-surface px-3 py-1.5 text-sm font-semibold text-red-700 transition hover:bg-red-500/10 active:scale-[0.98] dark:text-red-300 ${focusRing} motion-reduce:transition-none`
