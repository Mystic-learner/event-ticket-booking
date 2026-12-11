import { iconFor, seedFor, themeFor } from './theme'

test('gives a category the same look whatever its letter case', () => {
  expect(themeFor('Concert')).toBe(themeFor('concert'))
})

test('gives well-known categories different looks', () => {
  expect(themeFor('concert').banner).not.toBe(themeFor('theatre').banner)
})

test('always returns a look, even for unknown or missing categories', () => {
  expect(themeFor('something odd').banner).toEqual(expect.any(String))
  expect(themeFor(undefined).banner).toEqual(expect.any(String))
  expect(themeFor('constructor').banner).toEqual(expect.any(String))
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

test('gives every look its own colours for the dark theme', () => {
  for (const category of ['concert', 'theatre', 'sports', 'conference', 'something odd']) {
    const { banner } = themeFor(category)
    expect(banner).toMatch(/(^| )from-/)
    expect(banner).toMatch(/dark:from-/)
  }
})
