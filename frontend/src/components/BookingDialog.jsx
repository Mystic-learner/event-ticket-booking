import { useEffect, useId, useRef } from 'react'
import { formatDate, formatPrice } from '../format'
import { primaryButton, secondaryButton } from '../ui'

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

function Row({ label, value, strong }) {
  return (
    <div className="flex justify-between gap-4 px-4 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className={`text-right ${strong ? 'font-display text-lg font-bold' : 'font-semibold'} text-fg`}>{value}</dd>
    </div>
  )
}

export default function BookingDialog({ event, tickets, busy = false, onConfirm, onCancel }) {
  const titleId = useId()
  const panel = useRef(null)
  const confirm = useRef(null)

  useEffect(() => {
    const opener = document.activeElement
    confirm.current?.focus()
    return () => opener?.focus?.()
  }, [])

  useEffect(() => {
    if (busy) panel.current?.focus()
  }, [busy])

  function keyDown(pressed) {
    if (pressed.key === 'Escape' && !busy) {
      pressed.stopPropagation()
      onCancel()
      return
    }
    if (pressed.key !== 'Tab') return
    const items = [...panel.current.querySelectorAll(FOCUSABLE)]
    if (items.length === 0) {
      pressed.preventDefault()
      return
    }
    const first = items[0]
    const last = items[items.length - 1]
    if (pressed.shiftKey && document.activeElement === first) {
      pressed.preventDefault()
      last.focus()
    } else if (!pressed.shiftKey && document.activeElement === last) {
      pressed.preventDefault()
      first.focus()
    }
  }

  const noun = tickets === 1 ? 'ticket' : 'tickets'

  return (
    <div
      role="presentation"
      onKeyDown={keyDown}
      onMouseDown={(pressed) => {
        if (pressed.target === pressed.currentTarget && !busy) onCancel()
      }}
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="w-full max-w-md rounded-card border border-line bg-surface p-6 shadow-lift outline-none"
      >
        <h2 id={titleId} className="font-display text-2xl font-bold text-fg">
          Confirm your booking
        </h2>
        <p className="mt-1 text-sm text-muted">Check the details, then confirm.</p>
        <dl className="mt-5 divide-y divide-line rounded-control border border-line text-sm">
          <Row label="Event" value={event.name} />
          <Row label="When" value={formatDate(event.starts_at)} />
          <Row label="Venue" value={event.venue} />
          <Row label="Tickets" value={`${tickets} ${noun}`} />
          <Row label="Price per ticket" value={formatPrice(event.price)} />
          <Row label="Total" value={formatPrice(tickets * Number(event.price))} strong />
        </dl>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} disabled={busy} className={`${secondaryButton} disabled:opacity-40`}>
            Cancel
          </button>
          <button type="button" ref={confirm} onClick={onConfirm} disabled={busy} aria-busy={busy} className={primaryButton}>
            {busy ? 'Booking...' : 'Confirm booking'}
          </button>
        </div>
      </div>
    </div>
  )
}
