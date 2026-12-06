"""Calibrate popularity so mechanism A reproduces the doc's Spring 2027 pattern (aggregate targets only)."""
import json, math, sys
import numpy as np
from sim import *

TOTAL_SEATS = sum(CAPV)
TARGET = dict(fill=2126/3809, wl_total=64, wl314=13, wl310_320=22-13, n_wl_courses=12)

def stats_A(P, runs, seed):
    rng = np.random.default_rng(seed)
    acc = []
    for _ in range(runs):
        st = gen_students(P, rng)
        inst = build_inst(st, rng.permutation(len(st)))
        assign, wait, _ = run_A(st, inst, rng)
        used = sum(a >= 0 for a in assign)
        w = lambda c: len(wait.get(IDX[c], []))
        acc.append(dict(fill=used/TOTAL_SEATS, wl_total=sum(map(len, wait.values())), wl314=w("ECON314"),
                        wl310_320=w("ECON310")+w("ECON320"), n_wl_courses=len(wait)))
    return {k: float(np.mean([a[k] for a in acc])) for k in acc[0]}

def calibrate(iters=60, runs=10, seed=0, verbose=False):
    P = Params(); hist = []
    for it in range(iters):
        s = stats_A(P, runs, seed + it)
        P.p_active = float(np.clip(P.p_active * (TARGET["fill"]/s["fill"])**.8, .3, 1.0))
        P.boost["ECON314"] += .25*(math.log(TARGET["wl314"]+1) - math.log(s["wl314"]+1))
        for c in ("ECON310", "ECON320"):
            P.boost[c] += .25*(math.log(TARGET["wl310_320"]/2+1) - math.log(s["wl310_320"]/2+1))
        others, t_oth = s["wl_total"]-s["wl314"]-s["wl310_320"], TARGET["wl_total"]-22
        P.sigma = float(np.clip(P.sigma + .15*(math.log(t_oth+1) - math.log(others+1)), .2, 2.5))
        hist.append((P.p_active, P.sigma, dict(P.boost)))
        if verbose: print(it, {k: round(v, 2) for k, v in s.items()}, f"p={P.p_active:.2f} sigma={P.sigma:.2f}", flush=True)
    k = iters//2   # Polyak average of the second half of the iterates
    P.p_active = float(np.mean([h[0] for h in hist[k:]])); P.sigma = float(np.mean([h[1] for h in hist[k:]]))
    P.boost = {c: float(np.mean([h[2][c] for h in hist[k:]])) for c in P.boost}
    return P

if __name__ == "__main__":
    P = calibrate()
    json.dump(dict(p_active=P.p_active, sigma=P.sigma, boost=P.boost, pop_seed=P.pop_seed), open("calibrated_params.json", "w"), indent=1)
