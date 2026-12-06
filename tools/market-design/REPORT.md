# Course registration: current mechanism (A) vs need-based DA (B)

Spring 2027 schedule, 200 simulated registrations (same synthetic students for A and B each run). Code: `sim.py`, `calibrate.py`, `run.py`, `prop1.py`; numbers: `results.json`.

## Read this first: what is real and what is not
- **Real:** the schedule and capacities (`schedule.py`, 89 courses, 3,349 seats) and the aggregate targets quoted in the brief.
- **Not observable (synthetic):** every student's preferences, majors, minors, slots and rankings. All preference results below depend on these assumptions.
- **No per-course enrollment/waitlist file was available.** Calibration used only the aggregate numbers in the brief, not real per-course counts.
- **No success criteria were supplied** (the brief was cut off). I chose the ones below. Please replace them with the proposal's definitions.
- **Schedule gap:** 89 courses / 3,349 seats vs 125 / 3,809 in your doc. CORE102/CORE104 have no capacity and are excluded. Fill is calibrated to the 56% *rate*, not the 2,126 count.
- Cohorts equal (157/158 each), 630 students, department shares proxied by capacity, 3-5 slots, 6 acceptable courses per slot, ~76% of slots in use.

## Proposition 1: holds
DA with repeat/clash check and re-application equals the one-pass version on **20,000 random tiny instances** (`prop1.py`, which also includes a counterexample minimiser, unused) and on **every one of 200 full runs** (B, and B4 below). No counterexample.

## Calibration of A (60 runs)
| target (brief) | simulated A |
|---|---|
| fill 56% | 55.9% |
| 64 waitlisted | 72 entries (65 students) |
| ECON314 waitlist 13 | ~13 |
| ECON310 + ECON320 waitlist 9 | ~10 |
| 12 full courses with waitlists | **8.5** (misses) |
Fill by level (no real data to compare): 100-level 40%, 200 60%, 300 75%. Parameters (`calibrated_params.json`): slot use 0.757, popularity sigma 0.20, ECON314/310/320 boosts (log) 1.07/0.83/0.83. Sigma sits at its floor; the model cannot spread waitlists over 12 courses at once.

## Results (means over 200 runs)
B = spec (every slot is a request). **B4** = B on the first 4 slots only, same demand as A's 4-course cart: the fair comparison. Metrics use the first 4 slots.

| criterion | A | B4 | note |
|---|---|---|---|
| Seats filled | 55.9% | 55.4% | same |
| Slots assigned | 100.0% | 99.1% | B loses ~1% (only top 3 listed, no deeper backups) |
| Students with all slots met | 99.9% | 97.4% | same cause |
| First choice, all slots | 83.8% | 84.0% | same |
| First choice, **Major** slots | 82.8% | **92.5%** | need-based priority works |
| First choice, Elective slots | 84.3% | 78.5% | the price |
| First choice, Year 2 / 3 / 4 | 80.7 / 85.3 / 86.6% | 83.6 / 84.1 / 85.6% | seniority matters little here |
| Luck gap (first vs last click/lottery quartile, Y3-4 Major, first choice) | 2.2 pp | 0.1 pp | A depends on click speed |
| **Priority violations** (a request loses a course held by a lower-priority one) | **29 per run** | **0** | B is stable |
| Waitlist entries (students) | 72 (65) | 346 (247) | by the spec's rule (see below) |

Major slots were met 100% under both mechanisms: with 56% fill there is no real scarcity overall, only at a few courses.

## What this says
1. Where it matters, B protects Major requests: +9.7 pp first choice for Major slots, paid for by -5.8 pp on Electives, and removes ~29 priority violations per run.
2. B is much less dependent on click order (gap 2.2 pp to 0.1 pp).
3. B's cost is small but real: ~1% of slots end unassigned and 2.5 pp more students miss something, because it only sees a top-3 list while A lets students fall through six.
4. Waitlist sizes are not comparable. By your spec a request holding a backup joins the waitlist of every higher-ranked course, so B's waitlists are ~5x larger. Consider whether the proposal wants that.
5. Overall fill, fill by level and course-level full counts barely change; this is a fairness reallocation, not an efficiency gain.

## Sensitivity (60 runs): length of the acceptable list
Lists of 3/4/6/8: B4 slots assigned stays 99.1%; A slots assigned 99.2/99.8/100/100%; priority violations in A 27-30 in all cases, 0 in B. Conclusions hold.

## Caveats
- A's rule "waitlist the first choice only if it was full" and the cart-of-4 cutoff are my reading of the brief.
- Preference model is the biggest unknown; the Major/Elective trade-off scales with how many electives compete for Major seats.
- Waitlisted-course count under-shoots (8.5 vs 12).
