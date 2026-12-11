const THEMES = [
  { banner: 'from-[#e6defa] to-[#cbbdec] dark:from-[#5b2a5e] dark:to-[#2e1430]' },
  { banner: 'from-[#fbe1e7] to-[#f2c3cf] dark:from-[#6d1a2c] dark:to-[#360b15]' },
  { banner: 'from-[#fdf3c4] to-[#f4e29a] dark:from-[#5a3a24] dark:to-[#2b1a0f]' },
  { banner: 'from-[#e0f0e4] to-[#bfdcc8] dark:from-[#1f5a40] dark:to-[#0e2d20]' },
  { banner: 'from-[#fde6d6] to-[#f7c9a9] dark:from-[#1f3a6b] dark:to-[#0c1a36]' },
  { banner: 'from-[#fdf3c4] to-[#f4e29a] dark:from-[#3a3d44] dark:to-[#1c1d21]' },
]

const KNOWN_THEME = {
  concert: 0, music: 0, festival: 0,
  theatre: 1, theater: 1, comedy: 1,
  sports: 3, sport: 3,
  conference: 4, workshop: 4, talk: 4,
}

const KNOWN_ICON = {
  concert: 'music', music: 'music', festival: 'music',
  theatre: 'star', theater: 'star', comedy: 'star',
  conference: 'mic', workshop: 'mic', talk: 'mic',
}

function normalise(category) {
  return String(category ?? '').trim().toLowerCase()
}

export function themeFor(category) {
  const key = normalise(category)
  if (Object.hasOwn(KNOWN_THEME, key)) return THEMES[KNOWN_THEME[key]]
  let sum = 0
  for (const character of key) sum += character.charCodeAt(0)
  return THEMES[sum % THEMES.length]
}

export function iconFor(category) {
  const key = normalise(category)
  return Object.hasOwn(KNOWN_ICON, key) ? KNOWN_ICON[key] : 'ticket'
}

export function seedFor(text) {
  let hash = 0
  for (const character of String(text ?? '')) hash = (hash * 31 + character.charCodeAt(0)) % 100
  return hash
}
