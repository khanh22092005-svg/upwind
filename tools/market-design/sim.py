"""Course-registration simulation: current mechanism (A) vs proposed need-based DA (B).

Everything about student preferences is SYNTHETIC (not observable). See REPORT.md.
"""
from dataclasses import dataclass, field
import numpy as np
from schedule import CAP, COURSES, clashes, dept, level

C = COURSES                      # 89 courses with a known capacity
NC = len(C)
IDX = {c: i for i, c in enumerate(C)}
CAPV = [CAP[c] for c in C]
CLASH = [[(i != j and clashes(C[i], C[j])) for j in range(NC)] for i in range(NC)]
DEPT = [dept(c) for c in C]
LVL = [level(c) // 100 for c in C]
MAJORS = sorted(d for d in set(DEPT) if d not in ("CORE", "MUSC"))
MAJ, MIN, ELE = 0, 1, 2          # category codes, lower = higher priority
CART = 4                         # current system: cart holds at most 4 courses
LEVEL_W = {1: [1, .5, .15], 2: [.7, 1, .5], 3: [.3, .8, 1], 4: [.2, .6, 1]}


# --------------------------------------------------------------------------- parameters
@dataclass
class Params:
    n_students: int = 630
    year_split: tuple = (.25, .25, .25, .25)     # Year 1..4
    p_active: float = 0.80       # chance a slot is actually used before add/drop
    sigma: float = 0.8           # spread of course popularity (lognormal)
    boost: dict = field(default_factory=lambda: {"ECON314": 0.0, "ECON310": 0.0, "ECON320": 0.0})
    major_share: float = 0.5     # share of a declared-major student's slots that are Major
    minor_share: dict = field(default_factory=lambda: {2: .15, 3: .30, 4: .35})
    list_len: int = 6            # acceptable courses per slot (true ranking length)
    pop_seed: int = 7

    def popularity(self):
        z = np.random.RandomState(self.pop_seed).standard_normal(NC)
        lw = z * self.sigma
        for c, b in self.boost.items():
            lw[IDX[c]] += b
        return np.exp(lw)


# --------------------------------------------------------------------------- students
def gen_students(P, rng):
    """Returns list of dicts: year, major, minor, slots=[(cat, true_ranking[list of course idx])]."""
    pop = P.popularity()
    dcap = np.array([sum(CAPV[i] for i in range(NC) if DEPT[i] == d) for d in MAJORS], float)
    dshare = dcap / dcap.sum()              # proxy for dept shares (no enrollment data)
    pools = {d: np.array([i for i in range(NC) if DEPT[i] == d]) for d in MAJORS}
    allc = np.arange(NC)
    counts = [int(round(P.n_students * f)) for f in P.year_split]
    counts[3] += P.n_students - sum(counts)
    out = []
    for yi, cnt in enumerate(counts):
        year = yi + 1
        lw = np.array([LEVEL_W[year][l - 1] for l in LVL])
        w_all = pop * lw
        for _ in range(cnt):
            major = minor = None
            if year >= 2:
                major = MAJORS[rng.choice(len(MAJORS), p=dshare)]
                if rng.random() < P.minor_share[year]:
                    others = [d for d in MAJORS if d != major]
                    q = np.array([dshare[MAJORS.index(d)] for d in others]); q /= q.sum()
                    minor = others[rng.choice(len(others), p=q)]
            n = int(rng.choice([3, 4, 5], p=[.25, .5, .25]))
            if major is None:
                cats = [ELE] * n
            else:
                nm = max(1, round(P.major_share * n))
                nmin = 1 if (minor and n >= 4) else 0
                cats = [MAJ] * nm + [MIN] * nmin + [ELE] * (n - nm - nmin)
                rng.shuffle(cats)
            cats = [c for c in cats if rng.random() < P.p_active] or [cats[0]]
            slots = []
            for cat in cats:
                pool = allc if cat == ELE else pools[major if cat == MAJ else minor]
                w = w_all[pool]
                k = min(P.list_len, len(pool))
                pick = rng.choice(pool, size=k, replace=False, p=w / w.sum())
                slots.append((cat, [int(x) for x in pick]))
            out.append(dict(year=year, major=major, minor=minor, slots=slots))
    return out


# --------------------------------------------------------------------------- request instance
class Inst:
    """Requests with one strict global priority: (category, seniority, lottery, slot order)."""

    def __init__(s, stu, cat, slot, year, lot, lst, caps, clash, tag=None):
        s.stu, s.cat, s.slot, s.year, s.lot, s.lst = stu, cat, slot, year, lot, lst
        s.caps, s.clash, s.tag = list(caps), clash, tag
        s.n = n = len(stu)
        s.order = sorted(range(n), key=lambda r: (cat[r], -year[r], lot[r], slot[r]))
        s.prio = [0] * n
        for i, r in enumerate(s.order):
            s.prio[r] = i
        by = {}
        for r in s.order:
            by.setdefault(stu[r], []).append(r)
        s.by_stu = list(by.values())

    def sub(s, keep):
        k = list(keep)
        return Inst([s.stu[r] for r in k], [s.cat[r] for r in k], [s.slot[r] for r in k],
                    [s.year[r] for r in k], [s.lot[r] for r in k], [s.lst[r] for r in k],
                    s.caps, s.clash), k


def build_inst(students, lottery, top=3):
    """All slots become requests; lst = true ranking truncated to `top` (full ranking kept separately)."""
    stu, cat, slot, year, lot, lst, full = [], [], [], [], [], [], []
    for si, s in enumerate(students):
        for k, (c, rk) in enumerate(s["slots"]):
            stu.append(si); cat.append(c); slot.append(k); year.append(s["year"])
            lot.append(int(lottery[si])); lst.append(rk[:top]); full.append(rk)
    inst = Inst(stu, cat, slot, year, lot, lst, CAPV, CLASH)
    inst.full = full
    return inst


# --------------------------------------------------------------------------- Mechanism A
def run_A(students, inst, rng):
    """Time-based serial dictatorship. Returns assign[r], waitlist {course: [student]}, click position."""
    order = []
    for year in (4, 3, 2, 1):
        ids = [i for i, s in enumerate(students) if s["year"] == year]
        order += [ids[j] for j in rng.permutation(len(ids))]
    pos = {}
    for year in (1, 2, 3, 4):
        ids = [i for i in order if students[i]["year"] == year]
        for k, i in enumerate(ids):
            pos[i] = k / len(ids)
    seats = list(inst.caps)
    req_of = {(inst.stu[r], inst.slot[r]): r for r in range(inst.n)}
    assign = [-1] * inst.n
    wait = {}
    for si in order:
        held = []
        for k, (cat, rk) in enumerate(students[si]["slots"][:CART]):
            full_first = seats[rk[0]] == 0
            got = -1
            for c in rk:                       # replaces on the spot, down the true ranking
                if seats[c] > 0 and c not in held and not any(inst.clash[c][h] for h in held):
                    got = c
                    break
            if got >= 0:
                seats[got] -= 1
                held.append(got)
                assign[req_of[(si, k)]] = got
            if got != rk[0] and full_first:    # didn't get first choice because it was full
                wait.setdefault(rk[0], []).append(si)
    return assign, wait, pos


# --------------------------------------------------------------------------- Mechanism B
def onepass(inst):
    seats = list(inst.caps)
    held = {}
    assign = [-1] * inst.n
    for r in inst.order:
        h = held.setdefault(inst.stu[r], [])
        for c in inst.lst[r]:
            if seats[c] > 0 and c not in h and not any(inst.clash[c][x] for x in h):
                seats[c] -= 1
                h.append(c)
                assign[r] = c
                break
    return assign


def da(inst):
    """Request-proposing DA with repeat/clash check, blocking/unblocking and re-application."""
    n, caps, clash, lst, prio = inst.n, inst.caps, inst.clash, inst.lst, inst.prio
    hold = [-1] * n
    holders = [set() for _ in caps]
    rejc = [set() for _ in caps]               # requests rejected at course c (cleared when a seat frees)
    blk = [dict() for _ in range(n)]           # blk[r][c] = more important request that blocks r at c
    multi = [l for l in inst.by_stu if len(l) > 1]
    for _ in range(5000):
        progress = False
        apps = {}
        for r in range(n):                     # every request applies to its best eligible course above its seat
            h = hold[r]
            lim = lst[r].index(h) if h >= 0 else len(lst[r])
            for c in lst[r][:lim]:
                if r in rejc[c] or c in blk[r]:
                    continue
                apps.setdefault(c, []).append(r)
                break
        for c, al in apps.items():
            keep = set(sorted(holders[c] | set(al), key=prio.__getitem__)[:caps[c]])
            for r in al:
                if r in keep:
                    old = hold[r]
                    if old >= 0:
                        holders[old].discard(r)
                        rejc[old].clear()      # a seat was freed there
                    hold[r] = c
                    progress = True
                else:
                    rejc[c].add(r)
            for r in holders[c] - keep:
                hold[r] = -1
                rejc[c].add(r)
                progress = True
            holders[c] = keep
        for l in multi:                        # repeat / clash check, most important request wins
            kept = []
            for r in l:
                c = hold[r]
                if c < 0:
                    continue
                bad = next((r2 for r2 in kept if hold[r2] == c or clash[c][hold[r2]]), None)
                if bad is None:
                    kept.append(r)
                else:
                    holders[c].discard(r)
                    hold[r] = -1
                    blk[r][c] = bad
                    rejc[c].clear()
                    progress = True
        for r in range(n):                     # unblock when the blocker no longer conflicts
            if blk[r]:
                for c, r2 in list(blk[r].items()):
                    h = hold[r2]
                    if h < 0 or (h != c and not clash[c][h]):
                        del blk[r][c]
                        progress = True
        if not progress and not apps:
            return hold
    raise RuntimeError("DA did not converge")


def waitlists_B(inst, assign):
    wait = {}
    for r in inst.order:
        a = assign[r]
        ranked_above = inst.lst[r] if a < 0 else inst.lst[r][:inst.lst[r].index(a)]
        for c in (ranked_above[:1] if a < 0 else ranked_above):
            wait.setdefault(c, []).append(inst.stu[r])
    return wait


# --------------------------------------------------------------------------- metrics
def metrics(inst, assign, wait, pos, students, cartmask):
    n = inst.n
    seats_used = sum(1 for a in assign if a >= 0)
    out = {"fill_rate": seats_used / sum(inst.caps)}
    cm = [r for r in range(n) if cartmask[r]]
    out["slots_met"] = np.mean([assign[r] >= 0 for r in cm])
    out["first_choice"] = np.mean([assign[r] == inst.lst[r][0] for r in cm])
    for name, code in (("major", MAJ), ("minor", MIN), ("elective", ELE)):
        rs = [r for r in cm if inst.cat[r] == code]
        out[f"met_{name}"] = np.mean([assign[r] >= 0 for r in rs]) if rs else np.nan
    for y in (1, 2, 3, 4):
        rs = [r for r in cm if inst.year[r] == y]
        out[f"met_y{y}"] = np.mean([assign[r] >= 0 for r in rs])
        rs = [r for r in rs if inst.cat[r] == MAJ]
        out[f"met_major_y{y}"] = np.mean([assign[r] >= 0 for r in rs]) if rs else np.nan
    per = {}
    for r in cm:
        per.setdefault(inst.stu[r], []).append(assign[r] >= 0)
    out["students_all_met"] = np.mean([all(v) for v in per.values()])
    out["students_none"] = np.mean([not any(v) for v in per.values()])
    # luck dependence: Major-slot success of first vs last quartile of the order within cohort (Years 3-4)
    def q(lo, hi):
        rs = [r for r in cm if inst.cat[r] == MAJ and inst.year[r] >= 3 and lo <= pos[inst.stu[r]] < hi]
        return np.mean([assign[r] >= 0 for r in rs]) if rs else np.nan
    out["major_gap_q1_q4"] = q(0, .25) - q(.75, 1.01)
    fc = lambda rs: np.mean([assign[r] == inst.lst[r][0] for r in rs]) if rs else np.nan
    for name, code in (("major", MAJ), ("minor", MIN), ("elective", ELE)):
        out[f"first_{name}"] = fc([r for r in cm if inst.cat[r] == code])
    for y in (1, 2, 3, 4):
        out[f"first_y{y}"] = fc([r for r in cm if inst.year[r] == y])
    def qf(lo, hi, yrs, cat=None):
        return fc([r for r in cm if inst.year[r] in yrs and (cat is None or inst.cat[r] == cat) and lo <= pos[inst.stu[r]] < hi])
    out["first_gap_q1_q4_y34major"] = qf(0, .25, (3, 4), MAJ) - qf(.75, 1.01, (3, 4), MAJ)
    out["first_gap_q1_q4_all"] = qf(0, .25, (1, 2, 3, 4)) - qf(.75, 1.01, (1, 2, 3, 4))
    ranks = [inst.lst[r].index(assign[r]) + 1 for r in cm if assign[r] >= 0 and assign[r] in inst.lst[r]]
    out["mean_rank_in_top3"] = np.mean(ranks)
    out["got_outside_top3"] = np.mean([assign[r] >= 0 and assign[r] not in inst.lst[r] for r in cm])
    # envy: request r (in cart) prefers course c, c held by lower-priority request or has a free seat, r could take it
    holders, held = {}, {}
    for r in range(n):
        if assign[r] >= 0:
            holders.setdefault(assign[r], []).append(r)
            held.setdefault(inst.stu[r], []).append(assign[r])
    envy_low = envy_free = 0
    for r in cm:
        a = assign[r]
        pref = inst.lst[r] if a < 0 else inst.lst[r][:inst.lst[r].index(a)] if a in inst.lst[r] else inst.lst[r]
        mine = [x for x in held.get(inst.stu[r], []) if x != a]
        for c in pref:
            if c in mine or any(inst.clash[c][x] for x in mine):
                continue
            hs = holders.get(c, [])
            if len(hs) < inst.caps[c]:
                envy_free += 1
                break
            if any(inst.prio[h] > inst.prio[r] for h in hs):
                envy_low += 1
                break
    out["envy_lower_prio"] = envy_low
    out["envy_free_seat"] = envy_free
    # waitlists
    out["wl_entries"] = sum(len(v) for v in wait.values())
    out["wl_students"] = len({s for v in wait.values() for s in v})
    out["wl_courses"] = len(wait)
    out["wl_econ"] = sum(len(wait.get(IDX[c], [])) for c in ("ECON310", "ECON314", "ECON320"))
    used = [0] * NC
    for a in assign:
        if a >= 0:
            used[a] += 1
    out["full_courses"] = sum(1 for c in range(NC) if used[c] >= inst.caps[c])
    for lv in (1, 2, 3):
        cs = [c for c in range(NC) if LVL[c] == lv]
        out[f"fill_L{lv}00"] = sum(used[c] for c in cs) / sum(inst.caps[c] for c in cs)
    return out, used
