"""
Psyche · population builder  (Render cron entrypoint)
-----------------------------------------------------
Reads the FULL readings population with the Supabase service key, runs KMeans to
discover data-driven archetype clusters, and writes the result to the
`population_stats` table for the app to read.

Deliberately does NOT recompute percentiles or archetype rarity - the Postgres
get_stats() function already does those live. This job does the one thing
Postgres can't do cheaply: clustering.

Env (set in the Render dashboard, never in git):
  SUPABASE_URL          e.g. https://<ref>.supabase.co
  SUPABASE_SERVICE_KEY  service_role key (bypasses RLS; read+write all rows)
  PSYCHE_CLUSTERS       optional, default 7
"""
import os
import json
import urllib.request
import urllib.parse
from datetime import datetime, timezone

import numpy as np
from sklearn.cluster import KMeans

DIMS = ["P", "R", "I", "S", "M"]
DIM_NAMES = {"P": "Perception", "R": "Response", "I": "Identity",
             "S": "Social", "M": "Motivation"}

URL = os.environ.get("SUPABASE_URL", "").rstrip("/")
KEY = os.environ.get("SUPABASE_SERVICE_KEY", "")
K = int(os.environ.get("PSYCHE_CLUSTERS", "7"))
PAGE = 1000


def _headers(extra=None):
    h = {"apikey": KEY, "Authorization": f"Bearer {KEY}",
         "Content-Type": "application/json"}
    if extra:
        h.update(extra)
    return h


def fetch_readings():
    """Page through the whole readings table (service key bypasses RLS)."""
    rows, offset = [], 0
    while True:
        q = urllib.parse.urlencode({"select": "p,r,i,s,m,archetype",
                                    "limit": PAGE, "offset": offset})
        req = urllib.request.Request(f"{URL}/rest/v1/readings?{q}", headers=_headers())
        with urllib.request.urlopen(req, timeout=30) as resp:
            batch = json.load(resp)
        rows.extend(batch)
        if len(batch) < PAGE:
            return rows
        offset += PAGE


def build(rows):
    """KMeans over the 5-D scores -> cluster centroids + population share."""
    if not rows:
        return {"count": 0, "k": 0, "clusters": []}
    X = np.array([[r["p"], r["r"], r["i"], r["s"], r["m"]] for r in rows], dtype=float)
    n = len(X)
    # don't cluster a tiny population; scale k with size
    k = min(K, max(2, n // 50)) if n >= 100 else 0
    clusters = []
    if k >= 2:
        km = KMeans(n_clusters=k, n_init=10, random_state=0).fit(X)
        sizes = np.bincount(km.labels_, minlength=k)
        for c in range(k):
            cen = km.cluster_centers_[c]
            clusters.append({
                "lead": DIM_NAMES[DIMS[int(np.argmax(cen))]],
                "share_pct": round(100 * sizes[c] / n, 1),
                "centroid": {d: round(float(cen[j]), 1) for j, d in enumerate(DIMS)},
            })
        clusters.sort(key=lambda c: -c["share_pct"])
    return {"count": n, "k": k, "clusters": clusters}


def write_stats(payload):
    """Upsert the singleton row id=1 (merge-duplicates on the primary key)."""
    body = json.dumps([{
        "id": 1,
        "payload": payload,
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }]).encode()
    req = urllib.request.Request(
        f"{URL}/rest/v1/population_stats?on_conflict=id",
        data=body, method="POST",
        headers=_headers({"Prefer": "resolution=merge-duplicates,return=minimal"}))
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.status


def main():
    if not URL or not KEY:
        raise SystemExit("Set SUPABASE_URL and SUPABASE_SERVICE_KEY env vars.")
    rows = fetch_readings()
    payload = build(rows)
    status = write_stats(payload)
    print(f"population: {payload['count']} readings -> {payload['k']} clusters "
          f"(wrote stats, HTTP {status})")
    for c in payload["clusters"]:
        print(f"  {c['lead']:<12} {c['share_pct']:>5}%  {c['centroid']}")


if __name__ == "__main__":
    main()
