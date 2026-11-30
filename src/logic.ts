import type { CatId, Level, ParisGeo, Venue } from './types'
import venuesJson from './data/venues.json'
import parisJson from './data/paris.json'

export const VENUES = venuesJson as Venue[]
export const PARIS = parisJson as unknown as ParisGeo

export const MAX_KM = 1
export const PER_PAGE = 3
/** minutes per km at an easy walking pace */
export const MIN_PER_KM = 13

/** The most recognisable spot of each arrondissement: the reference point when no GPS is used. */
export const LANDMARKS: Record<number, [string, number, number]> = {
  1: ['Palais-Royal', 48.8638, 2.337],
  2: ['Montorgueil', 48.865, 2.347],
  3: ['Haut Marais', 48.8627, 2.362],
  4: ['Le Marais', 48.8571, 2.3593],
  5: ['Panthéon', 48.8462, 2.3464],
  6: ['Saint-Germain-des-Prés', 48.854, 2.3333],
  7: ['Tour Eiffel', 48.8584, 2.2945],
  8: ['Champs-Élysées', 48.8698, 2.3076],
  9: ['Pigalle', 48.8822, 2.3378],
  10: ['Canal Saint-Martin', 48.871, 2.3655],
  11: ['Oberkampf', 48.865, 2.377],
  12: ['Bastille', 48.8532, 2.3692],
  13: ['Butte-aux-Cailles', 48.8277, 2.3505],
  14: ['Montparnasse', 48.8421, 2.3288],
  15: ['Commerce', 48.8467, 2.295],
  16: ['Trocadéro', 48.862, 2.2877],
  17: ['Batignolles', 48.8873, 2.3189],
  18: ['Montmartre', 48.8845, 2.3384],
  19: ['Buttes-Chaumont', 48.8809, 2.3828],
  20: ['Belleville', 48.8722, 2.377],
}

export interface Category {
  key: string
  field: 'cf' | 'co' | 'be'
  gradient: string
  /** subtype id → values in the data that it covers */
  subs: Record<string, string[]>
}

export const CATS: Record<CatId, Category> = {
  cafe: {
    key: 'Café',
    field: 'cf',
    gradient: 'g0',
    subs: { sit: ['Para sentarse'], takeaway: ['Para llevar'], sweet: ['Con dulces'] },
  },
  comida: {
    key: 'Comida',
    field: 'co',
    gradient: 'g1',
    subs: {
      french: ['Francesa'],
      share: ['Para compartir'],
      asian: ['Asiática'],
      italian: ['Italiana'],
      quick: ['Rápido / barato'],
      other: ['Mediterránea', 'Latina', 'Vegetariana', 'Otras cocinas'],
    },
  },
  bebida: {
    key: 'Bebida',
    field: 'be',
    gradient: 'g2',
    subs: { cocktails: ['Cócteles'], beer: ['Cerveza'], music: ['Música / salir'], wine: ['Vino'] },
  },
}

export const LEVELS: Level[] = ['Barato', 'Medio', 'Caro']

/** Cafés and beer skip the price step: they are all affordable. */
export const asksPrice = (cat: CatId | null, sub: string | null) => cat !== 'cafe' && sub !== 'beer'

export function km(a: [number, number], b: [number, number]): number {
  const R = 6371
  const r = Math.PI / 180
  const dl = (b[0] - a[0]) * r
  const dg = (b[1] - a[1]) * r
  const x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dg / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(x))
}

/** Ray casting on a [lon, lat] ring. */
export function inside(lat: number, lon: number, ring: [number, number][]): boolean {
  let c = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

export function districtAt(lat: number, lon: number): number | null {
  const hit = Object.entries(PARIS.arr).find(([, v]) => inside(lat, lon, v.r))
  return hit ? Number(hit[0]) : null
}

export const levelOf = (o: Venue, cat: CatId): Level => (cat === 'cafe' && o.lc ? o.lc : o.lv)

export interface Result extends Venue {
  dist: number | null
}

export interface Query {
  where: [number, number]
  whereArr: number
  cat: CatId
  /** null: no price step (cafés, beer) */
  price: Level | null
  sub: string
}

/**
 * Venues of the chosen category and subtype within MAX_KM of the reference point.
 * Venues with no coordinates count only when they are in the chosen arrondissement.
 * The chosen price comes first; other prices fill in when there are fewer than three.
 * With no price (cafés, beer) every venue matches and the nearest come first.
 */
export function search(q: Query): { list: Result[]; filled: boolean; exact: number } {
  const C = CATS[q.cat]
  const want = C.subs[q.sub] ?? []
  const near: Result[] = VENUES.filter(
    (o) => o.g.split(', ').includes(C.key) && want.some((w) => (o[C.field] || '').split(', ').includes(w)),
  )
    .map((o) => ({ ...o, dist: o.ll ? km(q.where, o.ll) : null }))
    .filter((o) => (o.dist != null ? o.dist <= MAX_KM : o.a === q.whereArr))

  const matches = (o: Result) => q.price == null || levelOf(o, q.cat) === q.price
  const exact = near.filter(matches).length
  const list = exact < PER_PAGE ? near : near.filter(matches)
  const dk = (o: Result) => (o.dist == null ? 0.9 : o.dist)
  list.sort(
    (a, b) =>
      Number(!matches(a)) - Number(!matches(b)) || dk(a) - dk(b) || b.r - a.r || a.n.localeCompare(b.n),
  )
  return { list, filled: exact < PER_PAGE && list.length > exact, exact }
}

export function mapsUrl(o: Venue): string {
  const q = [o.n, o.d, '750' + String(o.a).padStart(2, '0'), 'Paris'].filter(Boolean).join(' ')
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q)
}

/** Map coordinates for a [lat, lon] point. */
export function project(p: [number, number]): [number, number] {
  const P = PARIS.proj
  return [P.ox + (p[1] - P.minLo) * P.kx * P.s, P.oy + (P.maxLa - p[0]) * P.s]
}
