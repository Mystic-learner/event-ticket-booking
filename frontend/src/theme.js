const THEMES = [
  { banner: 'from-orange-400 via-rose-500 to-purple-950' },
  { banner: 'from-rose-500 via-red-700 to-stone-950' },
  { banner: 'from-amber-300 via-orange-500 to-red-800' },
  { banner: 'from-lime-400 via-emerald-600 to-teal-950' },
  { banner: 'from-cyan-400 via-sky-700 to-slate-950' },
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
