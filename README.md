# feedme

Recomendaciones de cafés, comida y bares en París a menos de 1 km a pie.

El flujo tiene cinco pasos: ubicación (arrondissement o GPS) → café / comida / bebida → precio → tipo → 3 sugerencias andando. Si eliges un arrondissement, el punto de referencia es su lugar más conocido (12e → Bastille, 18e → Montmartre).

La app es una web instalable (PWA) hecha con React, Vite y TypeScript, y funciona en español, francés e inglés.

## Desarrollo

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # genera dist/
npm run typecheck
```

Hace falta Node 20.19 o superior.

## Publicar en Vercel

1. En vercel.com, **Add New → Project** e importa `jrienda/feedme`.
2. Vercel detecta Vite solo: build `npm run build`, output `dist`. No hay que tocar nada.
3. Cada push a `main` se despliega automáticamente.

En Netlify es igual: build `npm run build`, publish directory `dist`.

En el móvil, abre la URL y elige **Añadir a pantalla de inicio**: se abre a pantalla completa, como una app.

## Datos

| Archivo | Qué es |
| --- | --- |
| `src/data/venues.json` | Los locales, exportados de la tabla "Locales" (974 activos). |
| `src/data/paris.json` | Contornos de los 20 arrondissements dentro del Périphérique, el Sena y la proyección del mapa. |

Campos de cada local: `n` nombre, `a` arrondissement, `d` dirección, `t` tipo, `p` precio mostrado, `w` por qué es conocido, `g` categorías, `cf` / `co` / `be` subtipos de café, comida y bebida, `lv` nivel de precio, `lc` nivel de precio de café, `r` número de fuentes, `ll` coordenadas [lat, lon].

### Coordenadas

Las coordenadas salen de la [Base Adresse Nationale](https://adresse.data.gouv.fr), la base oficial de direcciones de Francia (licencia abierta). Para recalcularlas tras añadir o cambiar direcciones:

```bash
curl -LO https://adresse.data.gouv.fr/data/ban/adresses/latest/csv/adresses-75.csv.gz
python3 scripts/geocode.py adresses-75.csv.gz src/data/venues.json
```

Los locales sin coordenadas solo aparecen cuando se elige su mismo arrondissement.

## Pendiente

- El texto "por qué es conocido" solo está en español. En francés e inglés se muestra en español con un aviso.
- 57 locales no tienen dirección y, por tanto, tampoco coordenadas.
