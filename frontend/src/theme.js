const THEMES = [
  { banner: 'from-violet-600 via-indigo-600 to-blue-600' },
  { banner: 'from-rose-500 via-pink-600 to-fuchsia-600' },
  { banner: 'from-amber-500 via-orange-500 to-red-500' },
  { banner: 'from-emerald-500 via-teal-600 to-cyan-600' },
  { banner: 'from-sky-500 via-blue-600 to-slate-700' },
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
