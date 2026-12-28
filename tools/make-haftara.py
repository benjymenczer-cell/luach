# Builds x/haftara.json (which haftarah on each Shabbos / Yom Tov) and x/hft/<id>.json (text, JPS 1917, Rashi, Metzudas David).
# Inputs: /tmp/hl/haft.json from Hebcal (@hebcal/leyning, diaspora) and Sefaria export files in /tmp/hft. Run: python3 tools/make-haftara.py
import json,re,os
H=json.load(open('/tmp/hl/haft.json'))
def load(t,vt):
    f='/tmp/hft/'+(t+'|'+vt).replace(' ','_').replace('/','_')+'.json'
    return json.load(open(f))['text'] if os.path.exists(f) else None
HE={'Amos':'עמוס','Ezekiel':'יחזקאל','Habakkuk':'חבקוק','Hosea':'הושע','I Kings':'מלכים א','I Samuel':'שמואל א','II Kings':'מלכים ב','II Samuel':'שמואל ב','Isaiah':'ישעיה','Jeremiah':'ירמיה','Joel':'יואל','Joshua':'יהושע','Judges':'שופטים','Malachi':'מלאכי','Micah':'מיכה','Obadiah':'עובדיה','Zechariah':'זכריה'}
def gem(n):
    o=''
    for v,l in [(400,'ת'),(300,'ש'),(200,'ר'),(100,'ק'),(90,'צ'),(80,'פ'),(70,'ע'),(60,'ס'),(50,'נ'),(40,'מ'),(30,'ל'),(20,'כ'),(10,'י'),(9,'ט'),(8,'ח'),(7,'ז'),(6,'ו'),(5,'ה'),(4,'ד'),(3,'ג'),(2,'ב'),(1,'א')]:
        while n>=v: o+=l; n-=v
    return o.replace('יה','טו').replace('יו','טז')
clean=lambda s: re.sub(r'<[^>]+>','',s or '').replace('&nbsp;',' ').strip()
cache={}
def book(k):
    if k not in cache:
        cache[k]={'t':load(k,"Tanach with Ta'amei Hamikra"),'en':load(k,'The Holy Scriptures A New Translation JPS 1917'),
                  'ra':load('Rashi on '+k,'Sefaria Vocalized Edition') or load('Rashi on '+k,'merged'),'md':load('Metzudat David on '+k,'merged')}
    return cache[k]
def seg(s):
    k=s['k']; c1,v1=map(int,s['b'].split(':')); c2,v2=map(int,s['e'].split(':')); B=book(k); out=[]; c,v=c1,v1
    while (c,v)<=(c2,v2):
        if v>len(B['t'][c-1]): c+=1; v=1; continue
        g=lambda key: (B[key][c-1][v-1] if B[key] and c-1<len(B[key]) and v-1<len(B[key][c-1]) else None)
        ra=g('ra'); md=g('md')
        out.append({'c':c,'v':v,'t':clean(g('t')),'en':clean(g('en') or ''),'ra':[clean(x) for x in (ra if isinstance(ra,list) else [ra] if ra else []) if clean(x)],'md':[clean(x) for x in (md if isinstance(md,list) else [md] if md else []) if clean(x)]})
        v+=1
    return {'k':k,'he':HE[k],'ref':f"{HE[k]} {gem(c1)}:{gem(v1)}–{gem(c2)}:{gem(v2)}" if c1!=c2 else f"{HE[k]} {gem(c1)}:{gem(v1)}–{gem(v2)}",'p':out}
idx={}; made={}
def mk(x):
    segs=x if isinstance(x,list) else [x]
    i=re.sub(r'[^A-Za-z0-9]+','_','+'.join(f"{s['k']} {s['b']}-{s['e']}" for s in segs)).strip('_')
    if i not in made:
        made[i]=1; json.dump({'segs':[seg(s) for s in segs]},open(f'x/hft/{i}.json','w'),ensure_ascii=False,separators=(',',':'))
    return i
for d,v in H.items():
    a=mk(v['ha']); s=mk(v['hsa']) if v.get('hsa') else None
    r=v.get('reason'); rr=(r.get('haftara') if isinstance(r,dict) else r) or None
    if isinstance(v['ha'],list) and not rr: rr=v['ha'][0].get('reason')
    if isinstance(v['ha'],dict) and v['ha'].get('reason'): rr=v['ha']['reason']
    idx[d]={'n':v['name'],'a':a,**({'s':s} if s and s!=a else {}),**({'r':rr} if rr else {}),'h':v['h']}
json.dump(idx,open('x/haftara.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(idx),'days',len(made),'haftaros')
