import '@testing-library/jest-dom/vitest'

if (typeof window.localStorage?.clear !== 'function') {
  const items = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (key) => items.get(key) ?? null,
      setItem: (key, value) => items.set(key, String(value)),
      removeItem: (key) => items.delete(key),
      clear: () => items.clear(),
    },
  })
}

afterEach(() => localStorage.clear())
