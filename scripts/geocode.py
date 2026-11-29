"""Coordinates for Paris addresses from the Base Adresse Nationale (BAN).

Works offline against data/ban/adresses-75.csv.gz (Paris only, Licence Ouverte).
Refresh that file from:
https://adresse.data.gouv.fr/data/ban/adresses/latest/csv/adresses-75.csv.gz

As a script it (re)computes `ll` for every venue:
    python3 scripts/geocode.py [src/data/venues.json]
"""
import csv
import gzip
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BAN = ROOT / 'data' / 'ban' / 'adresses-75.csv.gz'

ABBR = {'bd': 'boulevard', 'boul': 'boulevard', 'av': 'avenue', 'ave': 'avenue', 'pl': 'place', 'fg': 'faubourg',
        'fbg': 'faubourg', 'sq': 'square', 'imp': 'impasse', 'pas': 'passage', 'r': 'rue', 'st': 'saint',
        'ste': 'sainte', 'q': 'quai', 'gal': 'galerie', 'all': 'allee', 'chee': 'chaussee'}
STOP = {'de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'au', 'aux', 'et'}
REP = {'bis': 'b', 'ter': 't', 'quater': 'q'}
# How the guides write some streets vs. their official BAN name.
FIX = [('4 Septembre', 'Quatre Septembre'), ('N.-D.-de-Bonne-Nouvelle', 'Notre-Dame de Bonne Nouvelle'),
       ('N.-D.-de-Lorette', 'Notre-Dame de Lorette'), ('rue de Rochechouart', 'rue Marguerite de Rochechouart'),
       ('bd de Rochechouart', 'boulevard Marguerite de Rochechouart'), ('rue Rodier', 'rue Claude Rodier'),
       ('rue Crespin-du-Gast', 'rue Camille Crespin du Gast'), ('Pierre-1er', 'Pierre Ier'), ('5/7 ', '5 ')]
# Places with no street address: approximate points.
LANDMARKS = {'Grand Palais': (48.8661, 2.3125), 'Gare Saint-Lazare': (48.8763, 2.3253),
             'Gare de Lyon': (48.8448, 2.3735), 'Parc des Buttes-Chaumont': (48.8784, 2.3810),
             'allée du Canal, Parc de la Villette': (48.8915, 2.3880), 'Spring Court': (48.8708, 2.3760)}


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').replace('œ', 'oe')
    s = re.sub(r"[-'’.,()]", ' ', s)
    return ' '.join(w for w in (ABBR.get(x, x) for x in s.split()) if w not in STOP)


_streets = None


def streets():
    global _streets
    if _streets is None:
        _streets = defaultdict(list)
        with gzip.open(BAN, 'rt', encoding='utf-8') as f:
            for r in csv.DictReader(f, delimiter=';'):
                arr = int(r['code_postal'][-2:]) if r['code_postal'].startswith('750') else 0
                _streets[norm(r['nom_voie'])].append(
                    (int(r['numero'] or 0), (r['rep'] or '').lower(), float(r['lat']), float(r['lon']), arr))
    return _streets


def find_street(name):
    S = streets()
    k = norm(name)
    for cand in (k, 'rue ' + k):
        if cand in S:
            return cand
    ends = [x for x in S if x.endswith(' ' + k)]
    if len(ends) == 1:
        return ends[0]
    within = [x for x in S if k in x]
    return within[0] if len(within) == 1 else None


def geocode(address, arr):
    """Return ((lat, lon), quality). Quality: exacta, cercana, calle, aprox, sin, calle?"""
    if not address:
        return None, 'sin'
    if address in LANDMARKS:
        return LANDMARKS[address], 'aprox'
    d = address
    for a, b in FIX:
        d = d.replace(a, b)
    d = re.sub(r'\s*\(.*\)', '', re.sub(r'^face au ', '', d.split(',')[0].strip()))
    m = re.match(r'^(\d+)(?:\s*-\s*\d+)?\s*(bis|ter|quater)?\s+(.*)$', d, re.I)
    num, rep, street = (None, '', d)
    if m:
        num, rep, street = int(m.group(1)), REP.get((m.group(2) or '').lower(), ''), m.group(3)
    k = find_street(street)
    if not k:
        return None, 'calle?'
    pts = streets()[k]
    in_arr = [p for p in pts if p[4] == arr] or pts
    if num is not None:
        exact = [p for p in pts if p[0] == num and p[1] == rep] or [p for p in pts if p[0] == num]
        if exact:
            p = min(exact, key=lambda p: p[4] != arr)
            return (round(p[2], 6), round(p[3], 6)), 'exacta'
        same_side = [p for p in in_arr if p[0] % 2 == num % 2] or in_arr
        p = min(same_side, key=lambda p: abs(p[0] - num))
        return (round(p[2], 6), round(p[3], 6)), 'cercana'
    lat = sum(p[2] for p in in_arr) / len(in_arr)
    lon = sum(p[3] for p in in_arr) / len(in_arr)
    return (round(lat, 6), round(lon, 6)), 'calle'


def main():
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'src' / 'data' / 'venues.json'
    venues = json.loads(path.read_text(encoding='utf-8'))
    count = Counter()
    for v in venues:
        ll, q = geocode(v.get('d'), v['a'])
        count[q] += 1
        if ll:
            v['ll'] = list(ll)
        else:
            v.pop('ll', None)
        if q in ('calle?', 'calle', 'cercana'):
            print(f"{q:8} {v['n']} — {v.get('d')} ({v['a']})")
    path.write_text(json.dumps(venues, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(dict(count))


if __name__ == '__main__':
    main()
