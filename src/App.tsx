import { useEffect, useMemo, useState } from 'react'
import { ParisMap } from './ParisMap'
import { CATS, LANDMARKS, LEVELS, MIN_PER_KM, PER_PAGE, districtAt, levelOf, mapsUrl, search } from './logic'
import { LANGS, STRINGS, initialLang, saveLang, type Lang } from './i18n'
import type { CatId, Level, Screen, Venue } from './types'

const ORDER: Screen[] = ['where', 'cat', 'price', 'sub', 'res']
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

  useEffect(() => {
    document.documentElement.lang = lang
    saveLang(lang)
  }, [lang])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, page])

  const placeName = place.gps ? T.where.you : LANDMARKS[place.arr][0]
  const step = ORDER.indexOf(screen)

  function go(to: Screen) {
    const i = ORDER.indexOf(to)
    if (i <= ORDER.indexOf('cat')) {
      setPrice(null)
      setSub(null)
    }
    if (i <= ORDER.indexOf('price')) setSub(null)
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
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const me: [number, number] = [p.coords.latitude, p.coords.longitude]
        const arr = districtAt(me[0], me[1])
        if (arr == null) return setMsg(T.where.outside)
        setPlace({ point: me, arr, gps: true })
        setMsg('')
      },
      () => setMsg(T.where.noGps),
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
        <div className="screen in" key={screen + page}>
          {screen === 'where' && (
            <>
              <h1>{T.where.title}</h1>
              <p className="sub">{T.where.sub}</p>
              <div className="read">
                <div className="big" aria-live="polite">
                  {String(place.arr).padStart(2, '0')}
                </div>
                <div className="lab">
                  {T.where.arr}
                  <b>{place.gps ? T.where.you : T.where.from(placeName)}</b>
                </div>
              </div>
              <div className="map">
                <ParisMap selected={place.arr} point={place.point} arrLabel={T.arr} onPick={pick} />
              </div>
              <div className="row">
                <button className="pill ghost" onClick={locate}>
                  {T.where.gps}
                </button>
                <button className="pill" onClick={() => go('cat')}>
                  {T.where.next}
                  <i>+</i>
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
                      go('price')
                    }}
                  >
                    <b>{T.catLabel[k][0]}</b>
                    <span>{T.catLabel[k][1]}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {screen === 'price' && cat && (
            <>
              <h1>{T.price.title}</h1>
              <p className="sub">{T.price.sub(T.catLabel[cat][0])}</p>
              <div className="tiles">
                {LEVELS.map((l, i) => (
                  <button
                    key={l}
                    className={'tile price ' + PRICE_GRADIENTS[i]}
                    onClick={() => {
                      setPrice(l)
                      go('sub')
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

          {screen === 'sub' && cat && price && (
            <>
              <h1>{T.sub.title[cat]}</h1>
              <p className="sub">
                {T.catLabel[cat][0]} · {T.level[price]}
              </p>
              <div className="tiles two">
                {Object.keys(CATS[cat].subs).map((id, i) => (
                  <button
                    key={id}
                    className={'tile ' + SUB_GRADIENTS[i % SUB_GRADIENTS.length]}
                    onClick={() => {
                      setSub(id)
                      go('res')
                    }}
                  >
                    <b>{T.subs[id][0]}</b>
                    <span>{T.subs[id][1]}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {screen === 'res' && cat && price && sub && (
            <Results
              lang={lang}
              place={place}
              placeName={placeName}
              cat={cat}
              price={price}
              sub={sub}
              page={page}
              onMore={() => setPage(page + 1)}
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
  price: Level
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
  const priceText = (o: Venue) => (cat === 'cafe' && o.lc ? T.cafeShort[o.lc] : o.p.replace(' (aprox.)', ''))

  return (
    <>
      <h1>{T.res.title}</h1>
      <p className="sub">{T.res.sub(T.subs[sub][0], T.level[price], placeName)}</p>
      {filled && page === 0 && <p className="note lead">{T.res.few(exact)}</p>}
      {shown.length ? (
        <div className="res">
          {shown.map((o, i) => {
            const min = o.dist == null ? null : Math.max(1, Math.round(o.dist * MIN_PER_KM))
            const lv = levelOf(o, cat)
            return (
              <article key={o.n + o.a} className={'card ' + RES_GRADIENTS[i % RES_GRADIENTS.length]}>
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
                  {min ?? '--'}
                  <small>{o.dist == null ? T.res.inArr(T.arr(o.a)) : T.res.walk(fmtKm(o.dist))}</small>
                </div>
                {lv !== price && <span className="flag">{T.res.otherPrice(T.level[lv])}</span>}
                <p className="why" lang="es">
                  {o.w}
                </p>
                <a className="pill" href={mapsUrl(o)} target="_blank" rel="noopener noreferrer">
                  {T.res.maps}
                  <i>↗</i>
                </a>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty">{T.res.none}</div>
      )}
      {lang !== 'es' && shown.length > 0 && <p className="note">{T.res.whyNote}</p>}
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
