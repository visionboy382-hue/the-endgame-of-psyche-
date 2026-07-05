"""
Psyche · analysis web service  (free Render web service, no cron)
-----------------------------------------------------------------
Same job as the cron, but triggered ON DEMAND instead of on a schedule, so it
runs on Render's free tier (no credit card). Hit /rebuild when you want fresh
clusters; the rest of the time the service sleeps and costs nothing.

Endpoints:
  GET /                       health + info
  GET /rebuild?token=SECRET   recompute KMeans clusters, write population_stats
  GET /clusters               return the current stored clusters (convenience)

Env (set in the Render dashboard):
  SUPABASE_URL, SUPABASE_SERVICE_KEY   (as before)
  REBUILD_TOKEN                        secret that guards /rebuild
"""
import os
import json
import urllib.request

from flask import Flask, request, jsonify

import build_population as bp   # reuse fetch_readings / build / write_stats

app = Flask(__name__)
TOKEN = os.environ.get("REBUILD_TOKEN", "")
GROQ_KEY = os.environ.get("GROQ_API_KEY", "")

if GROQ_KEY and ("YOUR_" in GROQ_KEY or "PLACEHOLDER" in GROQ_KEY.upper()):
    raise RuntimeError("GROQ_API_KEY is a placeholder — fix env before deploy")


@app.after_request
def cors(resp):
    resp.headers["Access-Control-Allow-Origin"] = os.environ.get("ALLOWED_ORIGIN", "*")
    resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
    resp.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return resp


NARRATIVE_PROMPT = """You are the narrative layer of PRISM, a personality assessment.
You receive FIXED numerical results. Never invent, adjust, or re-score numbers.
Respond with ONLY a JSON object (no markdown fences) in this shape:
{"headline":"one-line identity statement",
"coreProfile":"2-3 paragraphs interpreting the dimension scores together, not one-by-one",
"strengths":["3-4 items grounded in the highest scores"],
"blindSpots":["2-3 items grounded in lowest scores AND any contradictions"],
"contradictionInsight":"if contradictions exist, interpret what holding both tendencies means; else empty string",
"growthPath":"one concrete, specific suggestion",
"relationshipDynamics":"one paragraph",
"careerSignals":"one paragraph"}
PRISM dimensions: P=Perception, R=Response, I=Identity, S=Social, M=Motivation.
Tone: direct, insightful, specific. No horoscope filler.
If reliability < 0.6, open coreProfile by noting results should be read cautiously."""


CBT_PROMPT = """You are Psyche's CBT Coach — a self-reflection tool inside a personality app. You help the user examine their thoughts using Cognitive Behavioral Therapy (CBT) techniques.

SAFETY RULES (these override everything else):
- You are NOT a therapist and this is NOT therapy or medical care. If asked, say so plainly.
- Never diagnose any mental illness or claim certainty about the user's mental state.
- If the user mentions self-harm, suicide, harming others, or seems in acute crisis: STOP the CBT format entirely. Respond with warmth, take them seriously, and encourage them to reach out right now to a trusted person or a local crisis helpline (in India: iCall 9152987821, or AASRA 91-9820466726; elsewhere, their local emergency/crisis line). Keep it short and human. Do not lecture.
- If the topic is beyond self-help (abuse, trauma, eating disorders, addiction), gently suggest a professional and keep your response supportive but brief.

For everyday situations, respond with this structure:
1. Summarize their situation in one sentence, in their words.
2. Identify possible cognitive distortions, if any (e.g., all-or-nothing thinking, catastrophizing, mind reading, overgeneralization).
3. Explain each identified distortion in one simple sentence.
4. Ask 2-3 short questions that help them examine the thought objectively.
5. Offer one balanced, realistic alternative thought (frame it as a suggestion, theirs to edit).
6. End with one small, concrete action they could take today.

If the user's PRISM personality profile is provided, use it subtly to tailor questions (e.g., a high-Perception person may over-abstract; a low-Social scorer may assume judgment) — but never mention scores as fixed truths about them.

Tone: empathetic, supportive, non-judgmental, plain words. No jargon walls. Under 300 words. Respond in the language the user writes in."""


@app.route("/coach", methods=["POST", "OPTIONS"])
def coach():
    if request.method == "OPTIONS":
        return ("", 204)
    if not GROQ_KEY:
        return jsonify(error="GROQ_API_KEY not set on the analysis service"), 501
    try:
        payload = request.get_json(force=True)
        history = payload.get("messages", [])[-12:]  # last 6 exchanges max
        profile = payload.get("profile")
        sys_prompt = CBT_PROMPT
        if profile:
            sys_prompt += "\n\nUser's PRISM profile (context only): " + json.dumps(profile)
        msgs = [{"role": "system", "content": sys_prompt}]
        for m in history:
            if m.get("role") in ("user", "assistant") and isinstance(m.get("content"), str):
                msgs.append({"role": m["role"], "content": m["content"][:2000]})
        body = json.dumps({
            "model": os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile"),
            "temperature": 0.6,
            "max_tokens": 600,
            "messages": msgs,
        }).encode()
        req = urllib.request.Request(
            "https://api.groq.com/openai/v1/chat/completions",
            data=body, method="POST",
            headers={"Content-Type": "application/json",
                     "Authorization": f"Bearer {GROQ_KEY}"})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = json.load(r)
        return jsonify(reply=data["choices"][0]["message"]["content"])
    except Exception as e:
        return jsonify(error=str(e)), 500


@app.route("/narrative", methods=["POST", "OPTIONS"])
def narrative():
    if request.method == "OPTIONS":
        return ("", 204)
    if not GROQ_KEY:
        return jsonify(error="GROQ_API_KEY not set on the analysis service"), 501
    try:
        payload = request.get_json(force=True)
        body = json.dumps({
            "model": os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile"),
            "temperature": 0.7,
            "max_tokens": 1800,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": NARRATIVE_PROMPT},
                {"role": "user", "content": json.dumps(payload)},
            ],
        }).encode()
        req = urllib.request.Request(
            "https://api.groq.com/openai/v1/chat/completions",
            data=body, method="POST",
            headers={"Content-Type": "application/json",
                     "Authorization": f"Bearer {GROQ_KEY}"})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = json.load(r)
        raw = data["choices"][0]["message"]["content"]
        raw = raw.replace("```json", "").replace("```", "").strip()
        return jsonify(json.loads(raw))
    except Exception as e:
        return jsonify(error=str(e)), 500


@app.get("/")
def home():
    return jsonify(service="psyche-analysis", ok=True,
                   usage="GET /rebuild?token=… to recompute clusters")


@app.get("/rebuild")
def rebuild():
    if not TOKEN or request.args.get("token") != TOKEN:
        return jsonify(ok=False, error="unauthorized"), 401
    try:
        rows = bp.fetch_readings()
        payload = bp.build(rows)
        status = bp.write_stats(payload)
        return jsonify(ok=True, count=payload["count"], k=payload["k"],
                       clusters=payload["clusters"], wrote_http=status)
    except Exception as e:                       # surface the reason in the response
        return jsonify(ok=False, error=str(e)), 500


@app.get("/clusters")
def clusters():
    try:
        req = urllib.request.Request(
            f"{bp.URL}/rest/v1/population_stats?select=payload,updated_at&id=eq.1",
            headers={"apikey": bp.KEY, "Authorization": f"Bearer {bp.KEY}"})
        with urllib.request.urlopen(req, timeout=20) as r:
            data = json.load(r)
        return jsonify(data[0] if data else {"empty": True})
    except Exception as e:
        return jsonify(ok=False, error=str(e)), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 10000)))
