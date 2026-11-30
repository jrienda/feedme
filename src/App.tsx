import { useEffect, useMemo, useState } from 'react'
import { ParisMap } from './ParisMap'
import { CountUp, RollingNumber } from './motion'
import { CATS, LANDMARKS, LEVELS, MIN_PER_KM, PER_PAGE, asksPrice, districtAt, levelOf, mapsUrl, search } from './logic'
import { LANGS, STRINGS, initialLang, saveLang, type Lang } from './i18n'
import type { CatId, Level, Screen, Venue } from './types'

const FULL: Screen[] = ['where', 'cat', 'sub', 'price', 'res']
const NO_PRICE: Screen[] = ['where', 'cat', 'sub', 'res']
const SUB_GRADIENTS = ['g5', 'g1', 'g2', 'g3', 'g4', 'g0']
const RES_GRADIENTS = ['g4', 'g5', 'g2', 'g3']
const PRICE_GRADIENTS = ['g5', 'g1', 'g3']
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

  return (
    <div className="dev">
      <header className="top">
        <button className="back" aria-label={T.back} hidden={step === 0} onClick={() => go(ORDER[step - 1])}>
          ←
        </button>
        <span className="word">feedme</span>
        <nav className="steps" aria-label="Steps">
          {ORDER.map((s, j) => (
            <button
              key={s}
              className={j < step ? 'done' : j === step ? 'now' : ''}
              disabled={j >= step}
              aria-label={T.step(j + 1) + (j < step ? `, ${T.stepBack}` : '')}
              onClick={() => go(s)}
            >
              {j + 1}
            </button>
          ))}
        </nav>
      </header>

      <main>
        <div className={'screen in ' + (dir < 0 ? 'back' : 'fwd')} key={screen + page}>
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
              <div className="map">
                <ParisMap selected={place.arr} point={place.point} locating={locating} arrLabel={T.arr} onPick={pick} />
              </div>
              <div className="row">
                <button className="pill ghost" onClick={locate}>
                  {T.where.gps}
                </button>
                <button className="pill go" onClick={() => go('cat')}>
                  {T.where.next}
                  <i>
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
                {(Object.keys(CATS) as CatId[]).map((k) => (
                  <button
                    key={k}
                    className={'tile ' + CATS[k].gradient}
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
                    className={'tile price ' + PRICE_GRADIENTS[i]}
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
                    className={'tile ' + SUB_GRADIENTS[i % SUB_GRADIENTS.length]}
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

      <footer>
        <span>{T.foot}</span>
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
      </footer>
    </div>
  )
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
  const { list, filled, exact } = useMemo(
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
      {filled && page === 0 && <p className="note lead">{T.res.few(exact)}</p>}
      {shown.length ? (
        <div className="res">
          {shown.map((o, i) => {
            const min = o.dist == null ? null : Math.max(1, Math.round(o.dist * MIN_PER_KM))
            const lv = levelOf(o, cat)
            return (
              <a
                key={o.n + o.a}
                className={'card ' + RES_GRADIENTS[i % RES_GRADIENTS.length]}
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
                {price && lv !== price && <span className="flag">{T.res.otherPrice(T.level[lv])}</span>}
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
          <button className="pill" onClick={onMore}>
            {T.res.more}
            <i>+</i>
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
