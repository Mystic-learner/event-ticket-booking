import Icon from './Icon'

export default function ThemeToggle({ mode, onToggle }) {
  const target = mode === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${target} theme`}
      className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-fg transition hover:bg-surface-2 focus:outline-none focus:ring-2 focus:ring-accent/40"
    >
      <Icon name={mode === 'dark' ? 'sun' : 'moon'} className="h-5 w-5" />
    </button>
  )
}
