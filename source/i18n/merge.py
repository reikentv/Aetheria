import json,glob,re,sys
clean=json.load(open('clean.json'))
tr={}
bad=[]
for f in sorted(glob.glob('t/c*.txt')):
    for ln in open(f,encoding='utf-8'):
        ln=ln.rstrip('\n')
        if not ln.strip(): continue
        m=re.match(r'(\d+)\|(.*)$',ln)
        if not m: bad.append(('fmt',ln[:60]));continue
        i=int(m.group(1)); parts=[p.strip() for p in m.group(2).split('¦')]
        if len(parts)!=3: bad.append(('parts',i,len(parts)));continue
        tr[i]=parts
out={'en':{},'es':{},'de':{}}
FIX=lambda x:x.replace('Codex   M','Codex > M').replace('(  é','(& é')
for i in tr: tr[i]=[FIX(x) for x in tr[i]]
clean=[FIX(k) for k in clean]
def norm(k): return re.sub(r'\$\{[^}]*\}','{0}',k) if '${' in k else k
miss=[]
for i,k in enumerate(clean):
    if i not in tr: miss.append(i);continue
    for j,l in enumerate(['en','es','de']):
        v=tr[i][j]
        if not v: continue
        out[l][norm(k)]=v
for ln in open('t/extra.tsv',encoding='utf-8'):
    p=[x.strip() for x in ln.rstrip('\n').split('¦')]
    if len(p)==4:
        for j,l in enumerate(['en','es','de']): out[l][p[0]]=p[j+1]
for l in out: out[l].pop('Acheter — {2} 🌱', None)
for l in out: json.dump(out[l],open(l+'.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('bad',bad[:10],len(bad));print('missing',miss[:20],len(miss));print({l:len(v) for l,v in out.items()})
