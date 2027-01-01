# Actualización semanal de locales

Procedimiento que sigue cada viernes la tarea programada de Claude. Busca aperturas, menciones y cierres recientes en las guías y los aplica a `src/data/venues.json`. Al subir a `main`, Vercel publica la app.

## 1. Qué leer

Solo las fuentes de la lista original, y solo lo publicado desde la última ejecución. La fecha está en el primer `##` de `data/CHANGELOG.md`. Antes de abrir un artículo, mira si su URL ya está en `data/seen.json`: si lo está, sáltalo.

| Fuente | Dónde mirar |
| --- | --- |
| Le Fooding | lefooding.com: nuevas aperturas y guías de París |
| Paris by Mouth | parisbymouth.com: nuevos restaurantes y artículos recientes |
| Do It In Paris | doitinparis.com: novedades de restaurantes, cafés y bares |
| Time Out París | timeout.fr/paris y timeout.com/paris/en: nuevas aperturas, listas actualizadas |
| Wallpaper* | wallpaper.com: artículos de viajes sobre París |
| Monocle | monocle.com: artículos sobre París |

Si una fuente no carga, anótalo en el resumen y sigue con las demás.

## 1b. Tareas puntuales

Haz estas tareas además de la revisión normal. Cuando termines una, bórrala de esta lista en el mismo commit. Si una no se puede completar, déjala y explica en el resumen por qué.

- [ ] **Pasada completa de Le Fooding París.** Recorre todas las fichas de París en lefooding.com (restaurantes, bares, caves y commerces; las búsquedas tienen varias páginas) y compáralas con `src/data/venues.json`. Añade las que falten y encajen en los criterios de la sección 2. Incluye en `seen.json` cada ficha revisada. Si son muchas, reparte el trabajo en varias semanas: anota aquí hasta qué página llegaste.
  - Progreso (2026-12-04): restaurantes de París (`lefooding.com/recherche/restaurant/place/paris-8246`), páginas 1–25 de 25, hechas.
  - Progreso (2026-12-11): bares (`/recherche/bar/place/paris-8246`), páginas 1–5 de 5, hechas: ya estaban todos. Caves (`/recherche/cave/place/paris-8246`), páginas 1–5 de 5, hechas: añadidos los bares de vinos y caves à manger; las caves solo de venta para llevar se han dejado fuera. Pendiente: la ficha de La Cave à Michel (10e, no cargó) y la búsqueda de commerces.
  - Progreso (2026-12-18): commerces filtro coffee shop (`/recherche/commerce/place/paris-8246/coffee-shop-17032`), páginas 1–3 de 3, hechas: añadidos 29 cafés. La ficha de La Cave à Michel (`/restaurants/restaurant-la-cave-a-michel-paris-3`) sigue sin cargar. Pendiente: el resto de commerces (boulangeries, pâtisseries; las épiceries, traiteurs y crèmeries de solo venta quedan fuera).
  - Progreso (2026-12-25): commerces filtro boulangerie (`/recherche/commerce/place/paris-8246/boulangerie-14920`), páginas 1–3 de 3, hechas: añadidas 11 panaderías; Tounette y Miyam (épiceries) quedan fuera. La ficha de La Cave à Michel no se reintentó. Pendiente: pâtisseries y el resto de commerces.
  - Progreso (2027-01-01): commerces filtro pâtisserie (`/recherche/commerce/place/paris-8246/patisserie-14933`), páginas 1–2 de 2, hechas: añadidas Tapisserie (11e) y Pilo's (20e); las chocolaterías de venta (Plaq, Jacques Genin) quedan fuera. La ficha de La Cave à Michel no se reintentó. Pendiente: el resto de commerces (sin filtro de categoría).

## 2. Qué entra

- Locales dentro de París intramuros (arrondissements 1–20) que encajen en el estilo de la lista: «nuevos clásicos», cafés de especialidad, néobistrots, bares de vino natural, cócteles de autor, boulangeries reconocidas.
- Fuera: cadenas y grupos (por ejemplo Big Mamma), franquicias, locales fuera de París y aperturas que aún no han abierto.
- **Mención**: un local que ya está en la lista y aparece en un artículo nuevo. Suma 1 a `r`.
- **Cierre**: solo con confirmación explícita (Time Out «FERMÉ», «closed», «a fermé», o un artículo sobre el cierre). Ante la duda, no lo cierres.

## 3. Cómo rellenar cada local

Busca la dirección exacta en la ficha de la guía. No la saques de Google Maps. Si no aparece, deja `d` vacío.

| Campo | Valor |
| --- | --- |
| `n` | Nombre como lo escribe el local |
| `a` | Arrondissement (número) |
| `d` | Dirección: `12 rue Oberkampf`, `5 bis passage …`, `80 bd …` |
| `t` | Uno de: Restaurante, Bistró, Bistró clásico, Neobistró, Cocina de autor, Alta cocina, Brasserie, Bouillon, Street food, Pizzería, Crêperie, Café, Café-bistró, Café histórico, Néocafé, Salón de té, Panadería, Pastelería, Panadería / mercado, Mercado, Bar, Bar de vinos, Bar de cócteles, Bar de hotel, Bar-café, Rooftop, Club |
| `p` | €, €€, €€€ o €€€€ (añade ` (aprox.)` si lo estimas) |
| `w` | Una frase en español, de 60 caracteres como máximo. Muy curada y directa: el dato que lo distingue (chef, plato, sitio, año). Sin adjetivos vacíos ni punto final. Ejemplos: «1730. La pastelería más antigua de París», «Pici cacio e pepe, el motivo de la visita» |
| `wf` | La misma frase en francés, adaptada y no traducida palabra por palabra: «1730. La plus vieille pâtisserie de Paris» |
| `we` | La misma frase en inglés: «1730. Paris’s oldest pâtisserie» |
| `g` | Comida, Bebida, Café (separados por «, ») |
| `cf` | Si es Café: Para sentarse, Para llevar, Con dulces |
| `co` | Si es Comida: Francesa, Asiática, Italiana, Para compartir, Rápido / barato, Mediterránea, Latina, Vegetariana, Otras cocinas |
| `be` | Si es Bebida: Vino, Cócteles, Cerveza, Música / salir |
| `lv` | Precio por persona: Barato (menos de 15 €), Medio (15–45 €), Caro (más de 45 €) |
| `lc` | Solo cafés: Barato (menos de 10 €), Medio (10–15 €), Caro (más de 15 €) |
| `r` | 1 |

Los campos de subtipo que no correspondan van como `""`.

## 4. Aplicar

1. Escribe `changes.json` en la raíz del repo, con el formato que describe `scripts/update_venues.py`. Incluye en `seen` todas las URLs leídas, también las que no aportaron nada.
2. Ejecuta `python3 scripts/update_venues.py changes.json --dry-run` y corrige lo que salga en «No aplicado».
3. Ejecuta `python3 scripts/update_venues.py changes.json` y borra `changes.json`.
4. Haz commit en `main` con el mensaje `Actualización semanal AAAA-MM-DD: N nuevos, M cierres` y haz push.

Si no hay nada nuevo, ejecuta igualmente el paso 3 con `add`, `mention` y `close` vacíos. Así queda constancia en `data/CHANGELOG.md` y las URLs pasan a `seen.json`.
