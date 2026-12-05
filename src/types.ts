export type Level = 'Barato' | 'Medio' | 'Caro'

/** One venue, as exported from the "Locales" sheet (see scripts/README.md). */
export interface Venue {
  /** name */
  n: string
  /** arrondissement 1–20 */
  a: number
  /** street address */
  d?: string
  /** establishment type (Spanish label, translated in i18n.ts) */
  t: string
  /** price as shown, e.g. "€€" or "€€ (aprox.)" */
  p: string
  /** one-line description: Spanish, French, English */
  w: string
  wf: string
  we: string
  /** categories it belongs to, comma separated: Café, Comida, Bebida */
  g: string
  /** café subtypes */
  cf: string
  /** food subtypes */
  co: string
  /** drink subtypes */
  be: string
  /** price level for food and drinks */
  lv: Level
  /** café price level (under 10 €, 10–15 €, over 15 €) */
  lc?: Level
  /** number of sources that mention it, used to rank */
  r: number
  /** favourite: shown first when the person starts from this venue's own arrondissement */
  top?: boolean
  /** [lat, lon] from the Base Adresse Nationale */
  ll?: [number, number]
}

export interface District {
  /** anchor [lat, lon] */
  c: [number, number]
  /** outline ring as [lon, lat] pairs, for point-in-polygon */
  r: [number, number][]
  /** SVG path in map coordinates */
  o: string
  /** label position in map coordinates */
  l: [number, number]
}

export interface Projection {
  W: number
  H: number
  ox: number
  oy: number
  minLo: number
  maxLa: number
  kx: number
  s: number
}

export interface ParisGeo {
  arr: Record<string, District>
  seine: string[]
  proj: Projection
}

export type CatId = 'cafe' | 'comida' | 'bebida'
export type Screen = 'where' | 'cat' | 'price' | 'sub' | 'res'
