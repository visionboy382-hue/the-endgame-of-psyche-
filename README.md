# Psyche

A personality instrument built on **PRISM** — Perception, Response, Identity,
Social, Motivation. One repo, two parts that run in two different places.

## Structure

```
.
├── index.html            # app shell
├── app.js                # PRISM engine + UI (vanilla JS, zero build)
├── cloud.js              # Supabase: auth (Google + OTP) + reading sync
├── config.js             # Supabase URL + anon key (publishable — committed on purpose)
├── service-worker.js     # offline-first PWA cache
├── manifest.webmanifest  # PWA manifest
├── r.html                # shared-reading page (?id=...)
├── icon-192.png / icon-512.png
├── supabase/
│   ├── schema.sql        # tables, RLS, get_stats()
│   └── seed.sql          # seed readings so rarity stats aren't empty
├── analysis/
│   └── psyche_analysis.py# offline stats: confidence model, percentiles, KMeans archetypes
├── requirements.txt      # Python deps (numpy, scipy, scikit-learn)
├── render.yaml           # Render Blueprint — runs the analysis as a cron job
├── SETUP-AUTH.md         # Supabase auth + provider setup
└── SETUP-SUPABASE.md     # database setup notes
```

## The two parts — and why they don't merge into one file

| Part | Language | Runs | Deploys to |
|------|----------|------|------------|
| Frontend | vanilla JS | in the browser | Netlify (or any static host) |
| Analysis | Python | on a server, on a schedule | Render cron job |

They can't be one file — different runtimes. The browser can't execute Python;
a static host can't run a server. One *repo* with each part in its place is the
efficient form.

## Deploy

Frontend (static): push to GitHub, Netlify auto-builds. No build command,
publish directory `.`. Paste your Supabase URL + anon key into `config.js` first
(see SETUP-AUTH.md).

Analysis (Render cron): push to GitHub, then Render Dashboard > New > Blueprint >
select this repo. `render.yaml` defines the schedule and commands. Set
`SUPABASE_URL` and `SUPABASE_SERVICE_KEY` in the Render dashboard.

Note: Render cron jobs have no free tier (~$1/mo min) and run in UTC. Don't
enable the cron until `psyche_analysis.py` reads your real `readings` table —
right now it runs on synthetic data as a demonstration.

## The analysis layer

`python analysis/psyche_analysis.py` shows what the scientific stack adds on top
of the in-app JS engine:

- Straight-lining detection — flags answer sets too uniform to read (now shipped
  in the JS engine too).
- Principled confidence — separation x engagement x consistency, replacing the
  old ad-hoc formula (also ported to JS).
- Real percentiles — population-relative standing per dimension (scipy).
- Data-driven archetypes — KMeans clusters from the reading population.

The first two already run live in the app. The last two are the batch job's
purpose: precompute over the population, bake a small JSON the app reads.

---

PRISM framework, engine, and app — by Aryan S.
