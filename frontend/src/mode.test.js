import { nextMode, resolveMode } from './mode'

test('uses the saved choice when there is one', () => {
  expect(resolveMode('light', false)).toBe('light')
  expect(resolveMode('dark', true)).toBe('dark')
})

test('falls back to the system preference, and to dark when unknown', () => {
  expect(resolveMode(null, true)).toBe('light')
  expect(resolveMode(null, false)).toBe('dark')
  expect(resolveMode(null, undefined)).toBe('dark')
})

test('ignores a saved value it does not recognise', () => {
  expect(resolveMode('purple', false)).toBe('dark')
})

test('switches between the two modes', () => {
  expect(nextMode('dark')).toBe('light')
  expect(nextMode('light')).toBe('dark')
})
