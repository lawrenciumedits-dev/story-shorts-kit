import json,sys,collections
D=json.load(open(sys.argv[1], encoding="utf-8"));S=collections.OrderedDict()
for d in sorted(D,key=lambda d:(d['id'],d['f'])): S.setdefault(d['id'],[]).append(d)
for i,L in S.items():
    P=collections.defaultdict(list);Q=collections.defaultdict(list);R=collections.defaultdict(list)
    for d in L:
        for a,b,n,lo,hi,c in d['pairs']: P[a,b].append((d['f'],n,lo,hi,c))
        for a,n,x,y,h in d['set']: Q[a].append((d['f'],n,x,y))
        for s in d['surf']: R[s['name']].append((d['f'],s['n'],s['x'],s['y']))
    for k,v in P.items():
        neg=any(x[2]<0 for x in v);pos=any(x[3]>0 for x in v);gap=min(min(abs(x[2]),abs(x[3])) if x[2]*x[3]>0 else 0 for x in v)
        if (neg and pos) or gap<.02: print(i,'CARDS',*k,'frames',v[0][0],'-',v[-1][0],'n',len(v),'maxpx',max(x[1] for x in v),'closepx',max(x[4] for x in v),'depth',min(x[2] for x in v),max(x[3] for x in v),'SWAP' if neg and pos else 'NEAR')
    for k,v in Q.items():
        m=max(v,key=lambda x:x[1])
        if m[1]>=6: print(i,'SET',k,'frames',len(v),'max',m)
    for k,v in sorted(R.items(),key=lambda e:-sum(x[1] for x in e[1]))[:6]:
        print(i,'SURF',sum(x[1] for x in v),'at',v[0],k[:230])
