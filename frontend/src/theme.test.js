import { iconFor, posterFor, seedFor } from './theme'

test('gives a category the same poster whatever its letter case', () => {
  expect(posterFor('Concert', 'Rock Night')).toEqual(posterFor('concert', 'Rock Night'))
})

test('gives each well-known category its own pattern', () => {
  const patterns = ['concert', 'theatre', 'conference', 'sports'].map((category) => posterFor(category, 'x').pattern)

  expect(new Set(patterns).size).toBe(4)
})

test('gives two events of the same category different posters', () => {
  expect(posterFor('concert', 'Rock Night').gradient).not.toBe(posterFor('concert', 'Jazz Evening').gradient)
})

test('understands common category aliases', () => {
  expect(posterFor('Theater', 'x').pattern).toBe(posterFor('theatre', 'x').pattern)
  expect(posterFor('workshop', 'x').pattern).toBe(posterFor('conference', 'x').pattern)
})

test('always returns a poster, even for unknown or missing categories', () => {
  for (const category of ['something odd', undefined, 'constructor']) {
    expect(posterFor(category, 'x').pattern).toBe('confetti')
    expect(posterFor(category, 'x').gradient).toEqual(expect.any(String))
  }
})

test('picks a fitting icon and falls back to a ticket', () => {
  expect(iconFor('Concert')).toBe('music')
  expect(iconFor('conference')).toBe('mic')
  expect(iconFor('zzz')).toBe('ticket')
  expect(iconFor('constructor')).toBe('ticket')
})

test('gives the same poster seed to the same name, always between 0 and 99', () => {
  expect(seedFor('Rock Night')).toBe(seedFor('Rock Night'))
  for (const name of ['Rock Night', 'Jazz Evening', 'Hamlet', 'x', '']) {
    expect(seedFor(name)).toBeGreaterThanOrEqual(0)
    expect(seedFor(name)).toBeLessThan(100)
  }
  expect(seedFor('')).toBe(0)
  expect(seedFor(undefined)).toBe(0)
})
