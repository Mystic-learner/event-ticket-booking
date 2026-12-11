const THEMES = [
  { banner: 'from-violet-300 via-indigo-400 to-[#172a54] dark:from-fuchsia-500 dark:via-violet-700 dark:to-indigo-950' },
  { banner: 'from-rose-300 via-pink-400 to-[#172a54] dark:from-rose-500 dark:via-red-800 dark:to-stone-950' },
  { banner: 'from-amber-200 via-rose-300 to-[#172a54] dark:from-amber-400 dark:via-orange-600 dark:to-red-950' },
  { banner: 'from-emerald-200 via-teal-400 to-[#172a54] dark:from-emerald-400 dark:via-teal-700 dark:to-cyan-950' },
  { banner: 'from-sky-200 via-sky-400 to-[#172a54] dark:from-cyan-400 dark:via-blue-700 dark:to-indigo-950' },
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
