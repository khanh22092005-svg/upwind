"""Proposition 1 check: DA (with clash/repeat rule) == one-pass, on random tiny instances + minimiser."""
import random, sys
from sim import Inst, da, onepass

def rand_inst(rng, nc=5, ns=7):
    clash = [[False]*nc for _ in range(nc)]
    for i in range(nc):
        for j in range(i+1, nc):
            if rng.random() < .35: clash[i][j] = clash[j][i] = True
    caps = [rng.randint(1, 2) for _ in range(nc)]
    stu, cat, slot, year, lot, lst = [], [], [], [], [], []
    lots = list(range(ns)); rng.shuffle(lots)
    for s in range(ns):
        y = rng.randint(1, 4)
        for k in range(rng.randint(1, 4)):
            stu.append(s); cat.append(rng.randint(0, 2)); slot.append(k); year.append(y); lot.append(lots[s])
            lst.append(rng.sample(range(nc), rng.randint(1, 3)))
    return Inst(stu, cat, slot, year, lot, lst, caps, clash)

def differ(inst):
    return da(inst) != onepass(inst)

def minimise(inst):
    keep = list(range(inst.n))
    changed = True
    while changed:
        changed = False
        for r in list(keep):
            t = [x for x in keep if x != r]
            if t and differ(inst.sub(t)[0]):
                keep, changed = t, True
    return inst.sub(keep)[0]

if __name__ == "__main__":
    rng = random.Random(1)
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 20000
    bad = None
    for t in range(N):
        inst = rand_inst(rng, nc=rng.randint(3, 6), ns=rng.randint(3, 9))
        if differ(inst):
            bad = inst; break
    if bad is None:
        print(f"Proposition 1 holds on {N} random instances")
    else:
        m = minimise(bad)
        print("COUNTEREXAMPLE (minimal):")
        print("caps", m.caps, "clash pairs", [(i,j) for i in range(len(m.caps)) for j in range(i) if m.clash[i][j]])
        for r in m.order: print(f" prio{m.prio[r]} stu{m.stu[r]} cat{m.cat[r]} yr{m.year[r]} slot{m.slot[r]} list{m.lst[r]}")
        print("DA", da(m), "onepass", onepass(m))
