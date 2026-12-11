import { availabilityBadge, formatDate, formatPrice } from './format'

test('formats prices with two decimals and a currency symbol', () => {
  expect(formatPrice(45.5)).toBe('₹45.50')
  expect(formatPrice(100)).toBe('₹100.00')
})

test('formats dates in a readable way', () => {
  const text = formatDate('2099-06-15T12:00:00Z')

  expect(text).toMatch(/Jun/)
  expect(text).toMatch(/2099/)
})

test('flags only events that are selling fast', () => {
  expect(availabilityBadge(0)).toBeNull()
  expect(availabilityBadge(1)).toBe('Selling fast')
  expect(availabilityBadge(10)).toBe('Selling fast')
  expect(availabilityBadge(11)).toBeNull()
})
