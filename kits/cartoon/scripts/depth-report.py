"""Reads tmp/depth/<name>.jsonl:  python3 scripts/depth-report.py v1 [min_px=12]
CARDS: a pair is a fault when the front one changes in the shot, when both are in front in different parts, when the paint order changes, or when they lie within 2 cm.
FIGHTS: surfaces that share one depth (pixels that change when only the near plane changes)."""
import json, sys, collections
name = sys.argv[1]; MIN = int(sys.argv[2]) if len(sys.argv) > 2 else 12
R = [json.loads(l) for l in open(f'tmp/depth/{name}.jsonl')]
S = collections.OrderedDict()
for r in R: S.setdefault(r['id'], []).append(r)
bad = 0
print('CARDS   shot  pair | frames together | share of A in front, min..max | smallest gap | frames within 2 cm | paint order changes')
for i, F in S.items():
    P = collections.defaultdict(list)
    for r in F:
        for p in r['pairs']: P[(p[0], p[1])].append((r['g'], *p[2:]))
    for (a, b), v in P.items():
        v = [q for q in v if q[1] >= MIN]
        if not v: continue
        sh = [q[2] / q[1] for q in v]; mixed = [q for q in v if 0.01 < q[2] / q[1] < 0.99 and min(q[2], q[1] - q[2]) >= 6]; near = [q for q in v if q[3] >= 6]; tie = sum(q[4] >= 6 for q in v)
        flip = sum((x > .5) != (y > .5) for x, y in zip(sh, sh[1:])); paint = sum(x[-1] != y[-1] for x, y in zip(v, v[1:])) if v[0][-1] >= 0 else 0
        card = v[0][-1] >= 0
        if flip or mixed or near or paint:
            if card: bad += 1
            print(f"{'CARD' if card else 'prop' if b != 'SET' else 'set '} {i} {a}/{b} | {len(v)} | {min(sh):.2f}..{max(sh):.2f} flips {flip} | mixed {len(mixed)} | near {len(near)} tie {tie} | paint {paint} | gap {min(q[5] for q in v):.3f}..{max(q[6] for q in v):.3f}")
print('card faults:', bad)
print('\nFIGHTS shot | frames with fights | px per frame mean, max')
info, tot = {}, collections.defaultdict(lambda: [0, 0, set()])
for i, F in S.items():
    n = [r['bad'] for r in F]; print(i, sum(x > MIN for x in n), 'of', len(n), '|', round(sum(n) / len(n)), max(n))
    for r in F:
        for s in r['spots']:
            if 'A' in s: info[s['k']] = s
            t = tot[s['k']]; t[0] += s['px']; t[1] += 1; t[2].add(r['g'])
print('\nworst surface pairs')
g = collections.defaultdict(lambda: [0, 0, set(), None])
for k, t in tot.items():
    s = info.get(k)
    if not s: continue
    strip = lambda x: ' '.join(w for w in x.split('#', 1)[0:1]) + ' ' + x.split(' ', 1)[1]
    q = g[(k[:3], *sorted((strip(s['A']), strip(s['B']))))]; q[0] += t[0]; q[1] += 1; q[2] |= t[2]; q[3] = q[3] or s
for k, q in sorted(g.items(), key=lambda z: -z[1][0])[:int(sys.argv[3]) if len(sys.argv) > 3 else 60]: print(k[0], q[0], 'px', len(q[2]), 'frames', q[1], 'pairs |', k[1], '<>', k[2], '| gap', q[3]['gap'], 'z', q[3]['z'], 'at', q[3]['at'])
