import { iconFor, posterFor } from '../theme'
import Icon from './Icon'

function random(seed) {
  let state = seed + 1
  return () => {
    state = (state * 9301 + 49297) % 233280
    return state / 233280
  }
}

function Pattern({ type, seed }) {
  const shift = seed % 40
  if (type === 'waves') {
    const amplitude = 14 + (seed % 16)
    return (
      <g fill="none" stroke="white" strokeOpacity="0.22" strokeWidth="3">
        {[0, 1, 2, 3, 4, 5].map((row) => {
          const y = 30 + row * 36 + (seed % 12)
          return <path key={row} d={`M-40 ${y} Q 20 ${y - amplitude} 80 ${y} T 200 ${y} T 320 ${y} T 440 ${y}`} />
        })}
      </g>
    )
  }
  if (type === 'curtain') {
    return (
      <g>
        <circle cx={180 + shift * 2} cy="30" r="120" fill="white" fillOpacity="0.12" />
        <g fill="none" stroke="white" strokeOpacity="0.18" strokeWidth="2">
          {Array.from({ length: 11 }, (_, fold) => (
            <path key={fold} d={`M${fold * 40 - 10} -10 Q ${fold * 40 + 14} 130 ${fold * 40 - 10} 270`} />
          ))}
        </g>
      </g>
    )
  }
  if (type === 'grid') {
    return (
      <g>
        <g fill="white" fillOpacity="0.3">
          {Array.from({ length: 17 * 11 }, (_, dot) => (
            <circle key={dot} cx={(dot % 17) * 25 + (shift % 25)} cy={Math.floor(dot / 17) * 25} r="1.8" />
          ))}
        </g>
        <circle cx={300 - shift} cy="70" r="70" fill="none" stroke="white" strokeOpacity="0.25" strokeWidth="2" />
      </g>
    )
  }
  if (type === 'stripes') {
    return (
      <g stroke="white" strokeOpacity="0.14" strokeWidth="12">
        {Array.from({ length: 22 }, (_, line) => (
          <line key={line} x1={line * 34 - 260 + shift} y1="270" x2={line * 34 + shift} y2="-20" />
        ))}
      </g>
    )
  }
  const next = random(seed)
  return (
    <g fill="white" fillOpacity="0.3">
      {Array.from({ length: 26 }, (_, piece) => {
        const x = next() * 400
        const y = next() * 230
        const turn = next() * 360
        return <rect key={piece} x={x} y={y} width="10" height="4" rx="2" transform={`rotate(${turn} ${x + 5} ${y + 2})`} />
      })}
    </g>
  )
}

export default function Poster({ event, badge, dimmed }) {
  const poster = posterFor(event.category, event.name)
  const date = new Date(event.starts_at)
  const image = event.image_url || event.imageUrl

  return (
    <div
      className={`relative aspect-[16/10] overflow-hidden bg-linear-to-br ${poster.gradient} ${dimmed ? 'opacity-70 grayscale' : ''}`}
    >
      {image ? (
        <img
          src={image}
          alt={`${event.name} at ${event.venue}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <svg
          viewBox="0 0 400 250"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          <Pattern type={poster.pattern} seed={poster.seed} />
        </svg>
      )}
      <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent" />
      <div className="absolute left-3 top-3 rounded-xl bg-black/40 px-2.5 py-1.5 text-center text-white ring-1 ring-white/20 backdrop-blur-md">
        <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
          {date.toLocaleString('en-US', { month: 'short' })}
        </p>
        <p className="font-display text-xl font-bold leading-none">{date.getDate()}</p>
      </div>
      <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
        <span className="flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold capitalize text-white ring-1 ring-white/20 backdrop-blur-md">
          <Icon name={iconFor(event.category)} className="h-3.5 w-3.5" />
          {event.category}
        </span>
        {badge && (
          <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-amber-950 shadow">
            {badge}
          </span>
        )}
      </div>
      <h2 className="font-display absolute inset-x-0 bottom-0 line-clamp-2 px-4 pb-3 text-2xl font-bold leading-tight text-white drop-shadow-md">
        {event.name}
      </h2>
    </div>
  )
}
