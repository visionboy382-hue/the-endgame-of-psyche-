# Render Blueprint — Psyche analysis (FREE web service, on-demand; no cron, no card)
#
# The frontend stays on Netlify. This service exists only for the KMeans
# clustering, which needs the service key. It runs on Render's FREE tier:
# it sleeps after 15 min idle and wakes on the next request (~1 min cold start) —
# fine, because you only hit it occasionally to refresh clusters.
#
# Deploy: push, then Render Dashboard > New > Blueprint > pick this repo.

services:
  - type: web
    name: psyche-analysis
    runtime: python
    plan: free                       # no credit card required
    buildCommand: pip install -r requirements.txt
    startCommand: gunicorn server:app --bind 0.0.0.0:$PORT
    envVars:
      - key: SUPABASE_URL
        sync: false                  # set in the dashboard
      - key: SUPABASE_SERVICE_KEY
        sync: false                  # the (rolled) service_role key — secret
      - key: REBUILD_TOKEN
        generateValue: true          # Render generates a secret to guard /rebuild
      - key: GROQ_API_KEY
        sync: false                  # set in the dashboard — powers /narrative (AI deep-dive)
