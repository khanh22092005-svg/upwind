"""A (current) vs B (proposed DA) on the same synthetic students. Asserts Proposition 1 on every run."""
import json, sys
import numpy as np
from sim import *
from calibrate import TARGET, TOTAL_SEATS

N = int(sys.argv[1]) if len(sys.argv) > 1 else 200
d = json.load(open("calibrated_params.json"))
P = Params(p_active=d["p_active"], sigma=d["sigma"], boost=d["boost"], pop_seed=d["pop_seed"])

def compare(P, N, seed=2027):
    rng = np.random.default_rng(seed)
    rows = {"A": [], "B": [], "B4": []}
    used_all = {"A": np.zeros(NC), "B": np.zeros(NC), "B4": np.zeros(NC)}
    for run in range(N):
        st = gen_students(P, rng)
        lottery = rng.permutation(len(st))                     # ONE lottery per run
        inst = build_inst(st, lottery)
        cart = [s < CART for s in inst.slot]
        # A
        a, wait, pos = run_A(st, inst, rng)
        m, u = metrics(inst, a, wait, pos, st, cart); rows["A"].append(m); used_all["A"] += u
        # lottery position within cohort (for the luck-gap metric)
        lpos = {}
        for y in (1, 2, 3, 4):
            ids = sorted([i for i, s in enumerate(st) if s["year"] == y], key=lambda i: lottery[i])
            for k, i in enumerate(ids): lpos[i] = k / len(ids)
        # B (spec: every slot is a request)
        b = da(inst)
        assert b == onepass(inst), f"Proposition 1 FAILED on run {run}"
        m, u = metrics(inst, b, waitlists_B(inst, b), lpos, st, cart); rows["B"].append(m); used_all["B"] += u
        # B4: same demand as A (only the first 4 slots, i.e. the cart) for an apples-to-apples comparison
        sub, k = inst.sub([r for r in range(inst.n) if cart[r]])
        s4 = da(sub)
        assert s4 == onepass(sub), f"Proposition 1 FAILED (B4) on run {run}"
        b4 = [-1] * inst.n
        for j, r in enumerate(k): b4[r] = s4[j]
        w4 = waitlists_B(sub, s4)
        m, u = metrics(inst, b4, w4, lpos, st, cart); rows["B4"].append(m); used_all["B4"] += u

    keys = list(rows["A"][0])
    ci = lambda x: float(np.nanstd(x) / np.sqrt(len(x)) * 1.96)
    summ = {m: {k: (float(np.nanmean([r[k] for r in rs])), ci([r[k] for r in rs])) for k in keys} for m, rs in rows.items()}
    diff = {k: (float(np.nanmean([b[k]-a[k] for a, b in zip(rows["A"], rows["B4"])])), ci([b[k]-a[k] for a, b in zip(rows["A"], rows["B4"])])) for k in keys}
    full = {m: [(C[i], float(used_all[m][i]/N), CAPV[i]) for i in range(NC)] for m in used_all}
    return summ, diff, full

if __name__ == "__main__":
    import warnings; warnings.filterwarnings("ignore")
    summ, diff, full = compare(P, N)
    print(f"{N} runs: DA == one-pass on every run (Proposition 1 holds, B and B4)")
    sens = {}
    for L in (3, 4, 6, 8):
        Q = Params(p_active=P.p_active, sigma=P.sigma, boost=P.boost, pop_seed=P.pop_seed, list_len=L)
        s2, d2, _ = compare(Q, 60, seed=5)
        sens[L] = dict(A=s2["A"], B4=s2["B4"], diff=d2)
    json.dump(dict(N=N, summary=summ, diff_B4_minus_A=diff, params=d, fill_by_course=full, sensitivity_list_len=sens), open("results.json", "w"), indent=1)
