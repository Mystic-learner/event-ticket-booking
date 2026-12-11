const POSTERS = {
  concert: {
    pattern: 'waves',
    gradients: [
      'from-amber-500 via-orange-600 to-rose-700',
      'from-fuchsia-600 via-purple-700 to-indigo-900',
      'from-orange-500 via-red-600 to-purple-900',
    ],
  },
  theatre: {
    pattern: 'curtain',
    gradients: [
      'from-rose-600 via-red-700 to-stone-900',
      'from-red-700 via-rose-800 to-purple-950',
      'from-pink-600 via-rose-700 to-stone-900',
    ],
  },
  conference: {
    pattern: 'grid',
    gradients: [
      'from-sky-600 via-blue-700 to-indigo-900',
      'from-cyan-600 via-teal-700 to-slate-900',
      'from-indigo-600 via-blue-800 to-slate-900',
    ],
  },
  sports: {
    pattern: 'stripes',
    gradients: [
      'from-emerald-500 via-teal-600 to-cyan-900',
      'from-lime-600 via-green-700 to-emerald-900',
      'from-teal-500 via-emerald-700 to-slate-900',
    ],
  },
}

const OTHER = {
  pattern: 'confetti',
  gradients: [
    'from-amber-400 via-orange-500 to-red-700',
    'from-violet-500 via-purple-600 to-fuchsia-800',
    'from-yellow-500 via-amber-600 to-orange-800',
  ],
}

const ALIASES = {
  music: 'concert', festival: 'concert', gig: 'concert',
  theater: 'theatre', comedy: 'theatre', play: 'theatre',
  workshop: 'conference', talk: 'conference', meetup: 'conference',
  sport: 'sports', match: 'sports',
}

const ICONS = { concert: 'music', theatre: 'star', conference: 'mic' }

function normalise(category) {
  return String(category ?? '').trim().toLowerCase()
}

function categoryKey(category) {
  const key = normalise(category)
  const name = Object.hasOwn(ALIASES, key) ? ALIASES[key] : key
  return Object.hasOwn(POSTERS, name) ? name : null
}

export function seedFor(text) {
  let hash = 0
  for (const character of String(text ?? '')) hash = (hash * 31 + character.charCodeAt(0)) % 100
  return hash
}

export function posterFor(category, name) {
  const key = categoryKey(category)
  const look = key ? POSTERS[key] : OTHER
  const seed = seedFor(name)
  return { pattern: look.pattern, gradient: look.gradients[seed % look.gradients.length], seed }
}

export function iconFor(category) {
  const key = categoryKey(category)
  return key && Object.hasOwn(ICONS, key) ? ICONS[key] : 'ticket'
}

export const themeFor = (category) => ({ banner: posterFor(category, '').gradient })
