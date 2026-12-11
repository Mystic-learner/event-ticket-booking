import { useEffect, useId, useRef, useState } from 'react'

const item =
  'flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-semibold text-fg transition hover:bg-surface-2 focus:bg-surface-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none'

export default function UserMenu({ user, mode, onToggle, onLogout }) {
  const menuId = useId()
  const root = useRef(null)
  const trigger = useRef(null)
  const [open, setOpen] = useState(false)
  const target = mode === 'dark' ? 'light' : 'dark'

  const items = () => [...root.current.querySelectorAll('[role="menuitem"]')]

  useEffect(() => {
    if (!open) return undefined
    items()[0]?.focus()
    function away(pressed) {
      if (!root.current?.contains(pressed.target)) setOpen(false)
    }
    document.addEventListener('mousedown', away)
    return () => document.removeEventListener('mousedown', away)
  }, [open])

  function keyDown(pressed) {
    if (!open) return
    const list = items()
    const at = list.indexOf(document.activeElement)
    const go = (index) => {
      pressed.preventDefault()
      list[(index + list.length) % list.length]?.focus()
    }
    if (pressed.key === 'Escape') {
      pressed.preventDefault()
      setOpen(false)
      trigger.current?.focus()
    } else if (pressed.key === 'ArrowDown') go(at + 1)
    else if (pressed.key === 'ArrowUp') go(at < 0 ? -1 : at - 1)
    else if (pressed.key === 'Home') go(0)
    else if (pressed.key === 'End') go(-1)
    else if (pressed.key === 'Tab') setOpen(false)
  }

  return (
    <div ref={root} onKeyDown={keyDown} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pl-1 pr-3 transition hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-sm font-bold text-accent-fg">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <span className="hidden text-sm text-muted md:block">Signed in as {user.name}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`h-4 w-4 text-muted transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Account"
          className="absolute right-0 top-full z-30 mt-2 w-64 rounded-control border border-line bg-surface p-1 shadow-lift"
        >
          <div className="border-b border-line px-3 py-2.5">
            <p className="truncate text-sm font-bold text-fg">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <div className="pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onToggle()
                setOpen(false)
              }}
              className={item}
            >
              Switch to {target} theme
            </button>
            <button type="button" role="menuitem" onClick={onLogout} className={item}>
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
