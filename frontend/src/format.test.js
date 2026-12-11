import { availabilityBadge, formatDate, formatPrice, formatRelative, formatTime, seatLevel } from './format'

const RUPEE = '\u20B9'

test('formats prices in rupees and drops the paise on whole amounts', () => {
  expect(formatPrice(45.5)).toBe(`${RUPEE}45.50`)
  expect(formatPrice(100)).toBe(`${RUPEE}100`)
  expect(formatPrice(1500)).toBe(`${RUPEE}1,500`)
  expect(formatPrice('100.00')).toBe(`${RUPEE}100`)
  expect(formatPrice('99.99')).toBe(`${RUPEE}99.99`)
})

test('formats dates in a readable way', () => {
  const text = formatDate('2099-06-15T12:00:00Z')

  expect(text).toMatch(/Jun/)
  expect(text).toMatch(/2099/)
})

test('formats the start time on its own', () => {
  expect(formatTime(new Date(2030, 0, 10, 19, 30).toISOString())).toMatch(/^7:30\sPM$/)
})

test('describes how soon an event starts', () => {
  const now = new Date(2030, 0, 10, 9, 0)

  expect(formatRelative(new Date(2030, 0, 10, 20, 0).toISOString(), now)).toBe('Today')
  expect(formatRelative(new Date(2030, 0, 11, 8, 0).toISOString(), now)).toBe('Tomorrow')
  expect(formatRelative(new Date(2030, 0, 24, 19, 30).toISOString(), now)).toBe('In 14 days')
  expect(formatRelative(new Date(2030, 2, 16, 19, 0).toISOString(), now)).toBe('Saturday')
  expect(formatRelative(new Date(2030, 0, 10, 8, 0).toISOString(), now)).toBe('Started')
})

test('flags only events that are selling fast', () => {
  expect(availabilityBadge(0)).toBeNull()
  expect(availabilityBadge(1)).toBe('Selling fast')
  expect(availabilityBadge(10)).toBe('Selling fast')
  expect(availabilityBadge(11)).toBeNull()
})

test('grades how many seats are left', () => {
  expect(seatLevel(0)).toBe('soldout')
  expect(seatLevel(1)).toBe('low')
  expect(seatLevel(10)).toBe('low')
  expect(seatLevel(11)).toBe('limited')
  expect(seatLevel(25)).toBe('limited')
  expect(seatLevel(26)).toBe('plenty')
})
