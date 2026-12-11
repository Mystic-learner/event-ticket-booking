export function resolveMode(saved, prefersLight) {
  if (saved === 'light' || saved === 'dark') return saved
  return prefersLight ? 'light' : 'dark'
}

export function nextMode(mode) {
  return mode === 'dark' ? 'light' : 'dark'
}
