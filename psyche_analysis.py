"""
Psyche · Python analysis layer (prototype)
-------------------------------------------
A scientific-stack companion to the JS PRISM engine. It does NOT replace the
in-app scoring; it adds the things numpy/scipy/sklearn do better than hand-rolled
JS:

  1. response_quality()  - detects straight-lining / low-engagement answer sets
                           (the JS engine can't tell a truly balanced person from
                           someone who clicked "neutral" 40 times).
  2. confidence()        - a principled 0-100 score built from separation,
                           engagement, and internal consistency - replaces the
                           ad-hoc `(primary-secondary)*2 + spread + 30` formula.
  3. percentiles()       - real population-relative standing per dimension via
                           scipy, so "rarity" stops being a guess.
  4. discover_archetypes() - data-driven clusters (KMeans) over the real reading
                           population, as an alternative to 21 hardcoded pairs.

Run directly for a demo on a synthetic population.
"""
import numpy as np
from scipy import stats
from sklearn.cluster import KMeans

DIMS = ["P", "R", "I", "S", "M"]
DIM_NAMES = {"P": "Perception", "R": "Response", "I": "Identity",
             "S": "Social", "M": "Motivation"}

# 40 items: 8 per dimension, grouped into 4 facets of 2. direction +1/-1.
# (Schema mirrors the JS engine's shape; values here are representative.)
rng_schema = np.random.default_rng(7)
SCHEMA = []
for d in DIMS:
    for facet in range(4):
        for _ in range(2):
            SCHEMA.append({"dim": d, "facet": f"{d}{facet}",
                           "dir": int(rng_schema.choice([1, -1]))})


def compute_dimensions(answers):
    """answers: list[40] of Likert 1..5 (3 = neutral). -> {dim: 0..100}."""
    a = np.array(answers, dtype=float)
    out = {}
    for d in DIMS:
        idx = [i for i, q in enumerate(SCHEMA) if q["dim"] == d]
        dirs = np.array([SCHEMA[i]["dir"] for i in idx])
        raw = (a[idx] - 3) * dirs            # -2..+2, sign-corrected
        score = (raw.mean() + 2) / 4 * 100   # normalize to 0..100
        out[d] = round(float(score), 1)
    return out


def response_quality(answers):
    """Engagement + consistency + straight-lining flag. All 0..1 where useful."""
    a = np.array(answers, dtype=float)
    engagement = float(np.mean(np.abs(a - 3)) / 2)        # 0 = all neutral, 1 = all extreme
    spread = float(np.std(a))                              # 0 = identical answers
    # within-facet agreement: low internal variance = consistent responder
    facet_vars = []
    for d in DIMS:
        for f in range(4):
            pair = [i for i, q in enumerate(SCHEMA)
                    if q["dim"] == d and q["facet"] == f"{d}{f}"]
            facet_vars.append(np.var(a[pair]))
    consistency = float(np.clip(1 - np.mean(facet_vars) / 4, 0, 1))
    straight_lining = engagement < 0.12 or spread < 0.35
    return {"engagement": round(engagement, 3),
            "consistency": round(consistency, 3),
            "spread": round(spread, 3),
            "straight_lining": bool(straight_lining)}


def confidence(scores, quality):
    """Principled 0..100. Separation of top-two dims, weighted by answer quality."""
    vals = np.sort(np.array(list(scores.values())))[::-1]
    primary, secondary = vals[0], vals[1]
    separation = (primary - secondary) / 100            # 0..1 effect size
    overall_spread = (vals.max() - vals.min()) / 100    # 0..1 profile definition
    base = 0.45 * separation + 0.25 * overall_spread + 0.30 * quality["consistency"]
    base *= (0.4 + 0.6 * quality["engagement"])         # disengaged answers cap confidence
    if quality["straight_lining"]:
        base *= 0.35                                    # hard penalty
    return int(np.clip(round(base * 100), 5, 99))


def percentiles(scores, population):
    """population: ndarray[N,5] of past readings. -> {dim: percentile 0..100}."""
    pop = np.array(population, dtype=float)
    out = {}
    for j, d in enumerate(DIMS):
        out[d] = round(float(stats.percentileofscore(pop[:, j], scores[d])), 1)
    return out


def archetype(scores):
    vals = sorted(scores.items(), key=lambda kv: kv[1], reverse=True)
    primary, secondary = vals[0], vals[1]
    if primary[1] - secondary[1] < 6:
        return "The Prism", "balanced"
    return f"{primary[0]}-{secondary[0]}", f"{DIM_NAMES[primary[0]]} - {DIM_NAMES[secondary[0]]}"


def discover_archetypes(population, k=7):
    """Data-driven archetype centroids from the real reading distribution."""
    pop = np.array(population, dtype=float)
    km = KMeans(n_clusters=k, n_init=10, random_state=0).fit(pop)
    sizes = np.bincount(km.labels_, minlength=k)
    centroids = {}
    for c in range(k):
        cen = km.cluster_centers_[c]
        top = DIMS[int(np.argmax(cen))]
        centroids[c] = {"lead": DIM_NAMES[top],
                        "share_pct": round(100 * sizes[c] / len(pop), 1),
                        "centroid": {d: round(float(cen[i]), 1) for i, d in enumerate(DIMS)}}
    return km, centroids


def analyze(answers, population):
    scores = compute_dimensions(answers)
    quality = response_quality(answers)
    conf = confidence(scores, quality)
    pcts = percentiles(scores, population)
    arche_code, arche_label = archetype(scores)
    pop_arches = [archetype(dict(zip(DIMS, row)))[0] for row in population]
    rarity = round(100 * pop_arches.count(arche_code) / len(population), 1)
    return {"dimensions": scores, "quality": quality, "confidence": conf,
            "percentiles": pcts, "archetype": (arche_code, arche_label),
            "rarity_pct": rarity}


if __name__ == "__main__":
    rng = np.random.default_rng(42)

    # synthetic population of 4000 past readings (stands in for the Supabase table)
    POP = np.clip(rng.normal(55, 16, size=(4000, 5)), 0, 100)

    def report(title, answers):
        r = analyze(answers, POP)
        print(f"\n{'='*54}\n{title}\n{'='*54}")
        print("dimensions :", r["dimensions"])
        print("archetype  :", r["archetype"][1], f"({r['archetype'][0]})")
        print("confidence :", r["confidence"], "/ 100")
        print("rarity     :", r["rarity_pct"], "% share this archetype")
        print("percentiles:", r["percentiles"])
        q = r["quality"]
        print(f"quality    : engagement={q['engagement']} consistency={q['consistency']} "
              f"straight_lining={q['straight_lining']}")

    # A. a differentiated responder: Identity clearly leads, Perception second
    differentiated = []
    for i in range(40):
        d = SCHEMA[i]["dim"]
        if d == "I":
            differentiated.append(5 if SCHEMA[i]["dir"] == 1 else 1)   # ~100
        elif d == "P":
            differentiated.append(4 if SCHEMA[i]["dir"] == 1 else 2)   # ~75
        else:
            differentiated.append(3)                                    # ~50
    report("A · differentiated (Identity leads, Perception second)", differentiated)

    # B. someone who clicked 'neutral' on everything (the JS engine's blind spot)
    report("B · straight-lined all neutral (3s)", [3] * 40)

    print(f"\n{'='*54}\nData-driven archetypes (KMeans over 4000 readings)\n{'='*54}")
    _, centroids = discover_archetypes(POP, k=7)
    for c, info in sorted(centroids.items(), key=lambda kv: -kv[1]["share_pct"]):
        print(f"cluster {c}: lead={info['lead']:<12} {info['share_pct']:>4}% of population  {info['centroid']}")
