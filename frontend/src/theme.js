const POSTERS = {
  concert: {
    pattern: 'waves',
    gradients: [
      'from-amber-700 via-orange-800 to-stone-950',
      'from-purple-800 via-violet-900 to-slate-950',
      'from-red-800 via-rose-900 to-stone-950',
    ],
  },
  theatre: {
    pattern: 'curtain',
    gradients: [
      'from-rose-800 via-red-900 to-stone-950',
      'from-red-800 via-rose-950 to-stone-950',
      'from-pink-800 via-rose-900 to-stone-950',
    ],
  },
  conference: {
    pattern: 'grid',
    gradients: [
      'from-sky-800 via-blue-900 to-slate-950',
      'from-teal-800 via-cyan-900 to-slate-950',
      'from-indigo-800 via-blue-950 to-slate-950',
    ],
  },
  sports: {
    pattern: 'stripes',
    gradients: [
      'from-emerald-800 via-green-900 to-slate-950',
      'from-lime-800 via-green-900 to-stone-950',
      'from-teal-800 via-emerald-900 to-slate-950',
    ],
  },
}

const OTHER = {
  pattern: 'confetti',
  gradients: [
    'from-amber-700 via-yellow-900 to-stone-950',
    'from-slate-600 via-slate-800 to-slate-950',
    'from-violet-800 via-purple-900 to-slate-950',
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
