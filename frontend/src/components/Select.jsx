import { useEffect, useId, useRef, useState } from 'react'

export default function Select({ options, value, onChange, id, wrapperClassName = '', ...aria }) {
  const listId = useId()
  const root = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const selected = Math.max(0, options.findIndex((option) => option.value === value))
  const last = options.length - 1

  useEffect(() => {
    if (!open) return undefined
    function away(pressed) {
      if (!root.current?.contains(pressed.target)) setOpen(false)
    }
    document.addEventListener('mousedown', away)
    return () => document.removeEventListener('mousedown', away)
  }, [open])

  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView?.({ block: 'nearest' })
  }, [open, active, listId])

  function show() {
    setActive(selected)
    setOpen(true)
  }

  function choose(index) {
    onChange(options[index].value)
    setOpen(false)
  }

  function keyDown(pressed) {
    if (!open) {
      if (pressed.key === 'ArrowDown' || pressed.key === 'ArrowUp') {
        pressed.preventDefault()
        show()
      }
      return
    }
    const move = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }
    if (Object.hasOwn(move, pressed.key)) {
      pressed.preventDefault()
      setActive(move[pressed.key])
    } else if (pressed.key === 'Enter' || pressed.key === ' ') {
      pressed.preventDefault()
      choose(active)
    } else if (pressed.key === 'Escape') {
      pressed.preventDefault()
      pressed.stopPropagation()
      setOpen(false)
    } else if (pressed.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div ref={root} className={`relative ${wrapperClassName}`}>
      <button
        type="button"
        role="combobox"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={keyDown}
        onKeyUp={(released) => {
          if (released.key === ' ') released.preventDefault()
        }}
        {...aria}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-control border border-line bg-surface-2 px-3 py-2.5 text-left text-sm font-medium text-fg transition hover:border-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 motion-reduce:transition-none"
      >
        <span className="truncate">{options[selected]?.label}</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-muted transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={aria['aria-label'] ?? 'Options'}
          className="absolute left-0 z-30 mt-2 max-h-64 w-max min-w-full max-w-[min(20rem,90vw)] overflow-auto rounded-control border border-line bg-surface p-1 shadow-lift"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === selected}
              onMouseEnter={() => setActive(index)}
              onMouseDown={(pressed) => pressed.preventDefault()}
              onClick={() => choose(index)}
              className={`flex cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2 text-sm text-fg ${
                index === active ? 'bg-accent/20' : ''
              } ${index === selected ? 'font-bold' : 'font-medium'}`}
            >
              {option.label}
              {index === selected && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4 shrink-0 text-accent-text">
                  <path d="m5 12 5 5L20 7" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
