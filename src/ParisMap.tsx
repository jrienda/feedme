import { memo } from 'react'
import { MAX_KM, PARIS, project } from './logic'

const PAL = [
  ['#ff4fa0', '#d04a92', '#c6a2cc'],
  ['#a9c4b4', '#5f8a7c', '#0c1a20'],
  ['#4a63ff', '#26337a', '#141a35'],
  ['#3e4fd6', '#c26a54', '#a8563f'],
  ['#f0b8c8', '#c98386', '#6d3e5c'],
  ['#e8d98a', '#8f9a6a', '#2c3a33'],
  ['#ff7a59', '#b8475f', '#3a2147'],
  ['#9bd0e8', '#4b7fa8', '#18223e'],
  ['#d7b5ff', '#8a62c4', '#2a1e4a'],
  ['#ffb36b', '#d06a3a', '#5a2a2a'],
]

/** One distinct radial gradient per arrondissement. */
const Gradients = memo(function Gradients() {
  return (
    <defs>
      {Object.keys(PARIS.arr).map((k) => {
        const n = Number(k)
        let p = PAL[(n * 7) % PAL.length]
        if (n > 10) p = [p[2], p[1], p[0]]
        return (
          <radialGradient key={n} id={`g${n}`} cx={`${30 + ((n * 37) % 45)}%`} cy={`${30 + ((n * 53) % 45)}%`} r="80%">
            <stop offset="0" stopColor={p[0]} />
            <stop offset=".5" stopColor={p[1]} />
            <stop offset="1" stopColor={p[2]} />
          </radialGradient>
        )
      })}
    </defs>
  )
})

interface Props {
  selected: number | null
  point: [number, number] | null
  /** GPS lookup in progress: the dot pulses like a radar */
  locating?: boolean
  /** Result spots to mark, numbered in order */
  pins?: [number, number][]
  arrLabel: (n: number) => string
  onPick: (n: number) => void
}

export function ParisMap({ selected, point, locating = false, pins = [], arrLabel, onPick }: Props) {
  const { W, H, s } = PARIS.proj
  const me = point ? project(point) : null
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
      <Gradients />
      {Object.entries(PARIS.arr).map(([k, v]) => {
        const n = Number(k)
        return (
          <g
            key={n}
            className={'pl' + (selected === n ? ' on' : '')}
            tabIndex={0}
            role="button"
            aria-label={`${arrLabel(n)} arrondissement`}
            aria-pressed={selected === n}
            onClick={() => onPick(n)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onPick(n)
              }
            }}
          >
            <path className="ol" d={v.o} fill={`url(#g${n})`} />
            <text x={v.l[0]} y={v.l[1]}>
              {n}
            </text>
          </g>
        )
      })}
      <g className="seine">
        {PARIS.seine.map((d, i) => (
          <path key={'b' + i} className="bank" d={d} />
        ))}
        {PARIS.seine.map((d, i) => (
          <path key={'w' + i} className="water" d={d} />
        ))}
      </g>
      {me && (
        // Moved with a CSS transform so the ring glides to the new point instead of jumping.
        <g className={'here' + (locating ? ' seek' : '')} style={{ transform: `translate(${me[0]}px, ${me[1]}px)` }}>
          <circle className="r1" r={(MAX_KM / 111.32) * s} />
          <circle className="ping" r={5} />
          <circle className="me" r={5} />
        </g>
      )}
      {pins.map((ll, i) => {
        const [x, y] = project(ll)
        return (
          <g key={i} className="pin" style={{ transform: `translate(${x}px, ${y}px)`, animationDelay: `${i * 90 + 200}ms` }}>
            <circle r={7} />
            <text>{i + 1}</text>
          </g>
        )
      })}
    </svg>
  )
}
