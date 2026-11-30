"""Apply one week's findings to src/data/venues.json.

    python3 scripts/update_venues.py changes.json [--dry-run]

changes.json:
{
  "week": "2026-12-04",
  "add":     [ {venue fields…, "source": "Le Fooding", "url": "https://…"} ],
  "mention": [ {"n": "Name", "a": 11, "source": "Time Out", "url": "https://…"} ],
  "close":   [ {"n": "Name", "a": 11, "source": "Time Out", "url": "https://…"} ],
  "seen":    [ "https://… every article read this week" ]
}

Venue fields are those of src/types.ts (n, a, d, t, p, w, wf, we, g, cf, co, be, lv, lc, r);
the vocabularies allowed are the ones already used in venues.json.
New venues are geocoded offline against the BAN. Closed venues move to
data/closed.json. Every change is logged in data/CHANGELOG.md, and article
URLs go to data/seen.json so the next run skips them.
"""
import json
import re
import sys
import unicodedata
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from geocode import geocode  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
VENUES = ROOT / 'src' / 'data' / 'venues.json'
CLOSED = ROOT / 'data' / 'closed.json'
SEEN = ROOT / 'data' / 'seen.json'
LOG = ROOT / 'data' / 'CHANGELOG.md'

FIELDS = ['n', 'a', 'd', 't', 'p', 'w', 'wf', 'we', 'g', 'cf', 'co', 'be', 'lv', 'r']
LEVELS = {'Barato', 'Medio', 'Caro'}


def key(name, arr):
    s = unicodedata.normalize('NFD', name.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = re.sub(r'^(le|la|les|l)\s+|[^a-z0-9]', '', s)
    return f'{s}|{arr}'


def load(path, default):
    return json.loads(path.read_text(encoding='utf-8')) if path.exists() else default


def vocab(venues):
    v = {f: set() for f in ('t', 'g', 'cf', 'co', 'be')}
    for o in venues:
        v['t'].add(o['t'])
        for f in ('g', 'cf', 'co', 'be'):
            v[f].update(x for x in (o.get(f) or '').split(', ') if x)
    return v


def check(o, V):
    errs = [f'falta {f}' for f in FIELDS if f not in o]
    if errs:
        return errs
    if not (isinstance(o['a'], int) and 1 <= o['a'] <= 20):
        errs.append('a debe ser 1–20')
    if o['t'] not in V['t']:
        errs.append(f"tipo desconocido: {o['t']} (usa uno de {sorted(V['t'])})")
    for f in ('g', 'cf', 'co', 'be'):
        bad = [x for x in (o[f] or '').split(', ') if x and x not in V[f]]
        if bad:
            errs.append(f'{f} desconocido: {bad}')
    if o['lv'] not in LEVELS:
        errs.append('lv debe ser Barato, Medio o Caro')
    if 'Café' in o['g'].split(', ') and o.get('lc') not in LEVELS:
        errs.append('un café necesita lc (Barato <10 €, Medio 10–15 €, Caro >15 €)')
    for f, col in (('cf', 'Café'), ('co', 'Comida'), ('be', 'Bebida')):
        if (col in o['g'].split(', ')) != bool(o[f]):
            errs.append(f'{f} debe tener valor si y solo si g incluye {col}')
    for f in ('w', 'wf', 'we'):
        if len(o[f]) > 60:
            errs.append(f'{f} demasiado largo (máx. 60 caracteres)')
    return errs


def main():
    dry = '--dry-run' in sys.argv
    changes = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
    week = changes.get('week') or date.today().isoformat()
    venues = load(VENUES, [])
    closed = load(CLOSED, [])
    seen = load(SEEN, {})
    V = vocab(venues)
    index = {key(o['n'], o['a']): o for o in venues}
    log, problems = [], []

    for o in changes.get('add', []):
        src = (o.pop('source', ''), o.pop('url', ''))
        k = key(o['n'], o['a'])
        if k in index:
            index[k]['r'] = index[k].get('r', 1) + 1
            log.append(f"- Ya estaba, +1 fuente: **{o['n']}** ({o['a']}e) · [{src[0]}]({src[1]})")
            continue
        errs = check(o, V)
        if errs:
            problems.append(f"{o.get('n')}: " + '; '.join(errs))
            continue
        ll, q = geocode(o.get('d'), o['a'])
        if ll:
            o['ll'] = list(ll)
        venues.append(o)
        index[k] = o
        where = o.get('d') or 'sin dirección'
        log.append(f"- Nuevo: **{o['n']}** ({o['a']}e, {where}, coordenadas: {q}) · {o['t']} · [{src[0]}]({src[1]})")

    for m in changes.get('mention', []):
        o = index.get(key(m['n'], m['a']))
        if o:
            o['r'] = o.get('r', 1) + 1
            log.append(f"- Nueva mención: **{o['n']}** ({o['a']}e) · [{m.get('source', '')}]({m.get('url', '')})")
        else:
            problems.append(f"mención de un local que no está en la lista: {m['n']} ({m['a']}e)")

    for c in changes.get('close', []):
        o = index.pop(key(c['n'], c['a']), None)
        if not o:
            problems.append(f"cierre de un local que no está en la lista: {c['n']} ({c['a']}e)")
            continue
        venues.remove(o)
        closed.append({**o, 'closed': week, 'source': c.get('source', ''), 'url': c.get('url', '')})
        log.append(f"- Cerrado: **{o['n']}** ({o['a']}e) · [{c.get('source', '')}]({c.get('url', '')})")

    for u in changes.get('seen', []):
        seen.setdefault(u, week)

    print('\n'.join(log) or 'Sin cambios.')
    if problems:
        print('\nNo aplicado:\n- ' + '\n- '.join(problems))
    if dry:
        return
    VENUES.write_text(json.dumps(venues, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    CLOSED.parent.mkdir(parents=True, exist_ok=True)
    CLOSED.write_text(json.dumps(closed, ensure_ascii=False, indent=1), encoding='utf-8')
    SEEN.write_text(json.dumps(seen, ensure_ascii=False, indent=1, sort_keys=True), encoding='utf-8')
    body = '\n'.join(log) if log else '- Sin cambios.'
    if problems:
        body += '\n\nNo aplicado:\n- ' + '\n- '.join(problems)
    old = LOG.read_text(encoding='utf-8') if LOG.exists() else '# Cambios semanales\n'
    head, _, rest = old.partition('\n')
    LOG.write_text(f'{head}\n\n## {week} · {len(venues)} locales\n\n{body}\n{rest}', encoding='utf-8')


if __name__ == '__main__':
    main()
