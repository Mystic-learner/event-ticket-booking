import { useState } from 'react'
import { nextMode, resolveMode } from './mode'

const STORAGE_KEY = 'mode'

function readSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function apply(mode) {
  document.documentElement.classList.toggle('dark', mode === 'dark')
}

export function useMode() {
  const [mode, setMode] = useState(() => {
    const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches
    const initial = resolveMode(readSaved(), prefersLight)
    apply(initial)
    return initial
  })

  function toggle() {
    const next = nextMode(mode)
    apply(next)
    setMode(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // storage can be blocked; the choice then lasts until the page closes
    }
  }

  return [mode, toggle]
}
