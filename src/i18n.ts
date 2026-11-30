import type { CatId, Level } from './types'

export type Lang = 'es' | 'fr' | 'en'
export const LANGS: Lang[] = ['es', 'fr', 'en']

interface Strings {
  back: string
  step: (n: number) => string
  stepBack: string
  lang: string
  where: { title: string; sub: string; arr: string; pick: string; from: (s: string) => string; you: string; gps: string; next: string; locating: string; noGps: string; outside: string }
  cat: { title: string; near: (s: string) => string }
  catLabel: Record<CatId, [string, string]>
  price: { title: string; sub: (cat: string) => string }
  level: Record<Level, string>
  priceHint: Record<'normal' | 'cafe', Record<Level, string>>
  cafeShort: Record<Level, string>
  sub: { title: Record<CatId, string> }
  subs: Record<string, [string, string]>
  res: {
    title: string
    sub: (sub: string, price: string | null, where: string) => string
    few: (n: number) => string
    min: string
    walk: (km: string) => string
    inArr: (a: string) => string
    otherPrice: (l: string) => string
    maps: string
    none: string
    more: string
    restart: string
  }
  foot: string
  caption: string
  loading: string
  arr: (n: number) => string
  types: Record<string, string>
}

const ES: Strings = {
  back: 'Atrás',
  step: (n) => `Paso ${n}`,
  stepBack: 'volver',
  lang: 'Idioma',
  where: {
    title: '¿Dónde estás?',
    sub: 'Toca tu distrito o usa tu ubicación.',
    arr: 'arrondissement',
    pick: 'elige uno',
    from: (s) => `desde ${s}`,
    you: 'tu ubicación',
    gps: 'Usar mi ubicación',
    next: 'Encuéntrame un sitio',
    locating: 'Buscando tu ubicación…',
    noGps: 'No se pudo leer tu ubicación. Elige tu distrito en el mapa.',
    outside: 'Pareces estar fuera de París. Elige un distrito en el mapa.',
  },
  cat: { title: '¿Qué te apetece?', near: (s) => `Cerca de ${s}.` },
  catLabel: {
    cafe: ['Café', 'Especialidad, pastelería, para llevar'],
    comida: ['Comida', 'Bistrós, cocina de autor, mesas para compartir'],
    bebida: ['Bebida', 'Vino natural, cócteles, cerveza, música'],
  },
  price: { title: '¿Cuánto quieres gastar?', sub: (c) => `${c}, por persona.` },
  level: { Barato: 'Barato', Medio: 'Medio', Caro: 'Caro' },
  priceHint: {
    normal: { Barato: 'Menos de 15 €', Medio: '15 – 45 €', Caro: 'Más de 45 €' },
    cafe: { Barato: 'Hasta 10 €', Medio: '10 – 15 €', Caro: 'Más de 15 €' },
  },
  cafeShort: { Barato: 'hasta 10 €', Medio: '10–15 €', Caro: '+15 €' },
  sub: { title: { cafe: '¿Qué tipo de café?', comida: '¿Qué cocina?', bebida: '¿Qué plan?' } },
  subs: {
    sit: ['Para sentarse', 'Mesa, calma, quedarse un rato'],
    takeaway: ['Para llevar', 'Rápido y bueno, de camino'],
    sweet: ['Con dulces', 'Con pastelería o bollería'],
    french: ['Francesa', 'Bistró, néobistrot, mercado'],
    share: ['Tapas', 'Para compartir, barra'],
    asian: ['Oriental', 'Japonesa, china, coreana…'],
    italian: ['Italiana', 'Pasta, pizza, trattoria'],
    quick: ['Rápida', 'Barato y al paso'],
    other: ['Otras', 'Mediterránea, latina, veggie'],
    cocktails: ['Cócteles', 'Barras de autor, speakeasies'],
    beer: ['Cerveza', 'Bares relajados'],
    music: ['Música', 'Para salir, DJ o directo'],
    wine: ['Vino', 'Vino natural'],
  },
  res: {
    title: 'Tres para ti',
    sub: (s, p, w) => [s, p, `a pie desde ${w}`].filter(Boolean).join(' · '),
    few: (n) => (n === 0 ? 'Ningún sitio a pie con este precio; te enseñamos otros.' : `Solo ${n} a pie con este precio; completamos con otros.`),
    min: 'min',
    walk: (k) => `min andando · ${k} km`,
    inArr: (a) => `min · en el ${a}`,
    otherPrice: (l) => `Precio ${l.toLowerCase()}`,
    maps: 'abrir en Google Maps',
    none: 'Nada a menos de 1 km con esos filtros. Prueba otro tipo u otro punto.',
    more: 'Otras 3',
    restart: 'Empezar de nuevo',
  },
  foot: 'Máximo 1 km a pie',
  caption: '¿Tienes hambre? Déjalo en nuestras manos. Curado por diseñadores y artistas.',
  loading: 'Cargando…',
  arr: (n) => (n === 1 ? '1er' : `${n}e`),
  types: {},
}

const FR: Strings = {
  back: 'Retour',
  step: (n) => `Étape ${n}`,
  stepBack: 'revenir',
  lang: 'Langue',
  where: {
    title: 'Où êtes-vous ?',
    sub: 'Touchez votre arrondissement ou utilisez votre position.',
    arr: 'arrondissement',
    pick: 'choisissez-en un',
    from: (s) => `depuis ${s}`,
    you: 'votre position',
    gps: 'Utiliser ma position',
    next: 'Trouve-moi une adresse',
    locating: 'Recherche de votre position…',
    noGps: 'Impossible de lire votre position. Choisissez votre arrondissement sur la carte.',
    outside: 'Vous semblez être hors de Paris. Choisissez un arrondissement sur la carte.',
  },
  cat: { title: 'Vous avez envie de quoi ?', near: (s) => `Près de ${s}.` },
  catLabel: {
    cafe: ['Café', 'De spécialité, pâtisserie, à emporter'],
    comida: ['Manger', 'Bistrots, cuisine d’auteur, à partager'],
    bebida: ['Boire', 'Vin nature, cocktails, bière, musique'],
  },
  price: { title: 'Quel budget ?', sub: (c) => `${c}, par personne.` },
  level: { Barato: 'Petit prix', Medio: 'Moyen', Caro: 'Cher' },
  priceHint: {
    normal: { Barato: 'Moins de 15 €', Medio: '15 – 45 €', Caro: 'Plus de 45 €' },
    cafe: { Barato: 'Jusqu’à 10 €', Medio: '10 – 15 €', Caro: 'Plus de 15 €' },
  },
  cafeShort: { Barato: 'jusqu’à 10 €', Medio: '10–15 €', Caro: '+15 €' },
  sub: { title: { cafe: 'Quel genre de café ?', comida: 'Quelle cuisine ?', bebida: 'Quel programme ?' } },
  subs: {
    sit: ['Sur place', 'Une table, du calme, prendre son temps'],
    takeaway: ['À emporter', 'Rapide et bon, en chemin'],
    sweet: ['Gourmand', 'Avec pâtisserie ou viennoiserie'],
    french: ['Française', 'Bistrot, néobistrot, marché'],
    share: ['À partager', 'Petites assiettes, comptoir'],
    asian: ['Asiatique', 'Japonaise, chinoise, coréenne…'],
    italian: ['Italienne', 'Pâtes, pizza, trattoria'],
    quick: ['Sur le pouce', 'Pas cher et rapide'],
    other: ['Autres', 'Méditerranéenne, latino, veggie'],
    cocktails: ['Cocktails', 'Bars d’auteur, speakeasies'],
    beer: ['Bière', 'Bars détendus'],
    music: ['Musique', 'Pour sortir, DJ ou live'],
    wine: ['Vin', 'Vin nature'],
  },
  res: {
    title: 'Trois pour vous',
    sub: (s, p, w) => [s, p, `à pied depuis ${w}`].filter(Boolean).join(' · '),
    few: (n) => (n === 0 ? 'Aucune adresse à pied à ce prix ; voici d’autres options.' : `Seulement ${n} à pied à ce prix ; on complète avec d’autres.`),
    min: 'min',
    walk: (k) => `min à pied · ${k} km`,
    inArr: (a) => `min · dans le ${a}`,
    otherPrice: (l) => `Prix : ${l.toLowerCase()}`,
    maps: 'ouvrir dans Google Maps',
    none: 'Rien à moins d’1 km avec ces filtres. Essayez un autre type ou un autre point.',
    more: '3 autres',
    restart: 'Recommencer',
  },
  foot: '1 km à pied maximum',
  caption: 'Une petite faim ? Laissez-nous faire. Sélection signée par des designers et des artistes.',
  loading: 'Chargement…',
  arr: (n) => (n === 1 ? '1er' : `${n}e`),
  types: {
    Neobistró: 'Néobistrot',
    'Bar de cócteles': 'Bar à cocktails',
    'Bistró clásico': 'Bistrot classique',
    Restaurante: 'Restaurant',
    Brasserie: 'Brasserie',
    'Alta cocina': 'Gastronomique',
    'Bar de vinos': 'Bar à vin',
    Bar: 'Bar',
    'Salón de té': 'Salon de thé',
    Café: 'Café',
    Bistró: 'Bistrot',
    Rooftop: 'Rooftop',
    'Café histórico': 'Café historique',
    'Street food': 'Street food',
    'Cocina de autor': 'Cuisine d’auteur',
    Panadería: 'Boulangerie',
    Crêperie: 'Crêperie',
    Pizzería: 'Pizzeria',
    Club: 'Club',
    'Panadería / mercado': 'Boulangerie / marché',
    'Bar de hotel': 'Bar d’hôtel',
    Bouillon: 'Bouillon',
    'Café-bistró': 'Café-bistrot',
    Mercado: 'Marché',
    Pastelería: 'Pâtisserie',
    Néocafé: 'Néocafé',
    'Bar-café': 'Bar-café',
  },
}

const EN: Strings = {
  back: 'Back',
  step: (n) => `Step ${n}`,
  stepBack: 'go back',
  lang: 'Language',
  where: {
    title: 'Where are you?',
    sub: 'Tap your district or use your location.',
    arr: 'arrondissement',
    pick: 'pick one',
    from: (s) => `from ${s}`,
    you: 'your location',
    gps: 'Use my location',
    next: 'Find me a place',
    locating: 'Finding your location…',
    noGps: 'Couldn’t read your location. Pick your district on the map.',
    outside: 'You seem to be outside Paris. Pick a district on the map.',
  },
  cat: { title: 'What are you in the mood for?', near: (s) => `Near ${s}.` },
  catLabel: {
    cafe: ['Coffee', 'Specialty, pastries, to go'],
    comida: ['Food', 'Bistros, chef-driven, sharing plates'],
    bebida: ['Drinks', 'Natural wine, cocktails, beer, music'],
  },
  price: { title: 'How much do you want to spend?', sub: (c) => `${c}, per person.` },
  level: { Barato: 'Cheap', Medio: 'Mid', Caro: 'Splurge' },
  priceHint: {
    normal: { Barato: 'Under €15', Medio: '€15 – 45', Caro: 'Over €45' },
    cafe: { Barato: 'Up to €10', Medio: '€10 – 15', Caro: 'Over €15' },
  },
  cafeShort: { Barato: 'up to €10', Medio: '€10–15', Caro: '€15+' },
  sub: { title: { cafe: 'What kind of coffee?', comida: 'What cuisine?', bebida: 'What’s the plan?' } },
  subs: {
    sit: ['Sit down', 'A table, some calm, stay a while'],
    takeaway: ['To go', 'Quick and good, on the way'],
    sweet: ['Something sweet', 'With pastries'],
    french: ['French', 'Bistro, neo-bistro, market'],
    share: ['Small plates', 'To share, at the bar'],
    asian: ['Asian', 'Japanese, Chinese, Korean…'],
    italian: ['Italian', 'Pasta, pizza, trattoria'],
    quick: ['Quick bite', 'Cheap and fast'],
    other: ['Other', 'Mediterranean, Latin, veggie'],
    cocktails: ['Cocktails', 'Craft bars, speakeasies'],
    beer: ['Beer', 'Laid-back bars'],
    music: ['Music', 'Going out, DJs or live'],
    wine: ['Wine', 'Natural wine'],
  },
  res: {
    title: 'Three for you',
    sub: (s, p, w) => [s, p, `walking from ${w}`].filter(Boolean).join(' · '),
    few: (n) => (n === 0 ? 'Nothing within walking distance at this price; here are other options.' : `Only ${n} within walking distance at this price; we filled in with others.`),
    min: 'min',
    walk: (k) => `min walk · ${k} km`,
    inArr: (a) => `min · in the ${a}`,
    otherPrice: (l) => `Price: ${l.toLowerCase()}`,
    maps: 'open in Google Maps',
    none: 'Nothing within 1 km with these filters. Try another type or another spot.',
    more: '3 more',
    restart: 'Start over',
  },
  foot: '1 km walk at most',
  caption: 'Hungry? Leave it to us. Curated by designers and artists.',
  loading: 'Loading…',
  arr: (n) => (n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`),
  types: {
    Neobistró: 'Neo-bistro',
    'Bar de cócteles': 'Cocktail bar',
    'Bistró clásico': 'Classic bistro',
    Restaurante: 'Restaurant',
    Brasserie: 'Brasserie',
    'Alta cocina': 'Fine dining',
    'Bar de vinos': 'Wine bar',
    Bar: 'Bar',
    'Salón de té': 'Tea room',
    Café: 'Café',
    Bistró: 'Bistro',
    Rooftop: 'Rooftop',
    'Café histórico': 'Historic café',
    'Street food': 'Street food',
    'Cocina de autor': 'Chef-driven',
    Panadería: 'Bakery',
    Crêperie: 'Crêperie',
    Pizzería: 'Pizzeria',
    Club: 'Club',
    'Panadería / mercado': 'Bakery / market',
    'Bar de hotel': 'Hotel bar',
    Bouillon: 'Bouillon',
    'Café-bistró': 'Café-bistro',
    Mercado: 'Market',
    Pastelería: 'Pastry shop',
    Néocafé: 'Néocafé',
    'Bar-café': 'Bar-café',
  },
}

export const STRINGS: Record<Lang, Strings> = { es: ES, fr: FR, en: EN }

export function initialLang(): Lang {
  try {
    const saved = localStorage.getItem('feedme.lang')
    if (saved && (LANGS as string[]).includes(saved)) return saved as Lang
  } catch {
    /* storage unavailable */
  }
  const nav = (navigator.language || 'es').slice(0, 2)
  return (LANGS as string[]).includes(nav) ? (nav as Lang) : 'es'
}

export function saveLang(l: Lang) {
  try {
    localStorage.setItem('feedme.lang', l)
  } catch {
    /* storage unavailable */
  }
}
