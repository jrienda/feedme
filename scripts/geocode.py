# Adds coordinates (ll) to src/data/venues.json from the Base Adresse Nationale.
# Usage: python3 scripts/geocode.py adresses-75.csv.gz src/data/venues.json
# Download: https://adresse.data.gouv.fr/data/ban/adresses/latest/csv/adresses-75.csv.gz
import csv,gzip,json,re,unicodedata,sys
from collections import defaultdict
def norm(s):
    s=unicodedata.normalize('NFD',s.lower());s=''.join(c for c in s if unicodedata.category(c)!='Mn')
    s=s.replace('œ','oe').replace('’',"'")
    s=re.sub(r"[-'’.,()]"," ",s)
    s=' '.join(s.split())
    rep={'bd':'boulevard','boul':'boulevard','av':'avenue','ave':'avenue','pl':'place','fg':'faubourg','fbg':'faubourg','sq':'square','imp':'impasse','pas':'passage','r':'rue','st':'saint','ste':'sainte','q':'quai','cour':'cour','gal':'galerie','all':'allee','chee':'chaussee'}
    w=[rep.get(x,x) for x in s.split()]
    stop={'de','du','des','la','le','les','l','d','au','aux','et'}
    return ' '.join(x for x in w if x not in stop)
B=defaultdict(list);S=defaultdict(list)
with gzip.open(sys.argv[1],'rt',encoding='utf-8') as f:
    for r in csv.DictReader(f,delimiter=';'):
        k=norm(r['nom_voie']);arr=int(r['code_postal'][-2:]) if r['code_postal'].startswith('750') else 0
        rec=(int(r['numero'] or 0),(r['rep'] or '').lower(),float(r['lat']),float(r['lon']),arr)
        S[k].append(rec)
keys=list(S)
def find_street(st):
    k=norm(st)
    if k in S: return k
    # try prefix types
    for t in ['rue ','']:
        if t+k in S: return t+k
    # contains match
    c=[x for x in keys if x.endswith(' '+k) or x==k]
    if len(c)==1: return c[0]
    c=[x for x in keys if k in x]
    if len(c)==1: return c[0]
    return None
REP={'bis':'b','ter':'t','quater':'q'}
FIX=[('4 Septembre','Quatre Septembre'),('N.-D.-de-Bonne-Nouvelle','Notre-Dame de Bonne Nouvelle'),('N.-D.-de-Lorette','Notre-Dame de Lorette'),('rue de Rochechouart','rue Marguerite de Rochechouart'),('bd de Rochechouart','boulevard Marguerite de Rochechouart'),('rue Rodier','rue Claude Rodier'),('rue Crespin-du-Gast','rue Camille Crespin du Gast'),('Pierre-1er','Pierre Ier'),('5/7 ','5 ')]
LM={'Grand Palais':(48.8661,2.3125),'Gare Saint-Lazare':(48.8763,2.3253),'Gare de Lyon':(48.8448,2.3735),'Parc des Buttes-Chaumont':(48.8784,2.3810),'allée du Canal, Parc de la Villette':(48.8915,2.3880),'Spring Court':(48.8708,2.3760)}
def geo(d,arr):
    if not d: return None,'sin'
    if d in LM: return LM[d],'aprox'
    for a,b in FIX: d=d.replace(a,b)
    d=d.split(',')[0].strip()
    d=re.sub(r'^face au ','',d)
    d=re.sub(r'\s*\(.*\)','',d)
    m=re.match(r'^(\d+)(?:\s*-\s*\d+)?\s*(bis|ter|quater)?\s+(.*)$',d,re.I)
    num=None;rp='';st=d
    if m: num=int(m.group(1));rp=REP.get((m.group(2) or '').lower(),'');st=m.group(3)
    k=find_street(st)
    if not k: return None,'calle?'
    pts=S[k]
    inarr=[p for p in pts if p[4]==arr] or pts
    if num is not None:
        ex=[p for p in pts if p[0]==num and p[1]==rp] or [p for p in pts if p[0]==num]
        if ex:
            p=min(ex,key=lambda p:p[4]!=arr);return (round(p[2],6),round(p[3],6)),'exacta'
        par=[p for p in inarr if p[0]%2==num%2] or inarr
        p=min(par,key=lambda p:abs(p[0]-num));return (round(p[2],6),round(p[3],6)),'cercana'
    la=sum(p[2] for p in inarr)/len(inarr);lo=sum(p[3] for p in inarr)/len(inarr)
    return (round(la,6),round(lo,6)),'calle'
D=json.load(open(sys.argv[2]))
from collections import Counter;cnt=Counter();bad=[]
for r in D:
    ll,q=geo(r.get('d'),r['a']);cnt[q]+=1
    if ll: r['ll']=list(ll)
    else: r.pop('ll',None); 
    if q in('calle?','calle','cercana'): bad.append((q,r['n'],r.get('d'),r['a']))
json.dump(D,open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))
print(cnt)
for b in bad: print(b)
