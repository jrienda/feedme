import { useEffect, useMemo, useState } from 'react'
import { ParisMap } from './ParisMap'
import { CountUp, RollingNumber, gradients } from './motion'
import { CATS, LANDMARKS, LEVELS, MIN_PER_KM, PER_PAGE, asksPrice, districtAt, mapsUrl, search } from './logic'
import { LANGS, STRINGS, initialLang, saveLang, type Lang } from './i18n'
import type { CatId, Level, Screen, Venue } from './types'

const FULL: Screen[] = ['where', 'cat', 'sub', 'price', 'res']
const NO_PRICE: Screen[] = ['where', 'cat', 'sub', 'res']
const SYMBOL: Record<Level, string> = { Barato: '€', Medio: '€€', Caro: '€€€' }

interface Place {
  point: [number, number]
  arr: number
  gps: boolean
}

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang)
  const T = STRINGS[lang]
  const [screen, setScreen] = useState<Screen>('where')
  const [place, setPlace] = useState<Place>(() => fromLandmark(11))
  const [cat, setCat] = useState<CatId | null>(null)
  const [price, setPrice] = useState<Level | null>(null)
  const [sub, setSub] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [msg, setMsg] = useState('')
  const [locating, setLocating] = useState(false)
  /** 1 when moving forward through the steps, -1 when going back: sets the slide direction */
  const [dir, setDir] = useState(1)

  useEffect(() => {
    document.documentElement.lang = lang
    saveLang(lang)
  }, [lang])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, page])

  const placeName = place.gps ? T.where.you : LANDMARKS[place.arr][0]
  const wide = useWide()
  /** On desktop the results are also pinned on the big map. */
  const pins = useMemo(() => {
    if (!wide || screen !== 'res' || !cat || !sub) return []
    const { list } = search({ where: place.point, whereArr: place.arr, cat, price, sub })
    return list
      .slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE)
      .flatMap((o) => (o.ll ? [o.ll] : []))
  }, [wide, screen, cat, sub, price, page, place])
  const ORDER = asksPrice(cat, sub) ? FULL : NO_PRICE
  const step = ORDER.indexOf(screen)

  function go(to: Screen) {
    if (to === 'where' || to === 'cat') setSub(null)
    if (to !== 'res') setPrice(null)
    setDir(ORDER.indexOf(to) < step ? -1 : 1)
    setPage(0)
    setScreen(to)
  }

  function pick(n: number) {
    setPlace(fromLandmark(n))
    setMsg('')
  }

  function locate() {
    if (!navigator.geolocation) return setMsg(T.where.noGps)
    setMsg(T.where.locating)
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLocating(false)
        const me: [number, number] = [p.coords.latitude, p.coords.longitude]
        const arr = districtAt(me[0], me[1])
        if (arr == null) return setMsg(T.where.outside)
        setPlace({ point: me, arr, gps: true })
        setMsg('')
      },
      () => {
        setLocating(false)
        setMsg(T.where.noGps)
      },
      { timeout: 8000, enableHighAccuracy: true },
    )
  }

  const map = (
    <ParisMap selected={place.arr} point={place.point} locating={locating} pins={pins} arrLabel={T.arr} onPick={pick} />
  )
  const support = (
    <a className="support" href="https://buymeacoffee.com/plusquecafe" target="_blank" rel="noopener noreferrer">
      <span aria-hidden="true">☕</span> {T.support}
    </a>
  )

  const app = (
    <div className="dev">
      <header className="top">
        <button className="back" aria-label={T.back} hidden={step === 0} onClick={() => go(ORDER[step - 1])}>
          ←
        </button>
        <span className="word">feedme</span>
        <label className="lang">
          <span className="sr">{T.lang}</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label={T.lang}>
            {LANGS.map((l) => (
              <option key={l} value={l}>
                {l.toUpperCase()}
              </option>
            ))}
          </select>
        </label>
      </header>

      <main>
        <div className={'screen in ' + (dir < 0 ? 'from-left' : 'from-right')} key={screen + page}>
          {screen === 'where' && (
            <>
              <h1>{T.where.title}</h1>
              <p className="sub">{T.where.sub}</p>
              <div className="read">
                <div className="big" aria-live="polite">
                  <RollingNumber value={place.arr} label={T.arr(place.arr)} />
                </div>
                <div className="lab">
                  {T.where.arr}
                  <b>{place.gps ? T.where.you : T.where.from(placeName)}</b>
                </div>
              </div>
              {!wide && <div className="map">{map}</div>}
              <div className="row">
                <button className="pill ghost" onClick={locate}>
                  {T.where.gps}
                </button>
                <button className="pill go" onClick={() => go('cat')}>
                  {T.where.next}
                  <i className="bare">
                    <Arrow />
                  </i>
                </button>
              </div>
              {msg && (
                <p className="note" role="status">
                  {msg}
                </p>
              )}
            </>
          )}

          {screen === 'cat' && (
            <>
              <h1>{T.cat.title}</h1>
              <p className="sub">{T.cat.near(placeName)}</p>
              <div className="tiles">
                {(Object.keys(CATS) as CatId[]).map((k, i) => (
                  <button
                    key={k}
                    className={'tile ' + gradients('cat', 3)[i]}
                    onClick={() => {
                      setCat(k)
                      go('sub')
                    }}
                  >
                    <b>{T.catLabel[k][0]}</b>
                    <span>{T.catLabel[k][1]}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {screen === 'price' && cat && sub && (
            <>
              <h1>{T.price.title}</h1>
              <p className="sub">{T.price.sub(T.subs[sub][0])}</p>
              <div className="tiles">
                {LEVELS.map((l, i) => (
                  <button
                    key={l}
                    className={'tile price ' + gradients('price' + cat + sub, 3)[i]}
                    onClick={() => {
                      setPrice(l)
                      go('res')
                    }}
                  >
                    <span>
                      <b>{T.level[l]}</b>
                      <span>{T.priceHint[cat === 'cafe' ? 'cafe' : 'normal'][l]}</span>
                    </span>
                    <span className="big">{SYMBOL[l]}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {screen === 'sub' && cat && (
            <>
              <h1>{T.sub.title[cat]}</h1>
              <p className="sub">{T.cat.near(placeName)}</p>
              <div className="tiles two">
                {Object.keys(CATS[cat].subs).map((id, i) => (
                  <button
                    key={id}
                    className={'tile ' + gradients('sub' + cat, 6)[i]}
                    onClick={() => {
                      setSub(id)
                      go(asksPrice(cat, id) ? 'price' : 'res')
                    }}
                  >
                    <b>{T.subs[id][0]}</b>
                    <span>{T.subs[id][1]}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {screen === 'res' && cat && sub && (
            <Results
              lang={lang}
              place={place}
              placeName={placeName}
              cat={cat}
              price={price}
              sub={sub}
              page={page}
              onMore={() => {
                setDir(1)
                setPage(page + 1)
              }}
              onRestart={() => go('cat')}
            />
          )}
        </div>
      </main>

      {!wide && (
        <footer>
          <p className="caption">{T.caption}</p>
          {support}
        </footer>
      )}
    </div>
  )

  if (!wide) return app
  return (
    <div className="desk">
      <aside className="side">
        <div className="brand">
          <p className="brand-line">
            <span className="brand-word">feedme</span> <span className="brand-city">Paris</span>
          </p>
          <p className="caption">{T.caption}</p>
        </div>
        <div className="map big-map">{map}</div>
        {support}
      </aside>
      {app}
    </div>
  )
}

/** True on screens wide enough for the two-column desktop layout. */
function useWide(): boolean {
  const q = '(min-width: 1000px)'
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setWide(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return wide
}

function fromLandmark(n: number): Place {
  const [, lat, lon] = LANDMARKS[n]
  return { point: [lat, lon], arr: n, gps: false }
}

interface ResultsProps {
  lang: Lang
  place: Place
  placeName: string
  cat: CatId
  price: Level | null
  sub: string
  page: number
  onMore: () => void
  onRestart: () => void
}

function Results({ lang, place, placeName, cat, price, sub, page, onMore, onRestart }: ResultsProps) {
  const T = STRINGS[lang]
  const { list, near } = useMemo(
    () => search({ where: place.point, whereArr: place.arr, cat, price, sub }),
    [place, cat, price, sub],
  )
  const shown = list.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE)
  const more = list.length > (page + 1) * PER_PAGE
  const fmtKm = (d: number) => d.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const why = (o: Venue) => (lang === 'fr' ? o.wf : lang === 'en' ? o.we : o.w) || o.w
  const priceText = (o: Venue) => (cat === 'cafe' && o.lc ? T.cafeShort[o.lc] : o.p.replace(' (aprox.)', ''))

  return (
    <>
      <h1>{T.res.title}</h1>
      <p className="sub">{T.res.sub(T.subs[sub][0], price ? T.level[price] : null, placeName)}</p>
      {near < PER_PAGE && list.length > near && page === 0 && <p className="note lead">{T.res.few(near)}</p>}
      {shown.length ? (
        <div className="res">
          {shown.map((o, i) => {
            const min = o.dist == null ? null : Math.max(1, Math.round(o.dist * MIN_PER_KM))
            return (
              <a
                key={o.n + o.a}
                className={'card ' + gradients(`res${cat}${sub}${price}${page}`, PER_PAGE)[i]}
                href={mapsUrl(o)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${o.n}, ${T.res.maps}`}
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="hd">
                  <div>
                    <div className="k">
                      {T.types[o.t] ?? o.t} · {priceText(o)}
                    </div>
                    <h2>{o.n}</h2>
                  </div>
                  <div className="ring">
                    {T.arr(o.a)}
                    <small>arr.</small>
                  </div>
                </div>
                <div className="big">
                  {min == null ? '--' : <CountUp to={min} delay={i * 70 + 150} />}
                  <small>{o.dist == null ? T.res.inArr(T.arr(o.a)) : T.res.walk(fmtKm(o.dist))}</small>
                </div>
                <p className="why">{why(o)}</p>
                <span className="out" aria-hidden="true">
                  <Arrow up />
                </span>
              </a>
            )
          })}
        </div>
      ) : (
        <div className="empty">{T.res.none}</div>
      )}
      <div className="row">
        {more && (
          <button className="pill more" onClick={onMore}>
            <i className="bare">
              <Again />
            </i>
            {T.res.more}
          </button>
        )}
        <button className="pill ghost" onClick={onRestart}>
          {T.res.restart}
        </button>
      </div>
    </>
  )
}

function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className={up ? 'up' : undefined}>
      <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Circular arrow: another round of suggestions. */
function Again() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v4.5h-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
