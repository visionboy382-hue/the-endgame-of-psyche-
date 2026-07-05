/* ============================================================
   PSYCHE v32  ·  PRISM personality engine
   Framework & app by Aryan S
   Self-contained · offline · zero AI / zero network dependency
   ============================================================ */
(function () {
'use strict';

var APP_VERSION = 'v45';

/* ---------------- author / credit ---------------- */
var AUTHOR = { name: 'Aryan S', tagline: 'Framework & app by Aryan S', link: '' };

/* ---------------- storage (localStorage + memory fallback) ---------------- */
var Store = (function () {
  var mem = {}, ok = false;
  try { localStorage.setItem('__p', '1'); localStorage.removeItem('__p'); ok = true; } catch (e) { ok = false; }
  return {
    get: function (k) { try { return ok ? localStorage.getItem(k) : (k in mem ? mem[k] : null); } catch (e) { return mem[k] || null; } },
    set: function (k, v) { try { ok ? localStorage.setItem(k, v) : (mem[k] = v); } catch (e) { mem[k] = v; } },
    del: function (k) { try { ok ? localStorage.removeItem(k) : (delete mem[k]); } catch (e) { delete mem[k]; } }
  };
})();
var K = { result: 'psyche.result', journal: 'psyche.journal', progress: 'psyche.progress', settings: 'psyche.settings', seen: 'psyche.seen' };

/* ---------------- DATA: dimensions, facets, traits ---------------- */
var DIM_ORDER = ['P', 'R', 'I', 'S', 'M'];
var DIMS = {
  P: { name: 'Perception', color: 'var(--P)', blurb: 'How you take in the world.', facets: {
    abstraction:   { name: 'Abstraction',   hi: ['Conceptual', 'Lives in ideas, models, and what-could-be.'],          lo: ['Concrete', 'Trusts the tangible, the literal, the proven.'] },
    curiosity:     { name: 'Curiosity',     hi: ['Explorer', 'Pulled toward the new and the unknown.'],                 lo: ['Settled', 'Content within the known and familiar.'] },
    attention:     { name: 'Attention',     hi: ['Panoramic', 'Scans wide; sees the whole field at once.'],            lo: ['Focused', 'Narrows in; one thing, fully.'] },
    intuition:     { name: 'Intuition',     hi: ['Pattern-reader', 'Reads between the lines, senses the whole.'],      lo: ['Literalist', 'Takes things at face value, as stated.'] }
  }},
  R: { name: 'Response', color: 'var(--R)', blurb: 'How you react and move.', facets: {
    tempo:         { name: 'Tempo',         hi: ['Quick', 'Decides on the move and adjusts as you go.'],               lo: ['Measured', 'Pauses, weighs, then acts.'] },
    expression:    { name: 'Expression',    hi: ['Expressive', 'Shows what is inside, openly.'],                       lo: ['Reserved', 'Keeps the inner world inner.'] },
    adaptability:  { name: 'Adaptability',  hi: ['Fluid', 'Bends with the moment, improvises.'],                       lo: ['Steady', 'Holds the plan, resists the swerve.'] },
    risk:          { name: 'Risk',          hi: ['Bold', 'Leans into the bet and the leap.'],                          lo: ['Cautious', 'Protects the downside first.'] }
  }},
  I: { name: 'Identity', color: 'var(--I)', blurb: 'Your sense of self.', facets: {
    autonomy:      { name: 'Autonomy',      hi: ['Independent', 'Steers by an inner compass.'],                        lo: ['Yielding', 'Defers to the lead and judgment of others.'] },
    conviction:    { name: 'Conviction',    hi: ['Resolute', 'Holds beliefs firmly; hard to move.'],                   lo: ['Open', 'Holds beliefs loosely; easily revised.'] },
    distinct:      { name: 'Distinctiveness', hi: ['Singular', 'Wants to stand apart, unmistakable.'],                 lo: ['Belonging', 'Wants to fit and to be of the group.'] },
    stability:     { name: 'Stability',     hi: ['Grounded', 'A stable, continuous sense of self.'],                   lo: ['Fluid', 'A self that shifts with context.'] }
  }},
  S: { name: 'Social', color: 'var(--S)', blurb: 'How you relate to others.', facets: {
    warmth:        { name: 'Warmth',        hi: ['Warm', 'Leads with care and openness.'],                            lo: ['Detached', 'Keeps a cool, measured distance.'] },
    gregarious:    { name: 'Gregariousness', hi: ['Sociable', 'Energized by people and gathering.'],                  lo: ['Solitary', 'Restored by space and solitude.'] },
    empathy:       { name: 'Empathy',       hi: ['Attuned', 'Feels what others feel, quickly.'],                       lo: ['Objective', 'Reads situations head over heart.'] },
    harmony:       { name: 'Harmony',       hi: ['Accommodating', 'Smooths friction; seeks the peace.'],               lo: ['Frank', 'Says the hard thing; holds the line.'] }
  }},
  M: { name: 'Motivation', color: 'var(--M)', blurb: 'What drives you forward.', facets: {
    drive:         { name: 'Drive',         hi: ['Striving', 'Always reaching for the next rung.'],                    lo: ['Content', 'At ease with enough.'] },
    discipline:    { name: 'Discipline',    hi: ['Structured', 'Runs on systems, plans, and order.'],                  lo: ['Spontaneous', 'Runs on impulse and the open day.'] },
    ambition:      { name: 'Ambition',      hi: ['Ambitious', 'Aims big; thinks in empires.'],                         lo: ['Modest', 'Aims true; thinks in enough.'] },
    persistence:   { name: 'Persistence',   hi: ['Relentless', 'Finishes what starts; outlasts.'],                     lo: ['Mercurial', 'Chases the spark; moves on fast.'] }
  }}
};

/* ---------------- QUESTIONS (40 · 2 per facet) ---------------- */
function Q(t, f, d) { return { t: t, f: f, d: d }; }
var QUESTIONS = [
  Q("I'd rather explore a theory than work through a checklist of facts.", 'P.abstraction', 1),
  Q("I trust what I can see and touch over what I can imagine.", 'P.abstraction', -1),
  Q("New and unfamiliar things pull me in.", 'P.curiosity', 1),
  Q("I'm happiest sticking with what I already know works.", 'P.curiosity', -1),
  Q("I naturally take in the whole situation, not just one part.", 'P.attention', 1),
  Q("I lock onto one thing and tune everything else out.", 'P.attention', -1),
  Q("I often sense the pattern before I can explain it.", 'P.intuition', 1),
  Q("I take things literally, exactly as they're said.", 'P.intuition', -1),

  Q("I decide quickly and adjust as I go.", 'R.tempo', 1),
  Q("I like to sit with a decision before I make it.", 'R.tempo', -1),
  Q("People can easily tell what I'm feeling.", 'R.expression', 1),
  Q("I keep my reactions to myself.", 'R.expression', -1),
  Q("I improvise comfortably when plans change.", 'R.adaptability', 1),
  Q("I prefer to stick to the plan once it's set.", 'R.adaptability', -1),
  Q("I'm drawn to bold bets, even risky ones.", 'R.risk', 1),
  Q("I protect against the downside before I act.", 'R.risk', -1),

  Q("I steer by my own judgment, not the crowd's.", 'I.autonomy', 1),
  Q("I usually defer to what others think is best.", 'I.autonomy', -1),
  Q("Once I believe something, I'm hard to move.", 'I.conviction', 1),
  Q("I change my mind easily when I hear a good point.", 'I.conviction', -1),
  Q("I want to stand apart from everyone else.", 'I.distinct', 1),
  Q("I'd rather blend in and belong.", 'I.distinct', -1),
  Q("Who I am stays the same across every situation.", 'I.stability', 1),
  Q("I feel like a different person depending on where I am.", 'I.stability', -1),

  Q("I lead with warmth toward people I meet.", 'S.warmth', 1),
  Q("I keep a cool distance until people earn closeness.", 'S.warmth', -1),
  Q("Being around people energizes me.", 'S.gregarious', 1),
  Q("I recharge best when I'm alone.", 'S.gregarious', -1),
  Q("I feel other people's emotions almost as my own.", 'S.empathy', 1),
  Q("I read situations with my head before my heart.", 'S.empathy', -1),
  Q("I'll smooth over conflict to keep the peace.", 'S.harmony', 1),
  Q("I'll say the hard thing even if it causes friction.", 'S.harmony', -1),

  Q("I'm always reaching for the next goal.", 'M.drive', 1),
  Q("I'm content once I have enough.", 'M.drive', -1),
  Q("I run my life on systems and plans.", 'M.discipline', 1),
  Q("I'd rather keep my days open and spontaneous.", 'M.discipline', -1),
  Q("I think big — I want to build something large.", 'M.ambition', 1),
  Q("I aim for what's enough, not what's grand.", 'M.ambition', -1),
  Q("I finish what I start, even when it drags.", 'M.persistence', 1),
  Q("I chase what excites me and move on quickly.", 'M.persistence', -1)
];

/* ---------------- ARCHETYPES (21) ---------------- */
function A(name, tag, desc, str, shadow, stress, growth) {
  return { name: name, tag: tag, desc: desc, strengths: str, shadow: shadow, stress: stress, growth: growth };
}
var ARCH = {
  P: {
    R: A('The Oracle', 'Perception-led · Response-driven', "You read the room before it speaks and act on what others haven't noticed yet. Insight arrives fast, and you move on it.", ['Pattern recognition', 'Fast read of people', 'Timely instinct'], "Can leap on a hunch before it's checked.", "retreats into overthinking and second-guessing.", "Slow down just enough to verify the signal."),
    I: A('The Visionary', 'Perception-led · Identity-driven', "You see futures others can't, and you're certain enough to chase them. Inner conviction turns vision into direction.", ['Big-picture sight', 'Conviction', 'Originality'], "May dismiss feedback that doesn't fit the vision.", "becomes rigid and isolated when challenged.", "Pressure-test the vision against reality."),
    S: A('The Empath', 'Perception-led · Social-driven', "You perceive what people feel before they say it, and you move to meet them there. Attunement is your instrument.", ['Emotional radar', 'Deep listening', 'Reads subtext'], "Absorbs others' states until your own blur.", "withdraws or over-gives when overwhelmed.", "Guard the line between their feelings and yours."),
    M: A('The Seeker', 'Perception-led · Motivation-driven', "You're driven by the hunt for understanding — always one question deeper. Curiosity is the engine; insight is the prize.", ['Relentless curiosity', 'Synthesis', 'Self-direction'], "Starts more threads than you finish.", "scatters across too many open questions.", "Convert questions into one finished answer.")
  },
  R: {
    P: A('The Improviser', 'Response-led · Perception-driven', "You think on your feet and read the moment to do it. Plans are optional; presence is everything.", ['Adaptability', 'Quick wit', 'Grace under change'], "Allergic to the structure that would help you.", "reacts instead of choosing.", "Build a little scaffolding before the jump."),
    I: A('The Catalyst', 'Response-led · Identity-driven', "You move first and you mean it. Action plus conviction makes you the spark others follow.", ['Initiative', 'Decisiveness', 'Momentum'], "Acts before the room is ready.", "pushes harder the moment it's resisted.", "Pair the push with a pause."),
    S: A('The Performer', 'Response-led · Social-driven', "You light up a room and feed off the exchange. Expression and people are your current.", ['Charisma', 'Expressiveness', 'Read of an audience'], "Can need the spotlight to feel real.", "performs even when you should rest.", "Find a self that exists off-stage."),
    M: A('The Striker', 'Response-led · Motivation-driven', "You convert drive into immediate action. When others deliberate, you've already started.", ['Bias to action', 'Drive', 'Execution speed'], "Moves so fast you skip the map.", "burns out chasing the next hit.", "Aim before you fire.")
  },
  I: {
    P: A('The Philosopher', 'Identity-led · Perception-driven', "You're anchored in who you are and forever examining why. Conviction meets contemplation.", ['Depth', 'Principled', 'Independent thought'], "Lives in the head, late to act.", "detaches into pure analysis.", "Let an idea touch the world."),
    R: A('The Maverick', 'Identity-led · Response-driven', "You know who you are and you act on it — rules be damned. Independence with a motor.", ['Boldness', 'Authenticity', 'Self-trust'], "Breaks things that didn't need breaking.", "doubles down when cornered.", "Pick which rules are worth the fight."),
    S: A('The Sovereign', 'Identity-led · Social-driven', "You hold a strong center and gather people around it. Self-defined, yet built to lead.", ['Presence', 'Inspires loyalty', 'Steady identity'], "Can mistake your way for the only way.", "controls rather than trusts.", "Lead by widening, not narrowing."),
    M: A('The Architect', 'Identity-led · Motivation-driven', "You build systems others end up living inside. A strong sense of self plus long-range drive — you design the future, then construct it.", ['Systems thinking', 'Long-horizon vision', 'Self-reliant drive'], "Can over-build and under-ship; perfection delays the launch.", "withdraws into the blueprint when overwhelmed.", "Ship the imperfect version — completion compounds.")
  },
  S: {
    P: A('The Diplomat', 'Social-led · Perception-driven', "You sense the currents between people and steer them gently. Harmony guided by insight.", ['Tact', 'Mediation', 'Social foresight'], "Avoids the conflict that's necessary.", "goes quiet and accommodates too much.", "Let honesty share the wheel with peace."),
    R: A('The Host', 'Social-led · Response-driven', "You bring people together and keep the energy moving. Connection is your craft, in real time.", ['Warmth', 'Brings people in', 'Lively presence'], "Finds it hard to be alone with yourself.", "over-extends to keep everyone happy.", "Host yourself sometimes, too."),
    I: A('The Anchor', 'Social-led · Identity-driven', "You're the steady one others orbit — warm, but rooted in a clear self.", ['Reliability', 'Loyalty', 'Calm in others\u2019 storms'], "Carries weight that isn't yours to carry.", "suppresses your own needs.", "Let people anchor you back."),
    M: A('The Mobilizer', 'Social-led · Motivation-driven', "You rally people toward a goal and won't let the group lose heart. Connection in service of a mission.", ['Galvanizing', 'Team drive', 'Follow-through with people'], "Pushes the group past its limits.", "takes the mission's setbacks personally.", "Pace the people, not just the goal.")
  },
  M: {
    P: A('The Strategist', 'Motivation-led · Perception-driven', "You play several moves ahead and act on the read. Ambition guided by a wide, sharp eye.", ['Foresight', 'Planning', 'Calm calculation'], "Can wait too long for the perfect moment.", "over-plans and under-commits.", "Trade some certainty for momentum."),
    R: A('The Driver', 'Motivation-led · Response-driven', "You want it and you go get it — now. Pure forward force.", ['Energy', 'Decisiveness', 'Closing power'], "Runs over nuance and people.", "equates rest with failure.", "Let the engine idle without guilt."),
    I: A('The Founder', 'Motivation-led · Identity-driven', "You're built to start things and stake your identity on them. Ambition fused with self.", ['Vision', 'Ownership', 'Resilience'], "Ties self-worth to the outcome.", "isolates under the load.", "Separate who you are from what you build."),
    S: A('The Champion', 'Motivation-led · Social-driven', "You chase big goals and bring everyone with you. Drive that lifts the room.", ['Inspiring drive', 'Generous ambition', 'Team lift'], "Overcommits to too many causes.", "depletes giving more than you have.", "Choose the few worth your fire.")
  },
  PRISM: A('The Prism', 'Evenly refracted', "No single dimension owns you — you flex across all five. Rare, versatile, and hard to pin down; your strength is range itself.", ['Versatility', 'Balance', 'Range'], "Without a clear center, focus can drift.", "spreads thin trying to be everything.", "Choose a lead dimension for each season."),

  PURE: {
    P: A('The Witness', 'Perception, undiluted', "You perceive far more than you reveal. The world moves through you as signal — noticed, weighed, understood — long before you decide whether to act on any of it.", ['Total awareness', 'Clarity under noise', 'Sees what others miss'], "Watches so long the moment to act slips past.", "disappears into observation and stops engaging.", "Awareness is only half the loop — close it with a choice."),
    R: A('The Live Wire', 'Response, undiluted', "You are pure motion. Stimulus becomes action with almost no gap between — you meet the world by moving through it, and stillness feels like static on the line.", ['Instant reaction', 'Boundless energy', 'Alive in the moment'], "Reacts to everything, chooses almost nothing.", "spins faster and faster with nowhere to land.", "Insert one breath between the spark and the strike."),
    I: A('The Compass', 'Identity, undiluted', "You are guided entirely from within. External weather barely moves your needle — you always know which way is true north, even when every voice in the room disagrees.", ['Unshakeable self', 'Inner direction', 'Immune to pressure'], "So sure of your north that other maps look wrong.", "hardens into stubbornness and stops listening.", "A compass still needs a landscape — let the world inform the self."),
    S: A('The Weaver', 'Social, undiluted', "You live in the space between people. Connection isn't something you do — it's how you exist, threading warmth and belonging into every room you enter.", ['Effortless connection', 'Deep belonging', 'Weaves people together'], "So defined by others that your own thread thins.", "loses yourself trying to hold everyone together.", "Weave a self that stands even when the room empties."),
    M: A('The Engine', 'Motivation, undiluted', "You are drive with the housing off. There is always a next goal, a next climb, a next thing to want — and the wanting itself is what carries you forward.", ['Relentless drive', 'Never coasts', 'Turns want into motion'], "Reaches the summit and can't stop to enjoy it.", "redlines and mistakes exhaustion for effort.", "A resting engine is not a broken one.")
  },

  TWIN: {
    PR: A('The Flow', 'Perception + Response, in balance', "You read and react in a single unbroken motion. There's no visible gap between noticing and doing — you meet each moment exactly as it arrives.", ['Seamless timing', 'Present and precise', 'Effortless adaptation'], "So in-the-moment that the long game slips away.", "over-reacts to every ripple in the current.", "Let some signals pass without a response."),
    PI: A('The Sage', 'Perception + Identity, in balance', "You see clearly and you know yourself — insight anchored in conviction. You understand the world and your place in it, and rarely mistake one for the other.", ['Grounded insight', 'Self-aware', 'Quiet authority'], "Certainty can calcify into knowing better than everyone.", "retreats inward and observes instead of acting.", "Wisdom unspoken helps no one — offer it."),
    PS: A('The Confidant', 'Perception + Social, in balance', "You read people deeply and hold them warmly. Others tell you things they haven't told themselves — because you see them clearly and never use it against them.", ['Reads people truly', 'Trusted deeply', 'Warm perception'], "Carries everyone's secrets and none of your own.", "absorbs others' weight until you sink under it.", "Be seen as fully as you see."),
    PM: A('The Pathfinder', 'Perception + Motivation, in balance', "You see the route and you move on it. Curiosity and drive pull the same way — you don't just understand the terrain, you cross it.", ['Sees the way through', 'Driven curiosity', 'Insight into progress'], "Always finding a new path, rarely finishing one.", "chases understanding instead of the goal.", "The best path is the one you walk to the end."),
    RI: A('The Firebrand', 'Response + Identity, in balance', "You act, and you act as yourself — no gap between conviction and motion. When you believe it, the room knows within seconds, because you're already moving.", ['Bold and authentic', 'Acts on conviction', 'Unfiltered force'], "Certainty plus speed leaves scorch marks.", "hardens and pushes when you should pause.", "Aim the fire before you light it."),
    RS: A('The Spark', 'Response + Social, in balance', "You bring the charge and the people at once. Energy and connection are the same current in you — rooms lift when you arrive, and you feel them lift you back.", ['Electric presence', 'Energizes the room', 'Connects in motion'], "Needs the buzz to feel switched on.", "performs harder the more drained you get.", "You're still lit when no one's watching."),
    RM: A('The Dynamo', 'Response + Motivation, in balance', "You are action and ambition fused — you want it and you're already doing it. Where others plan the sprint, you're a lap ahead on pure forward charge.", ['Unstoppable momentum', 'Wants it, does it', 'High output'], "Speed hides that you never chose the direction.", "equates slowing down with losing.", "Point the momentum before you spend it."),
    IS: A('The Pillar', 'Identity + Social, in balance', "You hold a strong center and hold people to it. Rooted in a clear self, yet built for belonging — others steady themselves against you without you bending.", ['Steady and warm', 'Rooted belonging', 'Others lean on you'], "Bears weight that was never yours to carry.", "props everyone up while quietly running empty.", "Let the people you hold hold you back."),
    IM: A('The Pioneer', 'Identity + Motivation, in balance', "You forge your own road and drive down it hard. Self-defined and self-propelled — you don't wait for permission or a map, you make both as you go.", ['Forges own path', 'Self-propelled', 'Fearless start'], "So self-sufficient that help feels like failure.", "isolates and shoulders the whole load.", "The frontier is less lonely with company."),
    SM: A('The Captain', 'Social + Motivation, in balance', "You drive toward the goal and carry the crew with you. Ambition and belonging pull together — you won't reach the summit alone, and you won't leave anyone at base camp.", ['Leads with heart', 'Drives the team', 'Brings everyone up'], "Takes the whole crew's outcome as your burden.", "pushes the group past where it wants to go.", "Set the pace for the people, not just the peak.")
  }
};

/* ---------------- ENGINE ---------------- */
var Engine = {
  facetKeys: function () {
    var out = [];
    DIM_ORDER.forEach(function (d) { Object.keys(DIMS[d].facets).forEach(function (f) { out.push(d + '.' + f); }); });
    return out;
  },
  score: function (answers) {
    var facets = {};
    Engine.facetKeys().forEach(function (key) {
      var qs = QUESTIONS.filter(function (q) { return q.f === key; });
      var raw = 0;
      qs.forEach(function (q) { var v = answers[QUESTIONS.indexOf(q)]; if (v == null) v = 3; raw += (v - 3) * q.d; });
      var max = qs.length * 2;
      facets[key] = Math.round(((raw + max) / (2 * max)) * 100);
    });
    var dims = {};
    DIM_ORDER.forEach(function (d) {
      var fk = Object.keys(DIMS[d].facets).map(function (f) { return d + '.' + f; });
      var sum = fk.reduce(function (a, k) { return a + facets[k]; }, 0);
      dims[d] = Math.round(sum / fk.length);
    });
    return { dims: dims, facets: facets };
  },
  quality: function (answers) {
    var vals = QUESTIONS.map(function (q, i) { var v = answers[i]; return v == null ? 3 : v; });
    var n = vals.length;
    var mean = vals.reduce(function (a, b) { return a + b; }, 0) / n;
    var engagement = vals.reduce(function (a, v) { return a + Math.abs(v - 3); }, 0) / n / 2;
    var spread = Math.sqrt(vals.reduce(function (a, v) { return a + (v - mean) * (v - mean); }, 0) / n);
    var fvars = [];
    Engine.facetKeys().forEach(function (key) {
      var qs = QUESTIONS.filter(function (q) { return q.f === key; });
      var fa = qs.map(function (q) { var v = answers[QUESTIONS.indexOf(q)]; return v == null ? 3 : v; });
      var fm = fa.reduce(function (a, b) { return a + b; }, 0) / fa.length;
      fvars.push(fa.reduce(function (a, v) { return a + (v - fm) * (v - fm); }, 0) / fa.length);
    });
    var consistency = Math.max(0, Math.min(1, 1 - (fvars.reduce(function (a, b) { return a + b; }, 0) / fvars.length) / 4));
    return { engagement: engagement, spread: spread, consistency: consistency, straightLining: engagement < 0.12 || spread < 0.35 };
  },
  match: function (dims, quality) {
    var ranked = DIM_ORDER.slice().sort(function (a, b) { return dims[b] - dims[a]; });
    var hi = dims[ranked[0]], lo = dims[ranked[4]], spread = hi - lo;
    var primary = ranked[0], secondary = ranked[1], gap = dims[primary] - dims[secondary];
    var key, arche;
    if (spread < 10) { key = 'PRISM'; arche = ARCH.PRISM; }
    else if (gap >= 18) { key = 'PURE_' + primary; arche = ARCH.PURE[primary]; }
    else if (gap <= 6) {
      var pr = (DIM_ORDER.indexOf(primary) < DIM_ORDER.indexOf(secondary)) ? primary + secondary : secondary + primary;
      key = 'TWIN_' + pr; arche = ARCH.TWIN[pr];
    }
    else { key = primary + secondary; arche = ARCH[primary][secondary]; }
    var sep = gap / 100, spr = spread / 100;
    var cons = quality ? quality.consistency : 0.7, eng = quality ? quality.engagement : 0.6;
    var base = (0.45 * sep + 0.25 * spr + 0.30 * cons) * (0.4 + 0.6 * eng);
    if (quality && quality.straightLining) base *= 0.35;
    var conf = Math.max(5, Math.min(99, Math.round(base * 100)));
    return { key: key, arche: arche, primary: primary, secondary: secondary, code: archeMeta(key).code, confidence: conf, lowSignal: !!(quality && quality.straightLining) };
  },
  signatureTraits: function (facets) {
    var out = [];
    Engine.facetKeys().forEach(function (key) {
      var parts = key.split('.'), dim = parts[0], fk = parts[1];
      var s = facets[key], dev = s - 50, fac = DIMS[dim].facets[fk];
      if (Math.abs(dev) >= 14) out.push({ dim: dim, color: DIMS[dim].color, name: (dev > 0 ? fac.hi[0] : fac.lo[0]), dev: Math.abs(dev) });
    });
    out.sort(function (a, b) { return b.dev - a.dev; });
    return out.slice(0, 6);
  },
  compatibility: function (a, b, an, bn) {
    var diffs = {}, sum = 0;
    DIM_ORDER.forEach(function (d) { diffs[d] = Math.abs(a[d] - b[d]); sum += diffs[d]; });
    var avg = sum / 5;
    var score = Math.round(Math.max(32, Math.min(97, 100 - avg * 0.72)));
    var notes = [];
    // shared strength
    var shared = DIM_ORDER.filter(function (d) { return a[d] >= 60 && b[d] >= 60; })
      .sort(function (x, y) { return (a[y] + b[y]) - (a[x] + b[x]); });
    if (shared.length) notes.push({ t: 'Shared ground', p: 'You both run high on ' + DIMS[shared[0]].name + '. It\u2019s easy, instinctive territory between you.' });
    // complement
    var comp = DIM_ORDER.slice().sort(function (x, y) { return diffs[y] - diffs[x]; })[0];
    if (diffs[comp] >= 22) {
      var hi = a[comp] >= b[comp] ? an : bn, loN = a[comp] >= b[comp] ? bn : an;
      notes.push({ t: 'Natural division', p: hi + ' leads in ' + DIMS[comp].name + ' where ' + loN + ' steps back — complementary, if you let it be.' });
    }
    // friction
    if (a.I >= 66 && b.I >= 66) notes.push({ t: 'Watch: two centers', p: 'Strong identities on both sides — give each other room to lead.' });
    else if (a.S < 42 && b.S < 42) notes.push({ t: 'Watch: distance', p: 'Neither of you reaches out first. Someone has to make the call.' });
    else if (diffs.R >= 26) notes.push({ t: 'Watch: pace', p: 'One moves fast, one moves measured. Name the tempo gap early.' });
    if (notes.length < 2) notes.push({ t: 'Quiet balance', p: 'No loud clashes here — the work is keeping it from going flat.' });
    return { score: score, notes: notes.slice(0, 3) };
  },
  exemplar: function (archKey) {
    var dims = { P: 45, R: 45, I: 45, S: 45, M: 45 };
    if (archKey === 'PRISM') { DIM_ORDER.forEach(function (d) { dims[d] = 55; }); return dims; }
    if (archKey.indexOf('PURE_') === 0) { dims[archKey.slice(5)] = 90; return dims; }
    if (archKey.indexOf('TWIN_') === 0) { dims[archKey[5]] = 80; dims[archKey[6]] = 77; return dims; }
    dims[archKey[0]] = 84; dims[archKey[1]] = 70;
    return dims;
  }
};

/* ---------------- STATE ---------------- */
var state = {
  tab: 'home',
  result: load(K.result),
  journal: load(K.journal) || [],
  progress: load(K.progress),
  settings: (function () { var s = load(K.settings) || {}; if (!s._v42) { s.dark = true; s._v42 = 1; try { save(K.settings, s); } catch (e) {} } return s; })()
};
function load(k) { var v = Store.get(k); try { return v ? JSON.parse(v) : null; } catch (e) { return null; } }
function save(k, v) { Store.set(k, JSON.stringify(v)); }

/* ---------------- helpers ---------------- */
var $ = function (s, r) { return (r || document).querySelector(s); };
function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
function fmtDate(ts) { var d = new Date(ts); return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }); }
function initials(name) { return name.replace(/^The\s+/, '').slice(0, 1).toUpperCase(); }
function toast(msg) {
  var t = el('<div class="toast">' + esc(msg) + '</div>'); $('#app').appendChild(t);
  setTimeout(function () { t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 250); }, 1700);
}

/* ---------------- spectrum + radar render ---------------- */
function spectrumHTML(dims) {
  return '<div class="spectrum">' + DIM_ORDER.map(function (d) {
    return '<div class="sbar"><div class="lab"><b>' + DIMS[d].name + '</b><span class="v">' + dims[d] + '</span></div>' +
      '<div class="track"><div class="fill" data-w="' + dims[d] + '" style="background:' + DIMS[d].color + '"></div></div></div>';
  }).join('') + '</div>';
}

function fingerprintHTML(dims) {
  var total = DIM_ORDER.reduce(function (a, d) { return a + Math.max(1, dims[d]); }, 0);
  var segs = DIM_ORDER.map(function (d) {
    var w = (Math.max(1, dims[d]) / total * 100).toFixed(2);
    return '<span style="width:' + w + '%;background:' + DIMS[d].color + '" title="' + DIMS[d].name + ' \u00b7 ' + dims[d] + '"></span>';
  }).join('');
  var letters = DIM_ORDER.map(function (d) {
    return '<span style="color:' + DIMS[d].color + '">' + d + '</span>';
  }).join('');
  return '<div class="fp"><div class="fp-glow"></div><div class="fp-band">' + segs + '</div>' +
    '<div class="fp-letters">' + letters + '</div>' +
    '<div class="fp-cap">Your spectral fingerprint</div></div>';
}
function animateFills(root) {
  (root || document).querySelectorAll('.fill[data-w]').forEach(function (f) {
    requestAnimationFrame(function () { f.style.width = f.getAttribute('data-w') + '%'; });
  });
}
function radarSVG(dims, size) {
  size = size || 230; var c = size / 2, R = c - 30;
  var pts = DIM_ORDER.map(function (d, i) {
    var ang = -Math.PI / 2 + i * (2 * Math.PI / 5);
    var r = R * (dims[d] / 100);
    return [c + r * Math.cos(ang), c + r * Math.sin(ang)];
  });
  var axis = DIM_ORDER.map(function (d, i) {
    var ang = -Math.PI / 2 + i * (2 * Math.PI / 5);
    var x = c + R * Math.cos(ang), y = c + R * Math.sin(ang);
    var lx = c + (R + 16) * Math.cos(ang), ly = c + (R + 16) * Math.sin(ang);
    return { x: x, y: y, lx: lx, ly: ly, d: d, ang: ang };
  });
  var grid = [0.25, 0.5, 0.75, 1].map(function (g) {
    var p = DIM_ORDER.map(function (d, i) { var a = -Math.PI / 2 + i * (2 * Math.PI / 5); return (c + R * g * Math.cos(a)) + ',' + (c + R * g * Math.sin(a)); }).join(' ');
    return '<polygon points="' + p + '" fill="none" stroke="var(--line)" stroke-width="1"/>';
  }).join('');
  var spokes = axis.map(function (a) { return '<line x1="' + c + '" y1="' + c + '" x2="' + a.x + '" y2="' + a.y + '" stroke="var(--line)" stroke-width="1"/>'; }).join('');
  var poly = '<polygon points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="color-mix(in srgb,var(--accent) 14%,transparent)" stroke="var(--accent)" stroke-width="2"/>';
  var verts = pts.map(function (p, i) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4" fill="' + DIMS[DIM_ORDER[i]].color + '"/>'; }).join('');
  var labels = axis.map(function (a) {
    var anchor = Math.abs(a.lx - c) < 6 ? 'middle' : (a.lx > c ? 'start' : 'end');
    return '<text x="' + a.lx.toFixed(1) + '" y="' + (a.ly + 4).toFixed(1) + '" text-anchor="' + anchor + '" font-family="Space Mono,monospace" font-size="10" fill="var(--mut)">' + a.d + '</text>';
  }).join('');
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '">' + grid + spokes + poly + verts + labels + '</svg>';
}

/* ============================================================
   VIEWS
   ============================================================ */

/* ---- hardware back: in-app history ---- */
var MAIN_TABS = { home: 1, coach: 1, dump: 1, journal: 1 };
var _lastMain = 'home';
var _popNav = false;

function navback() {
  try { history.back(); } catch (e) { state.tab = _lastMain; render(); }
}

function pushNav() {
  if (_popNav) { _popNav = false; return; }
  try { history.pushState({ tab: state.tab, slide: state.introSlide || 0 }, ''); } catch (e) {}
}

window.addEventListener('popstate', function (ev) {
  _popNav = true;
  var s = ev.state;
  if (state.tab === 'intro' && (state.introSlide || 0) > 0) {
    state.introSlide--; render(); return;
  }
  if (s && s.tab) { state.tab = s.tab; state.introSlide = s.slide || 0; }
  else { state.tab = _lastMain; }
  render();
});


/* ---- native-style navigation transitions ---- */
var NAV_DEPTH = { intro: 0, guide: 1, reveal: 0, settings: 1, home: 0, coach: 0, dump: 0, journal: 0, you: 1, atlas: 1, match: 1,
  cbtwizard: 1, cbtcrisis: 1, cbtresult: 1, bdtriage: 1, bdboard: 1 };
var _prevTab = null;

function navAnimClass() {
  if (_prevTab === null || _prevTab === state.tab) return '';
  var from = NAV_DEPTH[_prevTab] || 0, to = NAV_DEPTH[state.tab] || 0;
  if (to > from) return 'nav-push';
  if (to < from) return 'nav-pop';
  return 'nav-fade';
}

function render() {
  var v = $('#view'); v.scrollTop = 0;
  var fn = ({ intro: viewIntroCine, guide: viewGuide, reveal: viewReveal, settings: viewSettings, home: viewHome, you: viewYou, atlas: viewAtlas, match: viewMatch, journal: viewJournal, coach: viewCoach, dump: viewDump, bdtriage: viewBdTriage, bdboard: viewBdBoard, cbtwizard: viewCbtWizard, cbtcrisis: function(){ return cbtCrisisHTML(); }, cbtresult: function(){ return cbtResultHTML(state.cbtLast); } })[state.tab];
  document.body.classList.toggle('in-intro', state.tab === 'intro' || state.tab === 'reveal');
  if (_prevTab !== null && _prevTab !== state.tab) pushNav();
  if (MAIN_TABS[state.tab]) _lastMain = state.tab;
  var navCls = navAnimClass();
  v.innerHTML = '<div class="pad' + (navCls ? ' ' + navCls : '') + '">' + fn() + '</div>';
  _prevTab = state.tab;
  var tabAlias = { cbtwizard: 'coach', cbtcrisis: 'coach', cbtresult: 'coach', bdtriage: 'dump', bdboard: 'dump', you: 'more', atlas: 'more', match: 'more' };
  var activeTab = tabAlias[state.tab] || state.tab;
  document.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('act', t.getAttribute('data-tab') === activeTab); });
  animateFills(v);
  if (state.tab === 'you' && state._mountYouViz) state._mountYouViz();
  if (state.tab === 'you' && state.result) { fillClusters(state.result); fillNarrative(state.result); }
  if (state.tab === 'match') mountMatch();
  var sb = document.getElementById('specband');
  if (sb) {
    if (state.result) {
      var pd = state.result.match.primary;
      sb.style.background = DIMS[pd].color;
      sb.style.left = ({ P: '8%', R: '28%', I: '48%', S: '68%', M: '86%' })[pd] || '64%';
    } else {
      sb.style.background = '';
      sb.style.left = '';
    }
  }
}

/* ---- HOME ---- */
function viewHome() {
  var hasResult = !!state.result;
  var ri = retestInfo();
  var readingNo = (state.journal || []).length;
  var resume = state.progress && Object.keys(state.progress.answers || {}).length
    ? '<button class="btn ghost mt8" data-action="resume">Resume reading \u00b7 ' + Object.keys(state.progress.answers).length + '/40</button>' : '';
  var nudge = (ri && ri.due) ? (
    '<div class="card pa mt18" style="border-color:var(--ink)"><div class="eb">Retest due</div>' +
    '<p class="sub mt8" style="font-size:13px">' + ri.days + ' days since your last reading \u2014 time to measure the drift.</p>' +
    '<button class="btn mt8" data-action="start">Take your monthly reading \u2192</button></div>') : '';
  var lastCard = hasResult ? (
    '<button class="card pa mt18" data-action="goyou" style="width:100%;text-align:left">' +
    '<div class="eb">Your latest reading</div>' +
    '<div class="arname" style="font-size:26px;margin-top:8px;color:' + DIMS[state.result.match.primary].color + '">' + esc(state.result.match.arche.name) + '</div>' +
    '<div class="artag">' + esc(state.result.match.arche.tag) + '</div></button>') : '';

  var stories =
    '<div class="hiw mt8">' +
    '<button class="st" data-action="start" style="width:100%;text-align:left;background:none;border:none;font-family:inherit;color:inherit;cursor:pointer"><span class="n">i</span><div><b>Take the assessment</b><p>Forty questions, seven minutes. Honest answers only.</p></div></button>' +
    '<button class="st" data-action="gocoach" style="width:100%;text-align:left;background:none;border:none;font-family:inherit;color:inherit;cursor:pointer"><span class="n">ii</span><div><b>Examine a thought</b><p>The CBT coach \u2014 catch the distortion, weigh the evidence.</p></div></button>' +
    '<button class="st" data-action="godump" style="width:100%;text-align:left;background:none;border:none;font-family:inherit;color:inherit;cursor:pointer"><span class="n">iii</span><div><b>Empty your mind</b><p>Braindump \u2014 everything out, sorted by your own hand.</p></div></button>' +
    '</div>';

  var dims = '<div class="mt24"><div class="seclabel">The five dimensions</div><div class="card pa" style="padding:6px 20px">' +
    DIM_ORDER.map(function (d) {
      var D = DIMS[d];
      return '<div class="dml"><span class="l" style="color:' + D.color + '">' + d + '</span>' +
        '<div><b>' + esc(D.name) + '</b><p>' + esc(D.blurb) + '</p></div></div>';
    }).join('') + '</div></div>';

  return '<div class="kick"><span>Psyche</span><span>' + (readingNo ? 'Reading N\u00ba ' + String(readingNo).padStart(3, '0') : 'First edition') + '</span></div>' +
    '<h1 class="disp mt14">The reading<br>of <em>you.</em></h1>' +
    '<p class="sub">Forty questions, five dimensions, one archetype \u2014 a personality profile written like a story worth keeping. Measured, not guessed.</p>' +
    '<div class="mastrule"></div>' +
    stories +
    '<button class="btn mt14" data-action="start">' + (hasResult ? 'Begin a new reading \u2192' : 'Begin the reading \u2192') + '</button>' +
    resume + lastCard + nudge + installNudgeHTML() +
    dims +
    '<div class="statrow">' +
      '<div class="sc"><b>40</b><small>Questions</small></div>' +
      '<div class="sc"><b>5</b><small>Dimensions</small></div>' +
      '<div class="sc"><b>36</b><small>Archetypes</small></div>' +
      '<div class="sc"><b>~7</b><small>Minutes</small></div>' +
    '</div>' +
    '<div class="colophon">' +
      '<svg class="mark" viewBox="0 0 42 30" width="42" height="30" fill="none"><line x1="2" y1="16" x2="12" y2="16" stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round"/><polygon points="17,6 26,26 8,26" fill="none" stroke="var(--ink)" stroke-width="1.4"/><g stroke-width="1.9" stroke-linecap="round"><line x1="22" y1="16" x2="40" y2="7" stroke="var(--P)"/><line x1="22" y1="16" x2="40" y2="11.5" stroke="var(--R)"/><line x1="22" y1="16" x2="40" y2="16" stroke="var(--I)"/><line x1="22" y1="16" x2="40" y2="20.5" stroke="var(--S)"/><line x1="22" y1="16" x2="40" y2="25" stroke="var(--M)"/></g></svg>' +
      '<div class="by">An instrument by <b>' + esc(AUTHOR.name) + '</b></div>' +
      '<div class="role">PRISM framework \u00b7 engine \u00b7 design</div>' +
    '</div>';
}

/* ---- ASSESSMENT ---- */
function startAssessment(resume) {
  if (!resume || !state.progress) { state.progress = { answers: {}, idx: 0 }; save(K.progress, state.progress); }
  renderAssessment();
}
function renderAssessment() {
  var p = state.progress, idx = p.idx, q = QUESTIONS[idx];
  var answered = Object.keys(p.answers).length;
  var labels = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];
  var dimKey = q.f.split('.')[0], dim = DIMS[dimKey];
  var opts = labels.map(function (lab, i) {
    var val = i + 1, sel = p.answers[idx] === val ? ' sel' : '';
    return '<button class="lk' + sel + '" data-answer="' + val + '"><span class="ind"></span>' + esc(lab) + '</button>';
  }).join('');
  var back = idx > 0 ? '<button class="btn ghost sm" data-action="qback" style="flex:none">← Back</button>' : '<span></span>';
  var html =
    '<div class="progress"><i style="width:' + (answered / QUESTIONS.length * 100) + '%"></i></div>' +
    '<div class="row" style="justify-content:space-between;align-items:center;margin-top:10px">' +
      '<span class="qcount">' + (idx + 1) + ' / ' + QUESTIONS.length + '</span>' +
      '<span class="qdim" style="color:' + dim.color + '">' + dim.name + '</span></div>' +
    '<div class="qtext">' + esc(q.t) + '</div>' +
    '<div class="likert">' + opts + '</div>' +
    '<div class="row mt24" style="justify-content:space-between;align-items:center">' + back +
      '<span class="mono" style="color:var(--faint)">tap an answer to continue</span></div>';
  $('#view').innerHTML = '<div class="pad screen-anim">' + html + '</div>';
}
function answer(val) {
  var p = state.progress; p.answers[p.idx] = val; save(K.progress, p);
  setTimeout(function () {
    if (p.idx < QUESTIONS.length - 1) { p.idx++; save(K.progress, p); renderAssessment(); }
    else { finishAssessment(); }
  }, 180);
}
function qback() { var p = state.progress; if (p.idx > 0) { p.idx--; save(K.progress, p); renderAssessment(); } }
function finishAssessment() {
  var scored = Engine.score(state.progress.answers);
  var quality = Engine.quality(state.progress.answers);
  var m = Engine.match(scored.dims, quality);
  var result = { dims: scored.dims, facets: scored.facets, match: m, quality: quality, ts: Date.now(),
    advanced: (window.Engine2 ? Engine2.analyze(state.progress.answers) : null),
    answers: JSON.parse(JSON.stringify(state.progress.answers)) };
  state.result = result; save(K.result, result);
  state.journal.unshift({ ts: result.ts, key: m.key, name: m.arche.name, primary: m.primary, dims: result.dims });
  state.journal = state.journal.slice(0, 50); save(K.journal, state.journal);
  Store.del(K.progress); state.progress = null;
  if (window.Cloud && Cloud.ready()) { Cloud.submitReading(result); Cloud.pushReading(result); }
  playCredits('Reading complete', function () { state.tab = 'reveal'; hapt([16, 40, 16]); render(); });
}

/* ---- YOU / RESULT ---- */







/* ---- haptics ---- */
function hapt(p) {
  if (state.settings.haptics === false) return;
  try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {}
}


/* ---- PWA install nudge ---- */
var _installEvt = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); _installEvt = e; if (state.tab === 'home') render(); });

function isStandalone() { return window.matchMedia && matchMedia('(display-mode: standalone)').matches || navigator.standalone; }
function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent); }

function installNudgeHTML() {
  if (isStandalone() || Store.get('psyche.installDismiss')) return '';
  if (_installEvt) {
    return '<div class="card pa mt18" style="border-color:var(--P)"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px">' +
      '<div><b style="font-family:Fraunces,serif;font-weight:650;font-size:15px">Put Psyche on your home screen</b>' +
      '<p class="sub mt8" style="font-size:12.5px">Full screen, works offline, opens like a real app.</p></div>' +
      '<button class="bdx" data-action="installdismiss" style="font-size:18px">\u00d7</button></div>' +
      '<button class="btn mt8" style="font-size:14px;padding:12px" data-action="installgo">Install \u2192</button></div>';
  }
  if (isIOS()) {
    return '<div class="card pa mt18"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px">' +
      '<div><b style="font-family:Fraunces,serif;font-weight:650;font-size:15px">Add Psyche to your home screen</b>' +
      '<p class="sub mt8" style="font-size:12.5px">Tap the Share button in Safari, then \u201cAdd to Home Screen\u201d \u2014 full screen, offline, like a real app.</p></div>' +
      '<button class="bdx" data-action="installdismiss" style="font-size:18px">\u00d7</button></div></div>';
  }
  return '';
}


/* ---- private cloud sync (CBT + dump), gated on sign-in ---- */
var _syncT = null;
function schedulePrivateSync() {
  if (!(window.Cloud && Cloud.ready() && Cloud.user && Cloud.user())) return;
  clearTimeout(_syncT);
  _syncT = setTimeout(function () {
    Cloud.pushPrivate('cbt', cbtRecords());
    Cloud.pushPrivate('dump', bdItems());
  }, 1500);
}

function mergeByTs(local, remote) {
  var seen = {}, out = [];
  (local || []).concat(remote || []).forEach(function (it) {
    var k = it.ts + ':' + (it.text || it.thought || '');
    if (!seen[k]) { seen[k] = 1; out.push(it); }
  });
  out.sort(function (a, b) { return b.ts - a.ts; });
  return out;
}

function pullPrivateOnAuth() {
  if (!(window.Cloud && Cloud.ready())) return;
  Cloud.onAuth(function (u) {
    if (!u) return;
    Cloud.pullPrivate('cbt').then(function (remote) {
      if (remote) cbtSaveRecords(mergeByTs(cbtRecords(), remote));
      Cloud.pushPrivate('cbt', cbtRecords());
    });
    Cloud.pullPrivate('dump').then(function (remote) {
      if (remote) { bdSave(mergeByTs(bdItems(), remote)); if (state.tab === 'bdboard') render(); }
      Cloud.pushPrivate('dump', bdItems());
    });
  });
}

/* ================= SHARE CARD · canvas story-card ================= */
function shareCardBlob(result, cb) {
  var W = 1080, H = 1620;
  var cols = { P: '#8B5CF6', R: '#3D82F6', I: '#FBBF24', S: '#FB5D8A', M: '#2DD4A0' };
  var col = cols[result.match.primary] || '#F5F4FA';
  var c = document.createElement('canvas'); c.width = W; c.height = H;
  var x = c.getContext('2d');

  /* canvas */
  x.fillStyle = '#0F0E14'; x.fillRect(0, 0, W, H);
  /* faint glow behind name */
  var g = x.createRadialGradient(W / 2, 560, 60, W / 2, 560, 620);
  g.addColorStop(0, col + '33'); g.addColorStop(1, 'transparent');
  x.fillStyle = g; x.fillRect(0, 0, W, H);

  /* header */
  x.fillStyle = '#6D6980'; x.font = '700 26px "Space Mono", monospace'; x.textAlign = 'center';
  x.fillText('P S Y C H E   \u00b7   R E A D I N G   N\u00ba ' + String((state.journal || []).length || 1).padStart(3, '0'), W / 2, 150);

  /* prism mark */
  x.strokeStyle = '#F5F4FA'; x.lineWidth = 6; x.lineCap = 'round';
  x.beginPath(); x.moveTo(W / 2 - 150, 300); x.lineTo(W / 2 - 40, 300); x.stroke();
  x.beginPath(); x.moveTo(W / 2, 240); x.lineTo(W / 2 + 55, 355); x.lineTo(W / 2 - 55, 355); x.closePath(); x.stroke();
  var rays = ['P', 'R', 'I', 'S', 'M'];
  rays.forEach(function (d, i) {
    x.strokeStyle = cols[d]; x.lineWidth = 7;
    x.beginPath(); x.moveTo(W / 2 + 30, 300);
    x.lineTo(W / 2 + 190, 235 + i * 33); x.stroke();
  });

  /* archetype name — auto-fit */
  x.fillStyle = col;
  var name = result.match.arche.name;
  var size = 130;
  x.font = 'italic 700 ' + size + 'px "Fraunces", serif';
  while (x.measureText(name).width > W - 140 && size > 56) { size -= 6; x.font = 'italic 700 ' + size + 'px "Fraunces", serif'; }
  x.fillText(name, W / 2, 580);

  /* tagline */
  x.fillStyle = '#CFCBDE'; x.font = '400 34px "Instrument Sans", sans-serif';
  var tag = (result.match.arche.tag || '').slice(0, 60);
  x.fillText(tag, W / 2, 650);

  /* dimension bars */
  var y0 = 800, bw = W - 320;
  DIM_ORDER.forEach(function (d, i) {
    var y = y0 + i * 110;
    var v = Math.round(result.dims[d]);
    x.textAlign = 'left'; x.fillStyle = '#F5F4FA'; x.font = '600 34px "Instrument Sans", sans-serif';
    x.fillText(DIMS[d].name, 160, y - 18);
    x.textAlign = 'right'; x.fillStyle = cols[d]; x.font = '700 32px "Space Mono", monospace';
    x.fillText(String(v), W - 160, y - 18);
    x.fillStyle = '#211F2C'; roundRect(x, 160, y, bw, 18, 9); x.fill();
    x.fillStyle = cols[d]; roundRect(x, 160, y, Math.max(18, bw * v / 100), 18, 9); x.fill();
  });

  /* reliability chip */
  if (result.advanced) {
    var rel = Math.round(result.advanced.quality.reliability * 100);
    x.textAlign = 'center'; x.fillStyle = '#A5A1B8'; x.font = '700 26px "Space Mono", monospace';
    x.fillText('RELIABILITY ' + rel + '%' + (result.advanced.proximity.blended ? '   \u00b7   BLENDED TYPE' : ''), W / 2, y0 + 5 * 110 + 40);
  }

  /* footer */
  x.fillStyle = '#6D6980'; x.font = '700 26px "Space Mono", monospace';
  x.fillText('T H E   P R I S M   I N S T R U M E N T', W / 2, H - 110);

  c.toBlob(cb, 'image/png');
}

function roundRect(x, a, b, w, h, r) {
  x.beginPath(); x.moveTo(a + r, b);
  x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
}

function doShareCard() {
  var r = state.result; if (!r) return;
  shareCardBlob(r, function (blob) {
    if (!blob) { toast('Could not build the card'); return; }
    var file = new File([blob], 'psyche-reading.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'My Psyche reading' }).catch(function () {});
    } else {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'psyche-reading.png';
      document.body.appendChild(a); a.click(); a.remove();
      toast('Card saved \u2014 share it anywhere');
    }
  });
}

/* ================= BACKUP NUDGE ================= */
function backupNudgeHTML() {
  var n = cbtRecords().length + bdItems().length;
  if (n < 20) return '';
  var last = +(Store.get('psyche.lastExport') || 0);
  var dismissed = +(Store.get('psyche.nudgeAt') || 0);
  if (last && n - last < 30) return '';
  if (dismissed && n - dismissed < 15) return '';
  return '<div class="card pa mt14" style="border-color:var(--I)"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px">' +
    '<div><b style="font-family:Fraunces,serif;font-weight:650;font-size:14.5px">' + n + ' thoughts live only on this device</b>' +
    '<p class="sub mt8" style="font-size:12px">One lost phone or cleared browser and they\u2019re gone. Export takes five seconds.</p></div>' +
    '<button class="bdx" data-action="nudgedismiss" style="font-size:18px">\u00d7</button></div>' +
    '<button class="btn ghost mt8" style="font-size:13.5px;padding:11px" data-action="exportdata">Export backup now</button></div>';
}

/* ---- cinematic reveal: the Wrapped moment ---- */
var CINE_COLS = { P: '#8B5CF6', R: '#3D82F6', I: '#FBBF24', S: '#FB5D8A', M: '#2DD4A0' };

function viewReveal() {
  var r = state.result;
  if (!r) { state.tab = 'home'; return viewHome(); }
  var col = CINE_COLS[r.match.primary] || '#F5F4FA';
  var rel = r.advanced ? Math.round(r.advanced.quality.reliability * 100) : null;
  var blended = r.advanced && r.advanced.proximity.blended;
  var chips = '';
  if (rel !== null) chips += '<span class="cine-chip">RELIABILITY ' + rel + '%</span>';
  if (blended) chips += '<span class="cine-chip" style="border-color:' + col + ';color:' + col + '">BLENDED TYPE</span>';
  return '<div class="cine">' +
    '<button class="cine-close" data-action="revealopen">\u00d7</button>' +
    '<button class="cine-close" data-action="revealopen">\u00d7</button>' +
    '<div class="cine-mid">' +
    '<div class="cine-no" style="color:' + col + '">Your reading \u00b7 N\u00ba ' + String((state.journal || []).length || 1).padStart(3, '0') + '</div>' +
    '<h1 class="cine-big" style="font-size:56px;color:' + col + '">' + esc(r.match.arche.name) + '</h1>' +
    '<p class="cine-sub" style="color:#CFCBDE">' + esc(r.match.arche.tag || '') + '</p>' +
    '<div style="margin-top:18px">' + chips + '</div>' +
    '<button class="cine-cta" data-action="revealopen">See your full reading \u2192</button>' +
    '<br><button class="cine-ghost" data-action="sharecard" style="margin-top:14px">Share your card</button>' +
    '</div></div>';
}


function viewSettings() {
  var s = state.settings;
  return '<button class="bk" data-action="navback">\u2190 Back</button>' +
    '<div class="kick mt8"><span>Psyche</span><span>Settings</span></div>' +
    '<h1 class="disp mt14" style="font-size:32px">The instrument<br><em>panel.</em></h1>' +
    accountSectionHTML() +
    '<div class="mt24"><div class="seclabel">Appearance</div>' +
    '<div class="card pa"><div class="row" style="justify-content:space-between;align-items:center">' +
    '<div><b style="font-weight:650;font-family:Fraunces,serif;font-size:15px">Dark mode</b><p class="sub" style="font-size:12.5px">Midnight by default \u2014 switch off for the ivory Editorial look.</p></div>' +
    '<button class="btn sm ' + (s.dark ? 'accent' : 'ghost') + '" data-action="toggledark" style="width:auto;padding:10px 22px;margin:0">' + (s.dark ? 'On' : 'Off') + '</button></div></div>' +
    '<div class="card pa mt8"><div class="row" style="justify-content:space-between;align-items:center">' +
    '<div><b style="font-weight:650;font-family:Fraunces,serif;font-size:15px">Haptic feedback</b><p class="sub" style="font-size:12.5px">A gentle tap on every tap.</p></div>' +
    '<button class="btn sm ' + (s.haptics === false ? 'ghost' : 'accent') + '" data-action="togglehaptics" style="width:auto;padding:10px 22px;margin:0">' + (s.haptics === false ? 'Off' : 'On') + '</button></div></div></div>' +
    '<div class="mt24"><div class="seclabel">The guide</div>' +
    '<div class="card pa"><b style="font-family:Fraunces,serif;font-weight:650;font-size:15px">New here again?</b>' +
    '<p class="sub mt8" style="font-size:12.5px">Replay the opening story, or read the full written guide to every tool.</p>' +
    '<div class="row mt14" style="gap:10px"><button class="btn ghost" style="flex:1;font-size:14px;padding:12px" data-action="replaycine">Replay intro</button>' +
    '<button class="btn ghost" style="flex:1;font-size:14px;padding:12px" data-action="goguide">Open guide</button></div></div></div>' +
    '<div class="mt24"><div class="seclabel">Your data</div>' +
    '<div class="card pa"><p class="sub" style="font-size:12.5px">Readings, thought records, dumps, and patterns live only on this device. Export makes a backup file; import restores it.</p>' +
    '<div class="row mt14" style="gap:10px"><button class="btn ghost" style="flex:1;font-size:14px;padding:12px" data-action="exportdata">Export</button>' +
    '<button class="btn ghost" style="flex:1;font-size:14px;padding:12px" data-action="importdata">Import</button></div>' +
    '<button class="btn ghost mt8" style="font-size:14px;padding:12px;color:var(--S);border-color:color-mix(in srgb,var(--S) 35%,var(--line))" data-action="resetall">Reset everything</button></div></div>' +
    '<div class="mt24"><div class="seclabel">About</div>' +
    '<div class="card pa"><p class="sub" style="font-size:13px"><b style="color:var(--ink)">Psyche</b> is a personality instrument built on <b style="color:var(--ink)">PRISM</b> \u2014 Perception, Response, Identity, Social, Motivation \u2014 an original framework. It runs entirely on your device.</p>' +
    '<p class="sub mt8" style="font-size:13px">Framework, engine, and app \u2014 <b style="color:var(--ink)">created by ' + esc(AUTHOR.name) + '</b>.</p>' +
    '<p class="mono mt14" style="font-size:10px;color:var(--faint)">PSYCHE ' + APP_VERSION.toUpperCase() + ' \u00b7 THE EDITORIAL</p></div></div>';
}

/* ================= INTRO · cinematic slides (dark) ================= */
var INTRO_SLIDES = [
  { k: 'hello' },
  { no: '01', dim: 'P', name: 'The Assessment', line: 'Forty questions.\nFive dimensions.\nOne of 36 archetypes.', detail: 'A deterministic engine \u2014 same answers, same result, always. With honest confidence intervals, not just a label.', action: 'start', btn: 'Take it now' },
  { no: '02', dim: 'R', name: 'CBT Coach', line: 'Catch the thought.\nWeigh the evidence.\nMeasure the shift.', detail: 'A guided 7-step thought record with 12 named thinking patterns. You do the thinking; the coach holds the frame.', action: 'gocoach', btn: 'Examine a thought' },
  { no: '03', dim: 'I', name: 'Braindump', line: 'Everything out.\nSorted by\nyour own hand.', detail: 'Tasks get checkboxes. Worries flow straight into the Coach. Naming a thought is what gives the clarity.', action: 'godump', btn: 'Empty your mind' },
  { no: '04', dim: 'M', name: 'Patterns', line: 'Your data.\nYour patterns.\nWith evidence.', detail: 'Drift across readings, recurring distortions, trigger contexts \u2014 every claim cites its numbers. Where data is thin, it says so.', action: 'gojournal', btn: 'Open the journal' },
  { k: 'enter' }
];

function viewIntroCine() {
  var i = state.introSlide || 0;
  var s = INTRO_SLIDES[i];
  var dots = INTRO_SLIDES.map(function (_, j) {
    return '<i class="' + (j === i ? 'on' : '') + '"></i>';
  }).join('');
  var body = '';
  if (s.k === 'hello') {
    body = '<div class="cine-mid">' +
      '<svg viewBox="0 0 150 110" width="130" height="94" fill="none">' +
      '<line x1="8" y1="58" x2="54" y2="58" stroke="#F5F4FA" stroke-width="2.4" stroke-linecap="round"/>' +
      '<polygon points="58,26 88,88 28,88" stroke="#F5F4FA" stroke-width="2.2" fill="none"/>' +
      '<g stroke-width="3.2" stroke-linecap="round">' +
      '<line x1="72" y1="57" x2="144" y2="30" stroke="#8B5CF6"/><line x1="72" y1="57" x2="144" y2="44" stroke="#3D82F6"/>' +
      '<line x1="72" y1="57" x2="144" y2="58" stroke="#FBBF24"/><line x1="72" y1="57" x2="144" y2="72" stroke="#FB5D8A"/>' +
      '<line x1="72" y1="57" x2="144" y2="86" stroke="#2DD4A0"/></g></svg>' +
      '<h1 class="cine-big" style="margin-top:26px">Psyche<em>.</em></h1>' +
      '<p class="cine-sub">An instrument for knowing yourself \u2014 <em>measured</em>, not guessed.</p></div>';
  } else if (s.k === 'enter') {
    body = '<div class="cine-mid">' +
      '<h1 class="cine-big" style="font-size:44px">Ready when<br>you are<em>.</em></h1>' +
      '<p class="cine-sub">Everything runs on your device. Private by design. The guide lives in <b style="color:#F5F4FA">More \u2192 Guide</b> whenever you need it.</p>' +
      '<button class="cine-cta" data-action="introdone">Enter Psyche \u2192</button></div>';
  } else {
    var col = { P: '#8B5CF6', R: '#3D82F6', I: '#FBBF24', S: '#FB5D8A', M: '#2DD4A0' }[s.dim];
    body = '<div class="cine-mid">' +
      '<div class="cine-no" style="color:' + col + '">' + s.no + ' \u00b7 ' + s.name + '</div>' +
      '<h1 class="cine-big" style="font-size:40px">' + s.line.split('\n').map(function (l, ix) {
        return ix === 1 ? '<span style="color:' + col + '">' + esc(l) + '</span>' : esc(l);
      }).join('<br>') + '</h1>' +
      '<p class="cine-sub">' + s.detail + '</p>' +
      '<button class="cine-ghost" data-action="' + s.action + '" data-intro="1">' + s.btn + ' \u2192</button></div>';
  }
  var nav = s.k === 'enter'
    ? '<div class="cine-nav"><button class="cine-skip" data-action="introback">\u2190 Back</button><span></span></div>'
    : '<div class="cine-nav"><div class="row" style="gap:16px">' +
      (i > 0 ? '<button class="cine-skip" data-action="introback">\u2190 Back</button>' : '') +
      '<button class="cine-skip" data-action="introdone">Skip</button></div>' +
      '<button class="cine-next" data-action="intronext">Next \u2192</button></div>';
  return '<div class="cine">' + body + '<div class="cine-dots">' + dots + '</div>' + nav + '</div>';
}

/* ================= INTRO · the guided front door ================= */
function introSeen() { return !!Store.get('psyche.intro'); }
function markIntroSeen() { Store.set('psyche.intro', 1); }

function viewGuide() {
  function block(no, title, what, when, action, btnLabel, dim) {
    return '<div class="card pa mt18"' + (dim ? ' style="border-top:2px solid ' + DIMS[dim].color + '"' : '') + '>' +
      '<div class="kick"><span>' + no + '</span><span>' + (dim ? DIMS[dim].name : 'Psyche') + '</span></div>' +
      '<h3 class="disp" style="font-size:21px;margin-top:10px">' + title + '</h3>' +
      '<p class="sub mt8" style="font-size:13.5px">' + what + '</p>' +
      '<p class="sub mt8" style="font-size:12.5px"><b style="color:var(--ink)">Use it when:</b> ' + when + '</p>' +
      '<button class="btn ghost mt14" style="font-size:14.5px;padding:12px" data-action="' + action + '" data-intro="1">' + btnLabel + ' \u2192</button></div>';
  }

  return '<button class="bk" data-action="navback">\u2190 Back</button>' +
    '<div class="kick mt8"><span>Psyche</span><span>The guide</span></div>' +
    '<h1 class="disp mt14" style="font-size:34px">An instrument<br>for knowing <em>yourself.</em></h1>' +
    '<p class="sub">Psyche is not a quiz. It\u2019s a set of connected tools built on one idea: self-knowledge should be <em>measured</em>, structured, and honest \u2014 never guessed, never flattering. Everything below runs on your device, works offline, and shows its evidence.</p>' +
    '<div class="mastrule"></div>' +

    '<div class="mt18"><div class="seclabel">The foundation</div></div>' +
    block('i', 'The Assessment', 'Forty calibrated statements measure five dimensions of you \u2014 Perception, Response, Identity, Social, Motivation (PRISM). A deterministic engine scores them: same answers, same result, always. You land on one of 36 archetypes \u2014 with honest confidence intervals, not just a label.', 'You\u2019re new here, or a month has passed and you want to measure your drift.', 'start', 'Take the assessment') +
    block('ii', 'Your Reading', 'Your full profile: dimension scores with confidence bands, facet breakdowns, the contradictions in your own answers ("inner tensions"), your nearest archetypes, and a transparent review of every answer and where it went.', 'Right after an assessment, or anytime you want to revisit who the instrument says you are.', 'goyou', 'Open your reading') +

    '<div class="mt24"><div class="seclabel">The daily tools</div></div>' +
    block('iii', 'CBT Coach', 'A guided thought record \u2014 the classic cognitive-behavioral worksheet, structured into 7 steps. Catch the thinking pattern (12 named distortions with examples), weigh evidence for and against, write a balanced thought, and measure how much the belief shifted. You do the thinking; the coach holds the frame.', 'A thought is looping, a situation stung, or an emotion feels bigger than the facts.', 'gocoach', 'Examine a thought', 'R') +
    block('iv', 'Braindump', 'Empty everything onto the page \u2014 tasks, worries, half-ideas, noise. Then sort each thought yourself into Tasks, Worries, Ideas, Goals, Questions. Tasks get checkboxes; worries get a direct bridge into the CBT Coach. Naming a thought is what gives the clarity.', 'Your head is loud \u2014 before sleep, before an exam, after a long day.', 'godump', 'Empty your mind', 'P') +

    '<div class="mt24"><div class="seclabel">The long game</div></div>' +
    block('v', 'Journal & Patterns', 'Every reading is kept, drift is charted across months, and the Pattern Investigator mines your own logged data for recurring distortions, trigger contexts, emotion links, and skill growth \u2014 every claim cited with its evidence, and where data is thin it says so instead of guessing.', 'You\u2019ve used the tools for a while and want to see what they\u2019ve learned about you.', 'gojournal', 'Open the journal', 'M') +
    block('vi', 'Atlas & Match', 'The Atlas maps all 36 archetypes \u2014 pure types, twins, and leans. Match compares two profiles side by side: where you differ most, where you align, and what that means for the friction and the common ground.', 'You\u2019re curious about the other 35, or a friend has taken their reading too.', 'goatlas', 'Explore the atlas', 'S') +

    '<div class="mastrule mt24"></div>' +
    '<p class="sub mt14" style="font-size:12.5px">Private by design \u2014 thought records, dumps, and patterns never leave your device. The CBT tools are for self-reflection, not therapy; if you\u2019re in crisis, the app will point you to real people first.</p>' +
    '<button class="btn mt14" data-action="introdone">Enter Psyche \u2192</button>' +
    '<div class="colophon"><div class="by">An instrument by <b>' + esc(AUTHOR.name) + '</b></div><div class="role">PRISM framework \u00b7 engine \u00b7 design</div></div>';
}

/* ================= CBT COACH · deterministic thought records ================= */
var DISTORTIONS = [
  { k: 'aon',  name: 'All-or-nothing', dim: 'I', desc: 'Seeing things as total success or total failure, nothing between.', ex: '"One bad exam means I\u2019m a failure."', exercise: { t: 'Find the middle', p: 'Write the 0% version, the 100% version, and three honest versions in between. Circle where today actually sits.' } },
  { k: 'cat',  name: 'Catastrophizing', dim: 'R', desc: 'Jumping to the worst possible outcome.', ex: '"If this demo fails, my career is over."', exercise: { t: 'Best / worst / likely', p: 'Write the worst case, the best case, and the most likely case. Rate how you\u2019d cope with the likely one out of 10.' } },
  { k: 'mr',   name: 'Mind reading', dim: 'S', desc: 'Assuming you know what others think, without evidence.', ex: '"They didn\u2019t reply \u2014 they must be annoyed with me."', exercise: { t: 'The evidence test', p: 'Write what you assumed they think. Then list what you actually observed. Note the gap.' } },
  { k: 'ft',   name: 'Fortune telling', dim: 'P', desc: 'Predicting things will go badly as if it\u2019s certain.', ex: '"I\u2019ll definitely mess up the interview."', exercise: { t: 'Prediction log', p: 'Write the prediction and how sure you feel (0\u2013100%). Check back after the event and score what actually happened.' } },
  { k: 'og',   name: 'Overgeneralization', dim: 'I', desc: 'Turning one event into an always/never rule.', ex: '"I always ruin friendships."', exercise: { t: 'Counter-examples', p: 'The thought used "always" or "never". Find two real memories that break the rule. Write them down.' } },
  { k: 'mf',   name: 'Mental filter', dim: 'P', desc: 'Focusing only on the negative detail and filtering out the rest.', ex: 'Ten compliments, one criticism \u2014 you replay the criticism.', exercise: { t: 'Widen the lens', p: 'List everything that happened in the situation \u2014 neutral and good included, not just the part that stung.' } },
  { k: 'dp',   name: 'Discounting the positive', dim: 'I', desc: 'Treating good things as luck or "doesn\u2019t count".', ex: '"They only praised me to be polite."', exercise: { t: 'Own one win', p: 'Write one recent positive outcome and one sentence about the part YOU played in it. No "just luck" allowed.' } },
  { k: 'er',   name: 'Emotional reasoning', dim: 'R', desc: 'Believing something is true because it feels true.', ex: '"I feel like a burden, so I must be one."', exercise: { t: 'Feeling vs fact', p: 'Write the feeling on one line and the verifiable facts on the next. Mark which line the thought came from.' } },
  { k: 'sh',   name: 'Should statements', dim: 'M', desc: 'Rigid rules about how you or others "must" behave.', ex: '"I should never need help."', exercise: { t: 'Translate the should', p: 'Rewrite the "should" as a preference: "I\u2019d prefer\u2026 and it\u2019s okay if\u2026". Read both aloud; notice the difference.' } },
  { k: 'lb',   name: 'Labeling', dim: 'I', desc: 'Attaching a fixed identity to yourself from one behavior.', ex: '"I procrastinated \u2014 I\u2019m lazy."', exercise: { t: 'Behavior, not identity', p: 'Rewrite the label as a specific behavior with a time: "I delayed X for 2 days" \u2014 then one small step to move X.' } },
  { k: 'ps',   name: 'Personalization', dim: 'S', desc: 'Taking blame for things not fully in your control.', ex: '"The group project failed because of me."', exercise: { t: 'The responsibility pie', p: 'List every factor that contributed. Give each a % of a pie that sums to 100. See what\u2019s honestly yours.' } },
  { k: 'mg',   name: 'Magnification / minimization', dim: 'R', desc: 'Blowing up flaws, shrinking strengths.', ex: 'Your mistake is "huge", your effort "nothing special".', exercise: { t: 'Same ruler', p: 'Rate the mistake 0\u201310. Now rate your effort on the SAME scale. Check if you used the same ruler for both.' } }
];

var EMOTIONS = ['Anxious', 'Sad', 'Angry', 'Ashamed', 'Guilty', 'Hopeless', 'Frustrated', 'Hurt', 'Jealous', 'Overwhelmed'];

var CBT_TRIGGERS = ['College/Work', 'Family', 'Friends', 'Relationship', 'Money', 'Health', 'Online', 'Myself'];

var CRISIS_WORDS = ['suicide', 'kill myself', 'end my life', 'want to die', 'self harm', 'self-harm', 'hurt myself', 'khudkushi', 'marna chahta', 'marna chahti', 'jaan dena'];

function cbtCrisis(text) {
  var t = (text || '').toLowerCase();
  return CRISIS_WORDS.some(function (w) { return t.indexOf(w) !== -1; });
}

function cbtRecords() { return Store.get('psyche.cbt') || []; }
function cbtSaveRecords(r) { Store.set('psyche.cbt', r.slice(0, 100)); schedulePrivateSync(); }

/* deterministic pattern analytics over saved records */
function cbtStats(records) {
  if (!records.length) return null;
  var freq = {};
  var beliefDrop = 0, emoDrop = 0, nB = 0, nE = 0;
  records.forEach(function (r) {
    (r.distortions || []).forEach(function (k) { freq[k] = (freq[k] || 0) + 1; });
    if (typeof r.beliefBefore === 'number' && typeof r.beliefAfter === 'number') { beliefDrop += r.beliefBefore - r.beliefAfter; nB++; }
    if (typeof r.emoBefore === 'number' && typeof r.emoAfter === 'number') { emoDrop += r.emoBefore - r.emoAfter; nE++; }
  });
  var top = Object.keys(freq).map(function (k) {
    var d = DISTORTIONS.filter(function (x) { return x.k === k; })[0];
    return { k: k, name: d ? d.name : k, dim: d ? d.dim : null, count: freq[k], pct: Math.round(100 * freq[k] / records.length) };
  }).sort(function (a, b) { return b.count - a.count; });
  return {
    n: records.length,
    top: top.slice(0, 3),
    avgBeliefDrop: nB ? Math.round(beliefDrop / nB) : null,
    avgEmoDrop: nE ? Math.round(emoDrop / nE) : null
  };
}

function cbtExerciseFor(distortionKeys) {
  if (!distortionKeys.length) return { t: 'Three-column check', p: 'Situation \u2192 thought \u2192 feeling. Write them as three columns for one moment today. Just noticing the chain is the exercise.' };
  var d = DISTORTIONS.filter(function (x) { return x.k === distortionKeys[0]; })[0];
  return d ? d.exercise : DISTORTIONS[0].exercise;
}



/* ================= BRAINDUMP · deterministic mind-emptying ================= */
var BD_CATS = [
  { k: 'task',     name: 'Task',     hint: 'something to do' },
  { k: 'worry',    name: 'Worry',    hint: 'something weighing on you' },
  { k: 'idea',     name: 'Idea',     hint: 'something to explore' },
  { k: 'goal',     name: 'Goal',     hint: 'something to become or reach' },
  { k: 'question', name: 'Question', hint: 'something unanswered' },
  { k: 'emotion',  name: 'Emotion',  hint: 'something you are feeling' },
  { k: 'random',   name: 'Random',   hint: 'just a thought' }
];

var BD_RULES = [
  { k: 'question', re: /\?|^(why|how|what|when|should i|kya|kaise|kyun)\b/i },
  { k: 'task',     re: /\b(need to|have to|must|todo|to-do|call|email|submit|fix|finish|deadline|tomorrow|kal|karna hai|bhejna|complete)\b/i },
  { k: 'worry',    re: /\b(worried|worry|scared|afraid|anxious|tension|dar|fikar|kya hoga|what if it fails|nervous)\b/i },
  { k: 'goal',     re: /\b(want to become|goal|aim|one day|by 20\d\d|banna hai|hasil)\b/i },
  { k: 'idea',     re: /\b(idea|what if i|could build|maybe make|feature|concept|banau)\b/i },
  { k: 'emotion',  re: new RegExp('\\b(feel|feeling|lag raha|lag rahi|' + EMOTIONS.join('|') + ')\\b', 'i') }
];

function bdSuggest(line) {
  for (var i = 0; i < BD_RULES.length; i++) if (BD_RULES[i].re.test(line)) return BD_RULES[i].k;
  return 'random';
}

function bdSplit(text) {
  return (text || '').split(/\n+|(?<=[.!?])\s+/).map(function (s) { return s.trim(); })
    .filter(function (s) { return s.length > 2; }).slice(0, 60);
}

function bdItems() { return Store.get('psyche.dump') || []; }
function bdSave(items) { Store.set('psyche.dump', items.slice(0, 400)); schedulePrivateSync(); }

function bdStats(items) {
  if (!items.length) return null;
  var freq = {};
  items.forEach(function (it) { freq[it.cat] = (freq[it.cat] || 0) + 1; });
  var dist = BD_CATS.map(function (c) {
    return { k: c.k, name: c.name, count: freq[c.k] || 0, pct: Math.round(100 * (freq[c.k] || 0) / items.length) };
  }).filter(function (d) { return d.count > 0; }).sort(function (a, b) { return b.count - a.count; });
  var doneTasks = items.filter(function (i) { return i.cat === 'task' && i.done; }).length;
  var tasks = items.filter(function (i) { return i.cat === 'task'; }).length;
  return { n: items.length, dist: dist, tasks: tasks, doneTasks: doneTasks };
}

/* ---------------- views ---------------- */
function viewDump() {
  return '<button class="bk" data-action="gohome">\u2190 Home</button>' +
    '<div class="eb mt8">Braindump</div><h2 class="disp mt8">Empty your mind.</h2>' +
    '<p class="sub">Write everything \u2014 tasks, worries, half-ideas, noise. No order needed; one thought per line works best. Sorting comes after, and you do the sorting: naming a thought is what gives the clarity.</p>' +
    '<textarea class="acin mt14" id="bdt" rows="10" placeholder="brain \u2192 page. go."></textarea>' +
    '<button class="btn mt14" data-action="bdtriage">Sort it out \u2192</button>' +
    (bdItems().length ? '<button class="btn ghost mt8" data-action="bdboard">Open your board \u00b7 ' + bdItems().length + '</button>' : '');
}

function viewBdTriage() {
  var t = state.bdTriage;
  if (!t || t.i >= t.lines.length) { state.tab = 'bdboard'; return viewBdBoard(); }
  var line = t.lines[t.i], sug = t.picks[t.i] || bdSuggest(line);
  return '<button class="bk" data-action="bddump">\u2190</button>' +
    '<div class="eb mt8">Sorting \u00b7 ' + (t.i + 1) + ' of ' + t.lines.length + '</div>' +
    '<div class="progress mt8"><i style="width:' + Math.round(100 * (t.i + 1) / t.lines.length) + '%"></i></div>' +
    '<div class="card pa mt18"><p style="font-size:16px;font-weight:500;line-height:1.5">\u201c' + esc(line) + '\u201d</p></div>' +
    '<p class="sub mt14" style="font-size:12.5px">What is this? The outline marks the suggestion \u2014 your call is final.</p>' +
    '<div class="pill-row mt8">' + BD_CATS.map(function (c) {
      return '<button class="pill' + (sug === c.k ? ' selp' : '') + '" data-bdcat="' + c.k + '">' + c.name + '</button>';
    }).join('') + '</div>' +
    '<div class="row mt18" style="gap:10px">' +
    '<button class="btn ghost" style="flex:1" data-action="bdskip">Drop it</button>' +
    '<button class="btn" style="flex:2" data-action="bdnext">' + (t.i === t.lines.length - 1 ? 'Finish' : 'Next \u2192') + '</button></div>';
}

function viewBdBoard() {
  var items = bdItems();
  if (!items.length) { return viewDump(); }
  var st = bdStats(items);
  var sections = '';
  var order = ['task', 'worry', 'question', 'idea', 'goal', 'emotion', 'random'];
  order.forEach(function (k) {
    var cat = BD_CATS.filter(function (c) { return c.k === k; })[0];
    var its = items.map(function (it, idx) { it._i = idx; return it; }).filter(function (it) { return it.cat === k; });
    if (!its.length) return;
    var rows = its.map(function (it) {
      var main = '<span style="' + (it.done ? 'text-decoration:line-through;color:var(--faint)' : '') + '">' + esc(it.text) + '</span>';
      var extra = '';
      if (k === 'task') extra = '<button class="bdchk' + (it.done ? ' on' : '') + '" data-bdtoggle="' + it._i + '"></button>';
      if (k === 'worry') extra = '<button class="bdgo mono" data-bdexamine="' + it._i + '">examine \u2192</button>';
      return '<div class="bditem">' + (extra && k === 'task' ? extra : '') + '<p>' + main + '</p>' +
        (k === 'worry' ? extra : '') +
        '<button class="bdx" data-bddel="' + it._i + '">\u00d7</button></div>';
    }).join('');
    sections += '<div class="mt18"><div class="seclabel">' + cat.name + (k === 'task' ? ' \u00b7 ' + st.doneTasks + '/' + st.tasks : 's') + '</div><div class="card" style="padding:6px 16px">' + rows + '</div></div>';
  });
  var dist = '<div class="card pa mt18"><div class="eb">Where your mind goes \u00b7 ' + st.n + ' thoughts</div>' +
    st.dist.slice(0, 4).map(function (d) {
      return '<div class="dimrow"><span class="name" style="font-weight:600">' + d.name + 's</span><span class="val mono">' + d.pct + '%</span></div>' +
        '<div class="minitrack"><i style="width:' + d.pct + '%;background:var(--ink)"></i></div>';
    }).join('') + '</div>';
  return '<button class="bk" data-action="gohome">\u2190 Home</button>' +
    '<div class="eb mt8">Your board</div><h2 class="disp mt8">Sorted.</h2>' +
    '<button class="btn mt14" data-action="bddump">New dump \u2192</button>' + backupNudgeHTML() +
    dist + sections +
    '<button class="btn ghost mt24" data-action="bdclear">Clear board</button>';
}

/* ---------------- CBT views ---------------- */
function cbtDraft() {
  if (!state.cbtDraft) state.cbtDraft = { step: 0, situation: '', trigger: null, emotion: EMOTIONS[0], emoBefore: 60, thought: '', beliefBefore: 70, distortions: [], evFor: [], evAgainst: [], balanced: '', beliefAfter: 50, emoAfter: 40 };
  return state.cbtDraft;
}

function viewCoach() {
  var recs = cbtRecords();
  var st = cbtStats(recs);
  var stats = '';
  if (st) {
    stats = '<div class="card pa mt18"><div class="eb">Your patterns \u00b7 ' + st.n + ' record' + (st.n > 1 ? 's' : '') + '</div>' +
      st.top.map(function (t) {
        var col = t.dim ? DIMS[t.dim].color : 'var(--ink)';
        return '<div class="dimrow"><span class="name" style="font-weight:600">' + esc(t.name) + '</span><span class="val mono" style="color:' + col + '">' + t.pct + '%</span></div>' +
          '<div class="minitrack"><i style="width:' + t.pct + '%;background:' + col + '"></i></div>';
      }).join('') +
      (st.avgBeliefDrop !== null ? '<p class="sub mt8" style="font-size:12.5px">On average, working a thought through drops your belief in it by <b class="mono">' + st.avgBeliefDrop + ' points</b>' + (st.avgEmoDrop !== null ? ' and the emotion by <b class="mono">' + st.avgEmoDrop + '</b>' : '') + '. That\u2019s the skill building.</p>' : '') +
      '</div>';
  }
  var rows = recs.slice(0, 8).map(function (r, i) {
    var d0 = (r.distortions && r.distortions[0]) ? (DISTORTIONS.filter(function (x) { return x.k === r.distortions[0]; })[0] || {}).name : 'No distortion tagged';
    return '<button class="jrow" data-cbtopen="' + i + '"><div class="jb"><b>' + esc((r.situation || '').slice(0, 44)) + ((r.situation || '').length > 44 ? '\u2026' : '') + '</b><small>' + fmtDate(r.ts) + ' \u00b7 ' + esc(d0) + '</small></div><span class="chev"></span></button>';
  }).join('');
  return '<button class="bk" data-action="gohome">\u2190 Home</button>' +
    '<div class="eb mt8">CBT Coach</div><h2 class="disp mt8">Examine a thought.</h2>' +
    '<p class="sub">A guided thought record \u2014 the classic CBT worksheet, structured. You do the thinking; the coach provides the frame. Everything stays on your device.</p>' +
    '<div class="card pa mt14" style="background:var(--surf2);border-style:dashed"><p class="sub" style="font-size:12px">This is a self-reflection tool, not therapy or medical advice. If you\u2019re in crisis or thinking about harming yourself, please reach out now \u2014 iCall <b>9152987821</b> \u00b7 AASRA <b>9820466726</b> \u00b7 or your local emergency number.</p></div>' +
    '<button class="btn mt14" data-action="cbtnew">New thought record \u2192</button>' + backupNudgeHTML() +
    stats +
    (rows ? '<div class="mt18"><div class="seclabel">Past records</div>' + rows + '</div>' : '');
}

function cbtStepHTML() {
  var d = cbtDraft();
  var steps = ['Situation', 'Emotion', 'The thought', 'Thinking patterns', 'Evidence', 'Balanced thought', 'Re-rate'];
  var head = '<button class="bk" data-action="cbtback">\u2190</button>' +
    '<div class="eb mt8">Thought record \u00b7 step ' + (d.step + 1) + ' of 7</div>' +
    '<div class="progress mt8"><i style="width:' + Math.round(100 * (d.step + 1) / 7) + '%"></i></div>' +
    '<h2 class="disp mt14" style="font-size:26px">' + steps[d.step] + '</h2>';
  var body = '';
  if (d.step === 0) {
    body = '<p class="sub">What happened? Just the facts \u2014 where, when, who. One or two lines.</p>' +
      '<textarea class="acin mt14" id="cbtf" rows="3" placeholder="e.g. Sent my project to a friend, no reply for two days.">' + esc(d.situation) + '</textarea>' +
      '<div class="eb mt14">Where does this belong? <span style="text-transform:none;letter-spacing:0">(optional)</span></div>' +
      '<div class="pill-row mt8">' + CBT_TRIGGERS.map(function (t) {
        return '<button class="pill' + (d.trigger === t ? ' selp' : '') + '" data-cbttrig="' + t + '">' + t + '</button>';
      }).join('') + '</div>';
  } else if (d.step === 1) {
    body = '<p class="sub">What did you feel, and how strong was it?</p>' +
      '<div class="pill-row mt14">' + EMOTIONS.map(function (e) {
        return '<button class="pill' + (d.emotion === e ? ' selp' : '') + '" data-cbtemo="' + e + '">' + e + '</button>';
      }).join('') + '</div>' +
      '<div class="mt18"><div class="row" style="justify-content:space-between"><span class="eb">Intensity</span><b class="mono" id="cbtev">' + d.emoBefore + '</b></div>' +
      '<input type="range" min="0" max="100" value="' + d.emoBefore + '" id="cbtr" class="slider mt8"></div>';
  } else if (d.step === 2) {
    body = '<p class="sub">What went through your mind in that moment? Write the thought raw, as it sounded in your head. Then rate how much you believe it right now.</p>' +
      '<textarea class="acin mt14" id="cbtf" rows="3" placeholder="e.g. They hated it and don\u2019t know how to tell me.">' + esc(d.thought) + '</textarea>' +
      '<div class="mt18"><div class="row" style="justify-content:space-between"><span class="eb">Belief in this thought</span><b class="mono" id="cbtev">' + d.beliefBefore + '%</b></div>' +
      '<input type="range" min="0" max="100" value="' + d.beliefBefore + '" id="cbtr" class="slider mt8"></div>';
  } else if (d.step === 3) {
    body = '<p class="sub">Do any of these thinking patterns fit? Tap the ones that might apply \u2014 they\u2019re possibilities, not verdicts.</p>' +
      DISTORTIONS.map(function (x) {
        var sel = d.distortions.indexOf(x.k) !== -1;
        return '<button class="dcard' + (sel ? ' seld' : '') + '" data-cbtd="' + x.k + '">' +
          '<b>' + x.name + '</b><p>' + x.desc + '</p><i>' + x.ex + '</i></button>';
      }).join('');
  } else if (d.step === 4) {
    body = '<p class="sub">Now be the lawyer for both sides.</p>' +
      '<div class="eb mt14">Evidence FOR the thought</div>' +
      '<textarea class="acin mt8" id="cbtf" rows="3" placeholder="What facts support it? One per line.">' + esc(d.evFor.join('\n')) + '</textarea>' +
      '<div class="eb mt14">Evidence AGAINST the thought</div>' +
      '<textarea class="acin mt8" id="cbtf2" rows="3" placeholder="What facts don\u2019t fit it? One per line.">' + esc(d.evAgainst.join('\n')) + '</textarea>';
  } else if (d.step === 5) {
    body = '<p class="sub">Write a thought that fits ALL the evidence \u2014 both columns. Not fake-positive, just accurate. A useful frame: <i>"Even though \u2026 , the evidence shows \u2026"</i></p>' +
      '<textarea class="acin mt14" id="cbtf" rows="4" placeholder="Even though they haven\u2019t replied, two days of silence has many boring explanations \u2014 and last time they replied late too.">' + esc(d.balanced) + '</textarea>';
  } else {
    body = '<p class="sub">Read your balanced thought once more. Now re-rate honestly \u2014 no pressure for the numbers to move.</p>' +
      '<div class="card pa mt14" style="background:var(--surf2)"><p class="sub" style="font-size:13px;font-style:italic">\u201c' + esc(d.balanced || '\u2014') + '\u201d</p></div>' +
      '<div class="mt18"><div class="row" style="justify-content:space-between"><span class="eb">Belief in the original thought now</span><b class="mono" id="cbtev">' + d.beliefAfter + '%</b></div>' +
      '<input type="range" min="0" max="100" value="' + d.beliefAfter + '" id="cbtr" class="slider mt8"></div>' +
      '<div class="mt18"><div class="row" style="justify-content:space-between"><span class="eb">' + esc(d.emotion) + ' intensity now</span><b class="mono" id="cbtev2">' + d.emoAfter + '</b></div>' +
      '<input type="range" min="0" max="100" value="' + d.emoAfter + '" id="cbtr2" class="slider mt8"></div>';
  }
  var last = d.step === 6;
  return head + body +
    '<button class="btn mt24" data-action="cbtnext">' + (last ? 'Finish record' : 'Continue \u2192') + '</button>';
}

function viewCbtWizard() { return cbtStepHTML(); }

function cbtCrisisHTML() {
  return '<div class="eb">Pause</div><h2 class="disp mt8" style="font-size:26px">This sounds heavier than a worksheet.</h2>' +
    '<p class="sub mt14">What you wrote mentions harm, and a thought record isn\u2019t the right tool for that \u2014 a person is. Please reach out right now:</p>' +
    '<div class="card pa mt14"><b style="font-size:14px">iCall</b><p class="sub" style="font-size:13px">9152987821 \u00b7 Mon\u2013Sat, 10am\u20138pm</p></div>' +
    '<div class="card pa mt14"><b style="font-size:14px">AASRA</b><p class="sub" style="font-size:13px">9820466726 \u00b7 24\u00d77</p></div>' +
    '<p class="sub mt14" style="font-size:13px">If you\u2019re in immediate danger, call your local emergency number. You matter more than any exercise in this app.</p>' +
    '<button class="btn ghost mt18" data-action="gocoach">\u2190 Back to coach</button>';
}

function cbtFinishRecord() {
  var d = cbtDraft();
  var ex = cbtExerciseFor(d.distortions);
  var rec = { ts: Date.now(), situation: d.situation, trigger: d.trigger, emotion: d.emotion, emoBefore: d.emoBefore, emoAfter: d.emoAfter,
    thought: d.thought, beliefBefore: d.beliefBefore, beliefAfter: d.beliefAfter,
    distortions: d.distortions.slice(), evFor: d.evFor, evAgainst: d.evAgainst, balanced: d.balanced, exercise: ex };
  var recs = cbtRecords(); recs.unshift(rec); cbtSaveRecords(recs);
  state.cbtDraft = null;
  return rec;
}

function cbtResultHTML(rec) {
  var drop = rec.beliefBefore - rec.beliefAfter;
  var edrop = rec.emoBefore - rec.emoAfter;
  return '<div class="eb">Record saved</div><h2 class="disp mt8" style="font-size:26px">Worked through.</h2>' +
    '<div class="statrow"><div class="sc"><b>' + (drop > 0 ? '\u2212' + drop : drop === 0 ? '0' : '+' + Math.abs(drop)) + '</b><small>Belief shift</small></div>' +
    '<div class="sc"><b>' + (edrop > 0 ? '\u2212' + edrop : edrop === 0 ? '0' : '+' + Math.abs(edrop)) + '</b><small>' + esc(rec.emotion) + '</small></div>' +
    '<div class="sc"><b>' + rec.distortions.length + '</b><small>Patterns</small></div></div>' +
    '<div class="card pa mt18" style="border-color:var(--ink)"><div class="eb">Your exercise \u00b7 today</div>' +
    '<b style="font-size:15px;display:block;margin-top:8px">' + esc(rec.exercise.t) + '</b>' +
    '<p class="sub mt8" style="font-size:13px">' + esc(rec.exercise.p) + '</p></div>' +
    (drop <= 0 ? '<p class="sub mt14" style="font-size:12.5px">The belief didn\u2019t drop \u2014 that\u2019s okay and honest. Some thoughts need several records, and some are partly true and deserve problem-solving instead of reframing.</p>' : '') +
    '<button class="btn mt18" data-action="gocoach">Done</button>';
}

function reviewHTML(r) {
  if (!r.answers) return '';
  var labels = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];
  var tensionQs = {};
  if (r.advanced) r.advanced.contradictions.forEach(function (c) { tensionQs[c.q1] = 1; tensionQs[c.q2] = 1; });
  var rows = QUESTIONS.map(function (q, i) {
    var v = r.answers[i];
    var dk = q.f.split('.')[0], fk = q.f.split('.')[1];
    var tension = tensionQs[q.t] ? '<span class="tnz">tension</span>' : '';
    return '<div class="rvw"><div class="rvq">' + esc(q.t) + tension + '</div>' +
      '<div class="rvm"><span class="mono" style="color:' + DIMS[dk].color + '">' + esc(DIMS[dk].facets[fk].name) + '</span>' +
      '<span>' + (v == null ? '<i style="color:var(--faint)">skipped</i>' : esc(labels[v - 1])) + '</span></div></div>';
  }).join('');
  return '<div class="mt24"><div class="seclabel">Transparency</div>' +
    '<details class="card rvwrap"><summary class="pa"><div class="eb">Review your answers \u00b7 40</div>' +
    '<p class="sub mt8" style="font-size:12.5px">Every question, what you said, and which facet it fed. Items marked <b>tension</b> are the pairs you answered in opposite directions.</p></summary>' +
    '<div class="rvlist">' + rows + '</div></details></div>';
}

function viewYou() {
  if (!state.result) {
    return emptyState('You', 'Take the reading first', 'Forty quick questions map your five PRISM dimensions and place you among 36 archetypes.', 'Start the assessment', 'start');
  }
  var r = state.result, m = r.match, color = m.primary === undefined ? 'var(--accent)' : DIMS[m.primary].color;
  if (m.key === 'PRISM') color = 'var(--accent)';
  var sig = Engine.signatureTraits(r.facets);
  var sigPills = sig.map(function (t) { return '<span class="pill"><span class="pdot" style="background:' + t.color + '"></span>' + esc(t.name) + '</span>'; }).join('');
  var lowDim = DIM_ORDER.slice().sort(function (a, b) { return r.dims[a] - r.dims[b]; })[0];
  var lowNote = (m.lowSignal) ? '<div class="card pa" style="border-color:color-mix(in srgb,var(--I) 40%,var(--line));background:color-mix(in srgb,var(--I) 6%,var(--surf));margin-bottom:14px">' +
      '<b style="font-family:Space Grotesk;font-weight:700;color:var(--I)">Low-signal reading</b>' +
      '<p class="sub mt8" style="font-size:13px">Your answers were very uniform, so this archetype is tentative — the engine couldn\'t find a clear signal. Retake it and answer more decisively for a confident reading.</p></div>' : '';

  var facetBlocks = DIM_ORDER.map(function (d) {
    var rows = Object.keys(DIMS[d].facets).map(function (fk) {
      var key = d + '.' + fk, s = r.facets[key], fac = DIMS[d].facets[fk];
      var pole = s >= 50 ? fac.hi : fac.lo;
      return '<div class="facet"><div class="top"><b>' + esc(pole[0]) + '</b><span class="v">' + s + '</span></div>' +
        '<div class="desc">' + esc(pole[1]) + '</div>' +
        '<div class="minitrack"><i style="width:' + s + '%;background:' + DIMS[d].color + '"></i></div></div>';
    }).join('');
    return '<details class="card pa mt14"><summary style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;list-style:none">' +
      '<b style="font-family:Space Grotesk;font-weight:700;color:' + DIMS[d].color + '">' + DIMS[d].name + '</b>' +
      '<span class="mono" style="color:var(--mut)">' + r.dims[d] + '</span></summary>' +
      '<div class="mt8">' + rows + '</div></details>';
  }).join('');

  return lowNote + '<div class="row" style="justify-content:space-between;align-items:center">' +
      '<span class="arcode" style="color:' + color + '">' + esc(m.code) + ' · ' + m.confidence + '% match</span>' +
      '<span class="mono" style="color:var(--faint)">' + fmtDate(r.ts) + '</span></div>' +
    '<div class="arname mt8" style="color:' + color + '">' + esc(m.arche.name) + '</div>' +
    '<div class="artag">' + esc(m.arche.tag) + '</div>' +
    '<p class="sub mt14">' + esc(m.arche.desc) + '</p>' +

    '<div class="vizwrap mt18">' + radarSVG(r.dims) + '</div>' +
    '<div class="mt18">' + fingerprintHTML(r.dims) + '</div>' +
    '<div class="mt18">' + spectrumHTML(r.dims) + '</div>' +

    '<button class="btn ghost mt14" data-action="sharecard">Share your reading card</button>' +

    (window.Engine2 ? Engine2.sectionHTML(r, state.journal) : '') +

    reviewHTML(r) +

    '<div id="clustercard"></div>' +

    '<div class="mt24"><div class="seclabel">Signature traits</div><div class="pill-row">' + sigPills + '</div></div>' +

    '<div class="card pa mt18"><div class="eb">Strengths</div><div class="pill-row mt8">' +
      m.arche.strengths.map(function (s) { return '<span class="pill">' + esc(s) + '</span>'; }).join('') + '</div></div>' +

    '<div class="card pa mt14"><div class="eb">Shadow</div><p class="sub mt8">' + esc(m.arche.shadow) +
      ' Your quietest dimension is <b style="color:' + DIMS[lowDim].color + '">' + DIMS[lowDim].name + '</b> (' + r.dims[lowDim] + ') — where growth tends to hide.</p></div>' +

    '<div class="card pa mt14"><div class="eb">Under stress</div><p class="sub mt8">When pressure mounts, ' + esc(m.arche.name) + ' ' + esc(m.arche.stress) + '</p></div>' +

    '<div class="card pa mt14"><div class="eb">Growth edge</div><p class="sub mt8">' + esc(m.arche.growth) + '</p></div>' +

    '<div class="mt24"><div class="seclabel">Full breakdown · 20 facets</div>' + facetBlocks + '</div>' +

    '<div class="row mt24"><button class="btn accent" data-action="share">Share card</button>' +
      '<button class="btn ghost" data-action="sharelink" style="flex:none">Copy link</button></div>' +
    '<button class="btn ghost mt14" data-action="start">Retake the reading</button>' +
    '<p class="mono mt18" style="text-align:center;color:var(--faint)">Reading by the PRISM engine · <b style="color:var(--mut)">' + esc(AUTHOR.name) + '</b></p>';
}
state._mountYouViz = function () {};

/* ---- ATLAS ---- */
function viewAtlas() {
  function card(key, name, dot, code) {
    return '<button class="acard" data-arche="' + key + '"><span class="dot" style="background:' + dot + '"></span>' +
      '<h4>' + esc(name) + '</h4><small>' + code + '</small></button>';
  }
  var cards = '';
  DIM_ORDER.forEach(function (d) { cards += card('PURE_' + d, ARCH.PURE[d].name, DIMS[d].color, d + ' · pure'); });
  DIM_ORDER.forEach(function (p) { DIM_ORDER.forEach(function (s) { if (p === s) return; cards += card(p + s, ARCH[p][s].name, DIMS[p].color, p + ' · ' + s); }); });
  Object.keys(ARCH.TWIN).forEach(function (pr) { cards += card('TWIN_' + pr, ARCH.TWIN[pr].name, 'linear-gradient(90deg,' + DIMS[pr[0]].color + ',' + DIMS[pr[1]].color + ')', pr[0] + ' = ' + pr[1]); });
  cards += card('PRISM', 'The Prism', 'linear-gradient(90deg,' + DIMS.P.color + ',' + DIMS.M.color + ')', 'balanced');
  return '<div class="eb">The Atlas</div><h2 class="disp mt8">36 archetypes</h2>' +
    '<p class="sub mt8" style="margin-bottom:18px">Five pure types, twenty blends, ten twins, and the Prism. Tap any plate to read it in full.</p>' +
    '<div class="agrid">' + cards + '</div>';
}
function archeMeta(key) {
  if (key === 'PRISM') return { lead: null, code: 'BALANCED' };
  if (key.indexOf('PURE_') === 0) { var d = key.slice(5); return { lead: d, code: d + ' · pure' }; }
  if (key.indexOf('TWIN_') === 0) return { lead: key[5], code: key[5] + ' = ' + key[6] };
  return { lead: key[0], code: key[0] + '·' + key[1] };
}
function archeByKey(key) {
  if (key === 'PRISM') return ARCH.PRISM;
  if (key.indexOf('PURE_') === 0) return ARCH.PURE[key.slice(5)];
  if (key.indexOf('TWIN_') === 0) return ARCH.TWIN[key.slice(5)];
  return ARCH[key[0]][key[1]];
}
function openArche(key) {
  var a = archeByKey(key);
  var meta = archeMeta(key);
  var color = meta.lead ? DIMS[meta.lead].color : 'var(--accent)';
  var dims = Engine.exemplar(key);
  var html = '<div class="sheet">' +
    '<div class="grab"></div>' +
    '<div class="shead"><div><span class="arcode" style="color:' + color + '">' + meta.code + '</span>' +
      '<div class="arname mt8" style="color:' + color + '">' + esc(a.name) + '</div>' +
      '<div class="artag">' + esc(a.tag) + '</div></div>' +
      '<button class="closebtn" data-close="1"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' +
    '<div class="pad" style="padding-top:14px">' +
      '<p class="sub">' + esc(a.desc) + '</p>' +
      '<div class="vizwrap mt18">' + radarSVG(dims, 200) + '</div>' +
      '<div class="card pa mt14"><div class="eb">Strengths</div><div class="pill-row mt8">' +
        a.strengths.map(function (s) { return '<span class="pill">' + esc(s) + '</span>'; }).join('') + '</div></div>' +
      '<div class="card pa mt14"><div class="eb">Shadow</div><p class="sub mt8">' + esc(a.shadow) + '</p></div>' +
      '<div class="card pa mt14"><div class="eb">Growth edge</div><p class="sub mt8">' + esc(a.growth) + '</p></div>' +
    '</div></div>';
  openSheet(html);
}

/* ---- MATCH ---- */
function matchOptions() {
  var opts = [];
  if (state.result) opts.push({ id: 'self', label: 'You · ' + state.result.match.arche.name, dims: state.result.dims, name: 'You' });
  state.journal.forEach(function (j, i) { opts.push({ id: 'j' + i, label: fmtDate(j.ts) + ' · ' + j.name, dims: j.dims, name: j.name.replace(/^The\s+/, '') }); });
  DIM_ORDER.forEach(function (d) { opts.push({ id: 'PURE_' + d, label: ARCH.PURE[d].name, dims: Engine.exemplar('PURE_' + d), name: ARCH.PURE[d].name.replace(/^The\s+/, '') }); });
  DIM_ORDER.forEach(function (p) { DIM_ORDER.forEach(function (s) { if (p === s) return; opts.push({ id: p + s, label: ARCH[p][s].name, dims: Engine.exemplar(p + s), name: ARCH[p][s].name.replace(/^The\s+/, '') }); }); });
  Object.keys(ARCH.TWIN).forEach(function (pr) { opts.push({ id: 'TWIN_' + pr, label: ARCH.TWIN[pr].name, dims: Engine.exemplar('TWIN_' + pr), name: ARCH.TWIN[pr].name.replace(/^The\s+/, '') }); });
  opts.push({ id: 'PRISM', label: 'The Prism', dims: Engine.exemplar('PRISM'), name: 'Prism' });
  return opts;
}
function viewMatch() {
  var opts = matchOptions();
  function sel(id, defIdx) {
    return '<select id="' + id + '">' + opts.map(function (o, i) {
      return '<option value="' + i + '"' + (i === defIdx ? ' selected' : '') + '>' + esc(o.label) + '</option>';
    }).join('') + '</select>';
  }
  var aDef = 0, bDef = opts.length > 1 ? 1 : 0;
  return '<div class="eb">Compatibility</div><h2 class="disp mt8">Match two profiles</h2>' +
    '<p class="sub mt8" style="margin-bottom:16px">Compare any two — your readings, saved entries, or any of the 36 archetypes. Pure PRISM math, no guesswork.</p>' +
    '<div class="pickrow"><div class="select">' + sel('mA', aDef) + '</div><div class="select">' + sel('mB', bDef) + '</div></div>' +
    '<div id="matchresult" class="mt18"></div>';
}
function mountMatch() {
  var opts = matchOptions();
  function run() {
    var a = opts[+$('#mA').value], b = opts[+$('#mB').value];
    var c = Engine.compatibility(a.dims, b.dims, a.name, b.name);
    var off = 326 - 326 * (c.score / 100);

    /* spectrum overlay: both profiles on one track per dimension */
    var overlay = DIM_ORDER.map(function (d) {
      var va = Math.round(a.dims[d]), vb = Math.round(b.dims[d]), gap = Math.abs(va - vb);
      return '<div class="cmp"><div class="cmphd"><b style="color:' + DIMS[d].color + '">' + DIMS[d].name + '</b>' +
        '<span class="mono" style="font-size:11px;color:var(--faint)">\u0394 ' + gap + '</span></div>' +
        '<div class="cmptrack">' +
        '<i class="ma" style="left:' + va + '%"></i>' +
        '<i class="mb" style="left:' + vb + '%"></i>' +
        '<b style="left:' + Math.min(va, vb) + '%;width:' + Math.max(gap, 1) + '%;background:color-mix(in srgb,' + DIMS[d].color + ' 22%,transparent)"></b>' +
        '</div></div>';
    }).join('');

    /* gap analysis: biggest difference, strongest alignment */
    var gaps = DIM_ORDER.map(function (d) { return { d: d, gap: Math.abs(a.dims[d] - b.dims[d]) }; })
      .sort(function (x, y) { return y.gap - x.gap; });
    var hi = gaps[0], lo = gaps[gaps.length - 1];
    var analysis =
      '<div class="card pa mt14"><div class="eb">Where you differ most</div>' +
      '<p class="sub mt8" style="font-size:13px"><b style="color:' + DIMS[hi.d].color + '">' + DIMS[hi.d].name + '</b> \u2014 ' + Math.round(hi.gap) + ' points apart. ' + esc(DIMS[hi.d].blurb) + ' This is where friction or complement lives.</p></div>' +
      '<div class="card pa mt14"><div class="eb">Where you align</div>' +
      '<p class="sub mt8" style="font-size:13px"><b style="color:' + DIMS[lo.d].color + '">' + DIMS[lo.d].name + '</b> \u2014 only ' + Math.round(lo.gap) + ' points apart. Common ground to build on.</p></div>';

    $('#matchresult').innerHTML =
      '<div style="text-align:center"><div class="ring"><svg viewBox="0 0 120 120">' +
        '<circle cx="60" cy="60" r="52" fill="none" stroke="var(--line2)" stroke-width="9"/>' +
        '<circle cx="60" cy="60" r="52" fill="none" stroke="var(--ink)" stroke-width="9" stroke-linecap="round" stroke-dasharray="326" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 60 60)"/>' +
        '</svg><div class="pct"><b>' + c.score + '</b><small>compatibility</small></div></div>' +
      '<div class="pair"><div class="ava"><div class="blob ba">' + esc(a.name[0]) + '</div><div class="nm">' + esc(a.name) + '</div></div>' +
      '<div class="ava"><div class="blob bb">' + esc(b.name[0]) + '</div><div class="nm">' + esc(b.name) + '</div></div></div></div>' +
      '<div class="card pa mt18"><div class="eb">Side by side</div><div class="lg mt8"><span class="lga">\u25CF ' + esc(a.name) + '</span><span class="lgb">\u25CB ' + esc(b.name) + '</span></div>' + overlay + '</div>' +
      analysis +
      '<div class="mt14">' + c.notes.map(function (n) {
        return '<div class="card pa mt14"><b style="font-size:13.5px;font-weight:650">' + esc(n.t) + '</b><p class="sub mt8" style="font-size:13px">' + esc(n.p) + '</p></div>';
      }).join('') + '</div>';
  }
  $('#mA').addEventListener('change', run); $('#mB').addEventListener('change', run); run();
}

/* ---- JOURNAL ---- */

/* ================= PATTERN INVESTIGATOR · deterministic, evidence-cited ================= */
function halves(arr) {
  var mid = Math.floor(arr.length / 2);
  return { early: arr.slice(mid), late: arr.slice(0, mid) }; // records are newest-first
}
function topCount(pairs) {
  var f = {};
  pairs.forEach(function (k) { if (k) f[k] = (f[k] || 0) + 1; });
  return Object.keys(f).map(function (k) { return { k: k, n: f[k] }; }).sort(function (a, b) { return b.n - a.n; });
}
function distName(k) { var d = DISTORTIONS.filter(function (x) { return x.k === k; })[0]; return d ? d.name : k; }
function distDim(k) { var d = DISTORTIONS.filter(function (x) { return x.k === k; })[0]; return d ? d.dim : null; }

function patternReport() {
  var recs = cbtRecords();
  var items = bdItems();
  var journal = state.journal || [];
  var S = []; // sections: {t, lines:[{p, ev}], need}

  /* -- thoughts -- */
  if (recs.length >= 3) {
    var allD = []; recs.forEach(function (r) { (r.distortions || []).forEach(function (k) { allD.push(k); }); });
    var top = topCount(allD);
    var lines = [];
    if (top.length) {
      var t0 = top[0];
      var share = Math.round(100 * recs.filter(function (r) { return (r.distortions || []).indexOf(t0.k) !== -1; }).length / recs.length);
      lines.push({ p: '<b>' + distName(t0.k) + '</b> is your most recurring thinking pattern.', ev: t0.n + ' times across ' + recs.length + ' records (' + share + '%)' });
      var h = halves(recs);
      function cnt(list, k) { return list.filter(function (r) { return (r.distortions || []).indexOf(k) !== -1; }).length; }
      if (h.early.length >= 2 && h.late.length >= 2) {
        var e = cnt(h.early, t0.k), l = cnt(h.late, t0.k);
        if (l < e) lines.push({ p: 'This pattern is <b>appearing less</b> in your recent records \u2014 movement in the right direction.', ev: e + ' of ' + h.early.length + ' earlier vs ' + l + ' of ' + h.late.length + ' recent' });
        else if (l > e) lines.push({ p: 'This pattern is <b>appearing more</b> recently \u2014 worth watching, not judging.', ev: e + ' of ' + h.early.length + ' earlier vs ' + l + ' of ' + h.late.length + ' recent' });
      }
      var dim = distDim(t0.k);
      if (dim && state.result && state.result.dims) {
        lines.push({ p: 'Observation, not conclusion: this pattern is commonly linked to your <b style="color:' + DIMS[dim].color + '">' + DIMS[dim].name + '</b> dimension, where you scored <b class="mono">' + Math.round(state.result.dims[dim]) + '</b>.', ev: 'static PRISM mapping + your reading' });
      }
    }
    S.push({ t: 'Thoughts', lines: lines });
  } else S.push({ t: 'Thoughts', need: 'Needs 3+ thought records \u00b7 you have ' + recs.length });

  /* -- emotions -- */
  if (recs.length >= 3) {
    var emoTop = topCount(recs.map(function (r) { return r.emotion; }));
    var lines2 = [];
    if (emoTop.length) {
      lines2.push({ p: '<b>' + emoTop[0].k + '</b> is the emotion you examine most.', ev: emoTop[0].n + ' of ' + recs.length + ' records' });
      var byEmo = {};
      recs.forEach(function (r) {
        if (typeof r.emoBefore === 'number' && typeof r.emoAfter === 'number') {
          (byEmo[r.emotion] = byEmo[r.emotion] || []).push(r.emoBefore - r.emoAfter);
        }
      });
      var best = Object.keys(byEmo).map(function (k) { return { k: k, avg: Math.round(byEmo[k].reduce(function (a, b) { return a + b; }, 0) / byEmo[k].length), n: byEmo[k].length }; })
        .filter(function (x) { return x.n >= 2; }).sort(function (a, b) { return b.avg - a.avg; });
      if (best.length) lines2.push({ p: '<b>' + best[0].k + '</b> responds best to working it through \u2014 it drops the most.', ev: 'average \u2212' + best[0].avg + ' intensity across ' + best[0].n + ' records' });
    }
    S.push({ t: 'Emotions', lines: lines2 });
  } else S.push({ t: 'Emotions', need: 'Needs 3+ thought records' });

  /* -- triggers -- */
  var trigRecs = recs.filter(function (r) { return r.trigger; });
  if (trigRecs.length >= 3) {
    var tt = topCount(trigRecs.map(function (r) { return r.trigger; }));
    S.push({ t: 'Triggers', lines: [{ p: '<b>' + tt[0].k + '</b> is your most common context for difficult thoughts.', ev: tt[0].n + ' of ' + trigRecs.length + ' tagged records' }] });
  } else S.push({ t: 'Triggers', need: 'Tag the context in new thought records \u00b7 ' + trigRecs.length + '/3 tagged so far' });

  /* -- behaviors & habits -- */
  if (items.length >= 10) {
    var lines3 = [];
    var tasks = items.filter(function (i) { return i.cat === 'task'; });
    if (tasks.length >= 3) {
      var done = tasks.filter(function (i) { return i.done; }).length;
      var rate = Math.round(100 * done / tasks.length);
      lines3.push({ p: 'Task follow-through: <b class="mono">' + rate + '%</b>' + (rate >= 60 ? ' \u2014 a real strength.' : ' \u2014 dumping them is step one; the board is waiting.'), ev: done + ' of ' + tasks.length + ' tasks checked off' });
    }
    var late = items.filter(function (i) { var h = new Date(i.ts).getHours(); return h >= 22 || h < 4; }).length;
    var latePct = Math.round(100 * late / items.length);
    if (latePct >= 40) lines3.push({ p: 'Your mind gets loud <b>late at night</b> \u2014 a pre-sleep dump might be worth making a ritual.', ev: latePct + '% of thoughts logged between 10pm\u20134am' });
    var worries = items.filter(function (i) { return i.cat === 'worry'; }).length;
    lines3.push({ p: 'Mind mix: <b class="mono">' + Math.round(100 * worries / items.length) + '%</b> of what you dump is worry.', ev: worries + ' of ' + items.length + ' thoughts' });
    S.push({ t: 'Behavior & habits', lines: lines3 });
  } else S.push({ t: 'Behavior & habits', need: 'Needs 10+ dumped thoughts \u00b7 you have ' + items.length });

  /* -- connections -- */
  if (recs.length >= 4) {
    var co = {};
    recs.forEach(function (r) { (r.distortions || []).forEach(function (k) { var key = r.emotion + '\u2194' + distName(k); co[key] = (co[key] || 0) + 1; }); });
    var coTop = Object.keys(co).map(function (k) { return { k: k, n: co[k] }; }).sort(function (a, b) { return b.n - a.n; });
    if (coTop.length && coTop[0].n >= 2) {
      S.push({ t: 'Connections', lines: [{ p: 'When you feel one, the other tends to be there: <b>' + coTop[0].k + '</b>.', ev: 'co-occur in ' + coTop[0].n + ' records' }] });
    } else S.push({ t: 'Connections', need: 'No pair repeats enough yet to call it a connection' });
  } else S.push({ t: 'Connections', need: 'Needs 4+ thought records' });

  /* -- change over time / skill -- */
  if (recs.length >= 4) {
    var h2 = halves(recs);
    function avgDrop(list) {
      var v = list.filter(function (r) { return typeof r.beliefBefore === 'number' && typeof r.beliefAfter === 'number'; });
      if (!v.length) return null;
      return Math.round(v.reduce(function (a, r) { return a + (r.beliefBefore - r.beliefAfter); }, 0) / v.length);
    }
    var eD = avgDrop(h2.early), lD = avgDrop(h2.late);
    var lines4 = [];
    if (eD !== null && lD !== null) {
      if (lD > eD) lines4.push({ p: 'Your reframing is <b>getting stronger</b>: recent records shift belief more than early ones did. This is the skill CBT builds.', ev: 'avg drop ' + eD + ' \u2192 ' + lD + ' points' });
      else if (lD < eD) lines4.push({ p: 'Recent thoughts are shifting <b>less</b> than earlier ones \u2014 possibly stickier topics. Some thoughts need several passes; that\u2019s normal.', ev: 'avg drop ' + eD + ' \u2192 ' + lD + ' points' });
      else lines4.push({ p: 'Your belief shifts are steady over time.', ev: 'avg drop ' + eD + ' points in both halves' });
    }
    if (journal.length >= 2) {
      lines4.push({ p: 'Your PRISM readings also track change \u2014 the drift chart in this tab shows dimension movement across ' + journal.length + ' readings.', ev: 'journal history' });
    }
    S.push({ t: 'Change over time', lines: lines4 });
  } else S.push({ t: 'Change over time', need: 'Needs 4+ thought records' });

  /* -- strengths -- */
  var lines5 = [];
  var withEv = recs.filter(function (r) { return (r.evAgainst || []).length; });
  if (withEv.length >= 3) {
    var avgAg = withEv.reduce(function (a, r) { return a + r.evAgainst.length; }, 0) / withEv.length;
    if (avgAg >= 1.5) lines5.push({ p: 'You\u2019re good at finding <b>counter-evidence</b> \u2014 the hardest CBT skill.', ev: avgAg.toFixed(1) + ' pieces of against-evidence per record' });
  }
  var posDrops = recs.filter(function (r) { return (r.beliefBefore - r.beliefAfter) > 0; }).length;
  if (recs.length >= 3 && posDrops / recs.length >= 0.6) lines5.push({ p: 'Most thoughts you work through <b>lose their grip</b> \u2014 the method works for you.', ev: posDrops + ' of ' + recs.length + ' records ended with lower belief' });
  if (lines5.length) S.push({ t: 'Strengths', lines: lines5 });

  return S;
}

function patternsHTML() {
  var S = patternReport();
  var any = S.some(function (s) { return s.lines && s.lines.length; });
  var inner = S.map(function (s) {
    if (s.need) return '<div class="mt14"><div class="eb">' + s.t + '</div><p class="sub mt8" style="font-size:12.5px;color:var(--faint)">' + s.need + '.</p></div>';
    if (!s.lines.length) return '';
    return '<div class="mt14"><div class="eb">' + s.t + '</div>' + s.lines.map(function (l) {
      return '<p class="sub mt8" style="font-size:13px">' + l.p + '</p><p class="mono" style="font-size:10px;color:var(--faint);margin-top:3px;letter-spacing:.04em">EVIDENCE \u00b7 ' + l.ev + '</p>';
    }).join('') + '</div>';
  }).join('');
  return '<div class="mt24"><div class="seclabel">Pattern investigator</div>' +
    '<details class="card rvwrap"' + (any ? ' open' : '') + '><summary class="pa"><div class="eb">Your patterns, with evidence</div>' +
    '<p class="sub mt8" style="font-size:12.5px">Built only from what you\u2019ve logged \u2014 thought records, dumps, readings. Every claim cites its data; where data is thin, it says so instead of guessing. Observations, not verdicts.</p></summary>' +
    '<div class="rvlist" style="padding:4px 20px 18px">' + inner + '</div></details></div>';
}

function retestInfo() {
  if (!state.journal.length) return null;
  var last = state.journal[0].ts;
  var days = Math.floor((Date.now() - last) / 86400000);
  return { days: days, due: days >= 30, remaining: Math.max(0, 30 - days) };
}

function driftChartHTML() {
  var entries = state.journal.slice(0, 12).reverse(); // oldest -> newest
  if (entries.length < 2) return '';
  var W = 320, H = 120, PX = 6, PY = 8;
  var n = entries.length;
  function x(i) { return PX + (W - 2 * PX) * (i / (n - 1)); }
  function y(v) { return PY + (H - 2 * PY) * (1 - v / 100); }
  var lines = DIM_ORDER.map(function (d) {
    var pts = entries.map(function (e, i) { return x(i).toFixed(1) + ',' + y(e.dims[d]).toFixed(1); }).join(' ');
    var dots = entries.map(function (e, i) {
      return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(e.dims[d]).toFixed(1) + '" r="2.4" fill="' + DIMS[d].color + '"/>';
    }).join('');
    return '<polyline points="' + pts + '" fill="none" stroke="' + DIMS[d].color + '" stroke-width="1.8" stroke-linejoin="round"/>' + dots;
  }).join('');
  var legend = DIM_ORDER.map(function (d) {
    return '<span style="color:' + DIMS[d].color + '">\u25CF ' + d + '</span>';
  }).join(' &nbsp;');
  return '<div class="card pa mt18"><div class="eb">Your drift \u00b7 ' + n + ' readings</div>' +
    '<p class="sub mt8" style="font-size:12.5px">Each line is a dimension across your readings, oldest to latest. Moves under 8 points are retest noise; bigger moves are real shifts.</p>' +
    '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;margin-top:10px">' +
    '<line x1="' + PX + '" y1="' + y(50).toFixed(1) + '" x2="' + (W - PX) + '" y2="' + y(50).toFixed(1) + '" stroke="var(--line)" stroke-dasharray="3 4"/>' +
    lines + '</svg>' +
    '<div class="mono mt8" style="font-size:10px;letter-spacing:.08em">' + legend + '</div></div>';
}

function retestCardHTML() {
  var ri = retestInfo();
  if (!ri) return '';
  if (ri.due) {
    return '<div class="card pa mt18" style="border-color:var(--ink)"><div class="eb">Retest ritual</div>' +
      '<p class="sub mt8" style="font-size:13px">It\u2019s been <b style="color:var(--ink)">' + ri.days + ' days</b> since your last reading. A month is long enough for real drift \u2014 take it again and the journal will chart what moved.</p>' +
      '<button class="btn mt8" data-action="start">Take your monthly reading \u2192</button></div>';
  }
  return '<div class="card pa mt18"><div class="eb">Retest ritual</div>' +
    '<p class="sub mt8" style="font-size:13px">Last reading <b>' + ri.days + ' day' + (ri.days === 1 ? '' : 's') + '</b> ago. Next one unlocks meaning in <b class="mono">' + ri.remaining + 'd</b> \u2014 monthly spacing keeps drift honest, not moody.</p></div>';
}

function viewJournal() {
  if (!state.journal.length) {
    return emptyState('Journal', 'No readings yet', 'Every assessment you complete is saved here so you can watch how you shift over time.', 'Take your first reading', 'start');
  }
  var rows = state.journal.map(function (j, i) {
    return '<button class="jrow" data-load="' + i + '"><div class="jdot" style="background:' + DIMS[j.primary].color + '">' + initials(j.name) + '</div>' +
      '<div class="jb"><b>' + esc(j.name) + '</b><small>' + fmtDate(j.ts) + (i === 0 ? ' \u00b7 latest' : '') + '</small></div><span class="chev"></span></button>';
  }).join('');
  return '<div class="eb">Your journal</div><h2 class="disp mt8">' + state.journal.length + ' reading' + (state.journal.length > 1 ? 's' : '') + '</h2>' +
    retestCardHTML() + driftChartHTML() + patternsHTML() +
    '<div class="mt18">' + rows + '</div>' +
    '<button class="btn ghost mt24" data-action="clearjournal">Clear journal</button>';
}

/* ---- empty state ---- */
function emptyState(label, title, body, cta, action) {
  return '<div class="seclabel">' + label + '</div><div class="empty"><div class="ec">' +
    '<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.5H19l-4.5 3.3L16 17l-4-3-4 3 1.5-5.2L5 8.5h5.2z"/></svg></div>' +
    '<h3>' + esc(title) + '</h3><p>' + esc(body) + '</p>' +
    '<button class="btn accent" data-action="' + action + '" style="max-width:260px;margin:0 auto">' + esc(cta) + '</button></div>';
}

/* ---------------- SHARE CARD (canvas) ---------------- */
function shareCard() {
  if (!state.result) return;
  var r = state.result, m = r.match, W = 1080, H = 1350;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var x = cv.getContext('2d');
  var dark = state.settings.dark;
  var bg = dark ? '#0c0e12' : '#f6f7f9', ink = dark ? '#e9ebf0' : '#0e1116', mut = dark ? '#9aa2b1' : '#5c6472', line = dark ? '#252a33' : '#e4e7ec';
  var colors = { P: '#7c3aed', R: dark ? '#60a5fa' : '#2563eb', I: '#d97706', S: '#e11d48', M: '#059669' };
  function draw() {
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    // prism mark top
    x.strokeStyle = ink; x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(90, 150); x.lineTo(190, 150); x.stroke();
    x.beginPath(); x.moveTo(190, 110); x.lineTo(228, 192); x.lineTo(152, 192); x.closePath(); x.stroke();
    var rays = [['P', 95], ['R', 122], ['I', 150], ['S', 178], ['M', 205]];
    rays.forEach(function (ry) { x.strokeStyle = colors[ry[0]]; x.beginPath(); x.moveTo(212, 151); x.lineTo(330, ry[1]); x.stroke(); });
    // eyebrow
    x.fillStyle = mut; x.font = '500 30px "Space Mono", monospace'; x.textAlign = 'left';
    x.fillText('P S Y C H E   ·   ' + (m.code), 92, 290);
    // name
    x.fillStyle = m.key === 'PRISM' ? colors.R : colors[m.primary];
    x.font = '700 130px "Space Grotesk", sans-serif';
    wrapText(x, m.arche.name, 90, 430, 920, 124);
    // tag
    x.fillStyle = mut; x.font = '500 38px "Inter", sans-serif';
    x.fillText(m.arche.tag, 92, 600);
    // bars
    var by = 720;
    DIM_ORDER.forEach(function (d) {
      x.fillStyle = ink; x.font = '600 36px "Inter", sans-serif'; x.textAlign = 'left';
      x.fillText(DIMS[d].name, 92, by - 14);
      x.fillStyle = mut; x.font = '700 32px "Space Mono", monospace'; x.textAlign = 'right';
      x.fillText(String(r.dims[d]), 988, by - 14);
      x.fillStyle = line; roundRect(x, 92, by, 896, 18, 9); x.fill();
      x.fillStyle = colors[d]; roundRect(x, 92, by, 896 * (r.dims[d] / 100), 18, 9); x.fill();
      by += 116;
    });
    // footer credit
    x.strokeStyle = line; x.lineWidth = 2; x.beginPath(); x.moveTo(92, H - 150); x.lineTo(988, H - 150); x.stroke();
    x.fillStyle = mut; x.font = '400 30px "Space Mono", monospace'; x.textAlign = 'left';
    x.fillText('psyche · PRISM engine', 92, H - 100);
    x.fillStyle = ink; x.font = '700 30px "Space Mono", monospace'; x.textAlign = 'right';
    x.fillText('Built by ' + AUTHOR.name, 988, H - 100);
    // download
    cv.toBlob(function (blob) {
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'psyche-' + m.arche.name.replace(/\s+/g, '-').toLowerCase() + '.png';
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      toast('Card saved to your device');
    }, 'image/png');
  }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(draw); } else { draw(); }
}
function wrapText(ctx, text, x0, y0, maxW, lh) {
  var words = text.split(' '), line = '', y = y0;
  for (var i = 0; i < words.length; i++) {
    var test = line + words[i] + ' ';
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line.trim(), x0, y); line = words[i] + ' '; y += lh; }
    else line = test;
  }
  ctx.fillText(line.trim(), x0, y);
}
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

/* ---------------- SHEETS / SETTINGS ---------------- */
function openSheet(html) {
  closeSheet();
  var scrim = el('<div class="scrim">' + html + '</div>');
  scrim.addEventListener('click', function (e) { if (e.target === scrim || e.target.closest('[data-close]')) closeSheet(); });
  $('#app').appendChild(scrim);
}
function closeSheet() { var s = $('.scrim'); if (s) s.remove(); }


function openMoreGrid() {
  var tiles = [
    { tab: 'you', name: 'You', desc: 'Your latest reading, deep analysis, answers', icon: '<path d="M12 3l1.8 5.5H19l-4.5 3.3L16 17l-4-3-4 3 1.5-5.2L5 8.5h5.2z"/>' },
    { tab: 'atlas', name: 'Atlas', desc: 'All 36 archetypes, explorable', icon: '<rect x="4" y="4" width="7" height="7" rx="1.2"/><rect x="13" y="4" width="7" height="7" rx="1.2"/><rect x="4" y="13" width="7" height="7" rx="1.2"/><rect x="13" y="13" width="7" height="7" rx="1.2"/>' },
    { tab: 'match', name: 'Match', desc: 'Compare two profiles, side by side', icon: '<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>' },
    { tab: 'guide', name: 'Guide', desc: 'What Psyche is and how to use every tool', icon: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5V5.5M8.5 7.5h7M8.5 11h5"/>' },
    { tab: 'settings', name: 'Settings', desc: 'Theme, account, data, about', icon: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>' }
  ];
  var html = '<div class="sheet"><div class="grab"></div>' +
    '<div class="shead"><h2 class="disp">More</h2><button class="closebtn" data-close="1"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' +
    '<div class="pad" style="padding-top:14px"><div class="gridsheet">' +
    tiles.map(function (t) {
      var attr = t.tab ? 'data-gridtab="' + t.tab + '"' : 'data-action="' + t.act + '"';
      return '<button class="gtile" ' + attr + '><svg viewBox="0 0 24 24">' + t.icon + '</svg><b>' + t.name + '</b><p>' + t.desc + '</p></button>';
    }).join('') +
    '</div></div></div>';
  openSheet(html);
}

function openSettings() {
  var s = state.settings;
  var html = '<div class="sheet"><div class="grab"></div>' +
    '<div class="shead"><h2 class="disp">Settings</h2><button class="closebtn" data-close="1"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' +
    '<div class="pad" style="padding-top:14px">' +
      accountSectionHTML() +
      '<div class="card pa mt14"><div class="row" style="justify-content:space-between;align-items:center">' +
        '<div><b style="font-family:Space Grotesk;font-weight:700">Dark mode</b><p class="sub" style="font-size:13px">Switch the instrument to a dark theme.</p></div>' +
        '<button class="btn sm ' + (s.dark ? 'accent' : 'ghost') + '" data-action="toggledark">' + (s.dark ? 'On' : 'Off') + '</button></div></div>' +

      '<button class="btn ghost mt14" data-action="replayintro">Replay intro animation</button>' +
      '<div class="row mt14"><button class="btn ghost" data-action="exportdata">Export data</button>' +
        '<button class="btn ghost" data-action="importdata">Import data</button></div>' +
      '<button class="btn ghost mt14" data-action="resetall" style="color:var(--S);border-color:color-mix(in srgb,var(--S) 35%,var(--line))">Reset everything</button>' +

      '<div class="card pa mt24"><div class="eb">About</div>' +
        '<p class="sub mt8"><b style="color:var(--ink)">Psyche</b> is a personality instrument built on <b style="color:var(--ink)">PRISM</b> — Perception, Response, Identity, Social, Motivation — an original framework distinct from MBTI. It runs entirely on your device: no accounts, no servers, no AI.</p>' +
        '<p class="sub mt14">PRISM framework, engine, and app — <b style="color:var(--ink)">created by ' + esc(AUTHOR.name) + '</b>.</p>' +
        '<p class="mono mt14" style="color:var(--faint)">Psyche ' + APP_VERSION + ' \u00b7 Spectrum under discipline</p></div>' +
    '</div></div>';
  openSheet(html);
}

/* ---------------- CREDITS / SPLASH ---------------- */
function logoSVG() {
  return '<svg class="splogo" viewBox="0 0 150 110" fill="none">' +
    '<line class="beam" x1="6" y1="58" x2="56" y2="58" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/>' +
    '<polygon class="prism" points="58,26 88,88 28,88" stroke="var(--ink)" stroke-width="2.2" fill="color-mix(in srgb,var(--accent) 8%,transparent)"/>' +
    '<g stroke-width="3" stroke-linecap="round">' +
    '<line class="ray r1" x1="72" y1="57" x2="146" y2="32" stroke="#7c3aed"/>' +
    '<line class="ray r2" x1="72" y1="57" x2="146" y2="45" stroke="#2563eb"/>' +
    '<line class="ray r3" x1="72" y1="57" x2="146" y2="58" stroke="#d97706"/>' +
    '<line class="ray r4" x1="72" y1="57" x2="146" y2="71" stroke="#e11d48"/>' +
    '<line class="ray r5" x1="72" y1="57" x2="146" y2="84" stroke="#059669"/></g></svg>';
}
function playCredits(headline, cb) {
  var root = el('<div class="splashroot">' + logoSVG() +
    '<div class="spword">PSYCHE<span class="vv">' + APP_VERSION + '</span></div>' +
    '<div class="spcred">Built by <b>' + esc(AUTHOR.name) + '</b></div>' +
    '<div class="spsmall">' + esc(headline || 'The PRISM personality engine') + '</div></div>');
  $('#app').appendChild(root);
  setTimeout(function () { root.classList.add('done'); setTimeout(function () { root.remove(); if (cb) cb(); }, 560); }, 2300);
}
function dismissSplash() {
  var sp = $('#splash'); if (!sp) return;
  setTimeout(function () { sp.classList.add('done'); setTimeout(function () { sp.remove(); }, 560); }, 2500);
}

/* ---------------- THEME ---------------- */
function applyTheme() { document.body.classList.toggle('dark', !!state.settings.dark); }

/* ---------------- CLOUD UI ---------------- */
function accountSectionHTML() {
  if (!window.Cloud || !Cloud.ready()) {
    return '<div class="card pa"><div class="eb">Cloud · off</div>' +
      '<p class="sub mt8" style="color:var(--mut)">Running fully offline. To turn on accounts, cross-device sync, share links, and rarity stats, add your Supabase keys in <b style="color:var(--ink)">config.js</b> — setup steps are in the README.</p></div>';
  }
  var u = Cloud.user();
  if (u) {
    return '<div class="card pa"><div class="eb">Account · synced</div>' +
      '<p class="sub mt8">Signed in as <b style="color:var(--ink)">' + esc(u.email || 'you') + '</b>. Your readings sync across devices automatically.</p>' +
      '<button class="btn ghost mt14" data-action="signout">Sign out</button></div>';
  }
  if (state.ui && state.ui.otpEmail) {
    return '<div class="card pa"><div class="eb">Check your email</div>' +
      '<p class="sub mt8" style="color:var(--mut)">We sent a 6-digit code to <b style="color:var(--ink)">' + esc(state.ui.otpEmail) + '</b>. Enter it to sign in.</p>' +
      '<input id="acCode" class="acin" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="6-digit code" maxlength="6">' +
      '<div class="row mt8"><button class="btn accent" data-action="otpverify">Verify &amp; sign in</button>' +
      '<button class="btn ghost" data-action="otpcancel">Back</button></div></div>';
  }
  return '<div class="card pa"><div class="eb">Account · sync across devices</div>' +
    '<p class="sub mt8" style="color:var(--mut)">Optional. Sign in to back up and sync your readings across every device.</p>' +
    '<button class="btn mt8" style="width:100%;border:1px solid var(--line);background:var(--surf);color:var(--ink);display:flex;align-items:center;justify-content:center;gap:9px" data-action="google">' +
      '<span style="display:inline-flex;width:18px;height:18px;border-radius:50%;background:#fff;color:#4285F4;font-weight:800;align-items:center;justify-content:center;font-size:12px;border:1px solid #e3e3e3">G</span>Continue with Google</button>' +
    '<div style="display:flex;align-items:center;gap:10px;margin:13px 0;color:var(--faint);font-size:12px"><span style="flex:1;height:1px;background:var(--line)"></span>or<span style="flex:1;height:1px;background:var(--line)"></span></div>' +
    '<input id="acEmail" class="acin" type="email" placeholder="your email" autocomplete="email">' +
    '<button class="btn accent mt8" style="width:100%" data-action="otpsend">Email me a sign-in code</button>' +
    '<details class="mt14" style="color:var(--mut)"><summary style="cursor:pointer;font-size:13px;color:var(--faint)">Use a password instead</summary>' +
      '<input id="acPw" class="acin mt8" type="password" placeholder="password" autocomplete="current-password">' +
      '<div class="row mt8"><button class="btn ghost" data-action="signin">Sign in</button>' +
      '<button class="btn ghost" data-action="signup">Create</button></div></details></div>';
}

function syncFromCloud() {
  if (!window.Cloud || !Cloud.ready() || !Cloud.user()) return;
  Cloud.pull().then(function (cloudReadings) {
    if (!cloudReadings || !cloudReadings.length) { if (state.result) Cloud.pushReading(state.result); return; }
    var seen = {}; state.journal.forEach(function (j) { seen[j.ts] = true; });
    cloudReadings.forEach(function (r) {
      if (r && r.ts && r.match && !seen[r.ts]) {
        state.journal.push({ ts: r.ts, key: r.match.key, name: r.match.arche.name, primary: r.match.primary, dims: r.dims });
        seen[r.ts] = true;
      }
    });
    state.journal.sort(function (a, b) { return b.ts - a.ts; });
    state.journal = state.journal.slice(0, 50);
    save(K.journal, state.journal);
    if (!state.result && cloudReadings[0]) { state.result = cloudReadings[0]; save(K.result, state.result); }
    if (state.result) Cloud.pushReading(state.result);
    if (state.tab === 'journal' || state.tab === 'you') render();
  });
}

function nearestCluster(dims, clusters) {
  var best = null, bestD = Infinity;
  clusters.forEach(function (c) {
    var cen = c.centroid || {};
    var d = DIM_ORDER.reduce(function (acc, k) { var diff = (dims[k] || 0) - (cen[k] || 0); return acc + diff * diff; }, 0);
    if (d < bestD) { bestD = d; best = c; }
  });
  return best;
}

/* ---- AI narrative (Render service, Groq, cached on the result object) ---- */
var AI_BASE = 'https://the-psyche-ai-version.onrender.com';

function fetchNarrative(r) {
  var contradictions = (r.advanced && r.advanced.contradictions)
    ? r.advanced.contradictions.slice(0, 4).map(function (c) { return { facet: c.facetName, gap: c.gap }; })
    : [];
  return fetch(AI_BASE + '/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      feature: 'narrative',
      data: { archetype: r.match.arche.name, dimensions: r.dims, contradictions: contradictions }
    })
  }).then(function (res) { return res.json(); })
    .catch(function () { return { text: null, source: 'error' }; });
}

function fillNarrative(r) {
  var body = $('#ainarrative-body'); if (!body) return;
  /* cached on the reading itself — same reading never re-hits the AI service */
  if (r.aiNarrative) { body.textContent = r.aiNarrative; return; }
  fetchNarrative(r).then(function (res) {
    var live = $('#ainarrative-body'); if (!live) return; // view may have changed while awaiting
    if (res && res.text) {
      live.textContent = res.text;
      r.aiNarrative = res.text;
      if (state.result && state.result.ts === r.ts) save(K.result, state.result);
    } else {
      live.textContent = 'Your narrative couldn\u2019t be generated right now \u2014 the rest of your reading above is unaffected.';
    }
  });
}

function fillClusters(r) {
  var host = $('#clustercard'); if (!host) return;
  if (!window.Cloud || !Cloud.ready()) { host.innerHTML = ''; return; }
  Cloud.getClusters().then(function (payload) {
    if (!payload || !payload.clusters || !payload.clusters.length) { host.innerHTML = ''; return; }
    var best = nearestCluster(r.dims, payload.clusters); if (!best) { host.innerHTML = ''; return; }
    host.innerHTML =
      '<div class="card pa mt18"><div class="eb">Data-driven cluster</div>' +
      '<p class="sub mt8">Beyond the 36 named archetypes, the engine groups ' + (payload.count || 0).toLocaleString() +
        ' real readings by similarity. You land in the <b style="color:var(--accent)">' + esc(best.lead) +
        '\u2011led</b> cluster \u2014 <b>' + best.share_pct + '%</b> of people sit here with you.</p>' +
      '<p class="mono mt8" style="font-size:11px;color:var(--faint)">' + payload.k +
        ' clusters discovered by k\u2011means over the population.</p></div>';
  });
}

function doAuth(mode) {
  var em = $('#acEmail'), pw = $('#acPw');
  var email = em && em.value.trim(), pass = pw && pw.value;
  if (!email || !pass) { toast('Enter email and password'); return; }
  if (pass.length < 6) { toast('Password needs 6+ characters'); return; }
  var op = mode === 'up' ? Cloud.signUp(email, pass) : Cloud.signIn(email, pass);
  op.then(function (res) {
    if (res.error) { toast(res.error.message || 'Auth failed'); return; }
    toast(mode === 'up' ? 'Account created' : 'Signed in');
    syncFromCloud();
    closeSheet(); openSettings();
  }, function () { toast('Auth error'); });
}

function doGoogle() {
  if (!window.Cloud || !Cloud.ready()) { toast('Cloud is off'); return; }
  Cloud.signInWithGoogle().then(function (res) {
    if (res && res.error) toast(res.error.message || 'Google sign-in unavailable');
    // on success the browser redirects to Google, then back; onAuth handles the rest
  }, function () { toast('Google sign-in error'); });
}

function doSendOtp() {
  var em = $('#acEmail');
  var email = em && em.value.trim();
  if (!email || email.indexOf('@') < 0) { toast('Enter a valid email'); return; }
  toast('Sending code\u2026');
  Cloud.sendOtp(email).then(function (res) {
    if (res && res.error) { toast(res.error.message || 'Could not send code'); return; }
    state.ui = state.ui || {}; state.ui.otpEmail = email;
    closeSheet(); openSettings();
  }, function () { toast('Could not send code'); });
}

function doVerifyOtp() {
  var cd = $('#acCode');
  var token = cd && cd.value.trim();
  var email = state.ui && state.ui.otpEmail;
  if (!email) { cancelOtp(); return; }
  if (!token || token.length < 6) { toast('Enter the 6-digit code'); return; }
  Cloud.verifyOtp(email, token).then(function (res) {
    if (res && res.error) { toast(res.error.message || 'Invalid or expired code'); return; }
    if (state.ui) state.ui.otpEmail = null;
    toast('Signed in');
    syncFromCloud();
    closeSheet(); openSettings();
  }, function () { toast('Verification error'); });
}

function cancelOtp() {
  if (state.ui) state.ui.otpEmail = null;
  closeSheet(); openSettings();
}

function doShareLink() {
  if (!state.result) return;
  if (!window.Cloud || !Cloud.ready()) { toast('Add Supabase keys in config.js to enable share links'); return; }
  toast('Creating link\u2026');
  var name = (Cloud.user() && Cloud.user().email) ? Cloud.user().email.split('@')[0] : null;
  Cloud.createShare(state.result, name).then(function (url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { toast('Share link copied'); }, function () { window.prompt('Your share link:', url); });
    } else { window.prompt('Your share link:', url); }
  }, function () { toast('Could not create link'); });
}

/* ---------------- EVENTS ---------------- */
document.addEventListener('click', function (e) {
  var tab = e.target.closest('.tab');
  if (tab) { var tv = tab.getAttribute('data-tab'); if (tv === 'more') { openMoreGrid(); return; } state.tab = tv; render(); return; }

  var lk = e.target.closest('[data-answer]');
  if (lk) { answer(+lk.getAttribute('data-answer')); return; }
  if (e.target.closest('[data-action="qback"]')) { qback(); return; }

  var ac = e.target.closest('[data-arche]');
  if (ac) { openArche(ac.getAttribute('data-arche')); return; }

  var jl = e.target.closest('[data-load]');
  if (jl) { var i = +jl.getAttribute('data-load'); var j = state.journal[i];
    if (j.dims) { state.result = { dims: j.dims, facets: Engine.score({}).facets, match: Engine.match(j.dims), ts: j.ts };
      // recompute facets properly is not possible from journal; keep dims-based match
      state.result.match = Engine.match(j.dims); }
    state.tab = 'you'; closeSheet(); render(); return; }

  var bc = e.target.closest('[data-bdcat]');
  if (bc) { var t = state.bdTriage; if (t) { t.picks[t.i] = bc.getAttribute('data-bdcat'); render(); } return; }
  var bt = e.target.closest('[data-bdtoggle]');
  if (bt) { var items = bdItems(); var it = items[+bt.getAttribute('data-bdtoggle')]; if (it) { it.done = !it.done; bdSave(items); render(); } return; }
  var bx = e.target.closest('[data-bddel]');
  if (bx) { var items2 = bdItems(); items2.splice(+bx.getAttribute('data-bddel'), 1); bdSave(items2); render(); return; }
  var be = e.target.closest('[data-bdexamine]');
  if (be) { var it2 = bdItems()[+be.getAttribute('data-bdexamine')];
    if (it2) { state.cbtDraft = null; var dd = cbtDraft(); dd.situation = it2.text; dd.step = 0; state.tab = 'cbtwizard'; render(); } return; }

  if (e.target.closest('.btn,.tab,.pill,.lk,.dcard,.gtile,.cine-next,.cine-cta,.cine-ghost')) hapt(8);

  var gt = e.target.closest('[data-gridtab]');
  if (gt) { state.tab = gt.getAttribute('data-gridtab'); closeSheet(); render(); return; }

  var tg = e.target.closest('[data-cbttrig]');
  if (tg) { var dt = cbtDraft(); var tv = tg.getAttribute('data-cbttrig'); cbtCollect(); dt.trigger = (dt.trigger === tv ? null : tv); render(); return; }

  var emo = e.target.closest('[data-cbtemo]');
  if (emo) { cbtDraft().emotion = emo.getAttribute('data-cbtemo'); render(); return; }
  var dc = e.target.closest('[data-cbtd]');
  if (dc) { var k = dc.getAttribute('data-cbtd'); var arr = cbtDraft().distortions; var ix = arr.indexOf(k);
    if (ix === -1) arr.push(k); else arr.splice(ix, 1); render(); return; }
  var ro = e.target.closest('[data-cbtopen]');
  if (ro) { var rr = cbtRecords()[+ro.getAttribute('data-cbtopen')]; if (rr) { state.cbtLast = rr; state.tab = 'cbtresult'; render(); } return; }

  var act = e.target.closest('[data-action]');
  if (act && act.getAttribute('data-intro')) markIntroSeen();
  if (!act) return;
  var a = act.getAttribute('data-action');
  switch (a) {
    case 'start': closeSheet(); startAssessment(false); break;
    case 'resume': startAssessment(true); break;
    case 'goyou': state.tab = 'you'; render(); break;
    case 'share': shareCard(); break;
    case 'settings': openSettings(); break;
    case 'toggledark': state.settings.dark = !state.settings.dark; save(K.settings, state.settings); applyTheme(); if (state.tab === 'settings') render(); else { closeSheet(); openSettings(); } break;
    case 'replayintro': closeSheet(); playCredits('The PRISM personality engine'); break;
    case 'signin': doAuth('in'); break;
    case 'signup': doAuth('up'); break;
    case 'google': doGoogle(); break;
    case 'otpsend': doSendOtp(); break;
    case 'otpverify': doVerifyOtp(); break;
    case 'otpcancel': cancelOtp(); break;
    case 'signout': Cloud.signOut().then(function () { toast('Signed out'); closeSheet(); openSettings(); }); break;
    case 'sharelink': doShareLink(); break;
    case 'exportdata': Store.set('psyche.lastExport', cbtRecords().length + bdItems().length); exportData(); break;
    case 'importdata': importData(); break;
    case 'resetall': resetAll(); break;
    case 'installgo': if (_installEvt) { _installEvt.prompt(); _installEvt = null; render(); } break;
    case 'installdismiss': Store.set('psyche.installDismiss', 1); render(); break;
    case 'togglehaptics': state.settings.haptics = state.settings.haptics === false ? true : false; save(K.settings, state.settings); if (state.tab === 'settings') render(); break;
    case 'sharecard': doShareCard(); break;
    case 'nudgedismiss': Store.set('psyche.nudgeAt', cbtRecords().length + bdItems().length); render(); break;
    case 'revealopen': state.tab = 'you'; render(); break;
    case 'replaycine': state.introSlide = 0; state.tab = 'intro'; render(); break;
    case 'goguide': state.tab = 'guide'; render(); break;
    case 'introdone': markIntroSeen(); state.introSlide = 0; state.tab = 'home'; render(); break;
    case 'navback': navback(); break;
    case 'introback': state.introSlide = Math.max(0, (state.introSlide || 0) - 1); render(); break;
    case 'intronext': state.introSlide = (state.introSlide || 0) + 1; if (state.introSlide >= INTRO_SLIDES.length) { markIntroSeen(); state.introSlide = 0; state.tab = 'home'; } render(); break;
    case 'gojournal': state.tab = 'journal'; render(); break;
    case 'goatlas': state.tab = 'atlas'; render(); break;
    case 'moregrid': openMoreGrid(); break;
    case 'gohome': state.tab = 'home'; render(); break;
    case 'gocoach': state.tab = 'coach'; render(); break;
    case 'godump': state.tab = 'dump'; render(); break;
    case 'bddump': state.bdTriage = null; state.tab = 'dump'; render(); break;
    case 'bdboard': state.tab = 'bdboard'; render(); break;
    case 'bdtriage': (function () {
      var t = document.getElementById('bdt'); var text = t ? t.value : '';
      if (cbtCrisis(text)) { state.tab = 'cbtcrisis'; render(); return; }
      var lines = bdSplit(text);
      if (!lines.length) { toast('Write a few thoughts first'); return; }
      state.bdTriage = { lines: lines, picks: lines.map(function (l) { return bdSuggest(l); }), i: 0 };
      state.tab = 'bdtriage'; render();
    })(); break;
    case 'bdnext': (function () {
      var t = state.bdTriage; if (!t) return;
      var items = bdItems();
      items.unshift({ ts: Date.now(), text: t.lines[t.i], cat: t.picks[t.i], done: false });
      bdSave(items);
      t.i++; if (t.i >= t.lines.length) { state.bdTriage = null; state.tab = 'bdboard'; }
      render();
    })(); break;
    case 'bdskip': (function () {
      var t = state.bdTriage; if (!t) return;
      t.i++; if (t.i >= t.lines.length) { state.bdTriage = null; state.tab = 'bdboard'; }
      render();
    })(); break;
    case 'bdclear': if (confirm('Clear the whole board? This cannot be undone.')) { bdSave([]); state.tab = 'dump'; render(); } break;
    case 'cbtnew': state.cbtDraft = null; state.tab = 'cbtwizard'; render(); break;
    case 'cbtback': cbtCollect(); var dd = cbtDraft(); if (dd.step > 0) { dd.step--; render(); } else { state.tab = 'coach'; render(); } break;
    case 'cbtnext': cbtNext(); break;
    case 'clearjournal': if (confirm('Clear all saved readings? This cannot be undone.')) { state.journal = []; save(K.journal, state.journal); render(); } break;
  }
});


/* CBT wizard interaction */
function cbtCollect() {
  var d = cbtDraft();
  var f = document.getElementById('cbtf');
  if (d.step === 0 && f) d.situation = f.value.trim();
  if (d.step === 2 && f) d.thought = f.value.trim();
  if (d.step === 4) {
    var f2 = document.getElementById('cbtf2');
    if (f) d.evFor = f.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (f2) d.evAgainst = f2.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
  }
  if (d.step === 5 && f) d.balanced = f.value.trim();
}

function cbtNext() {
  cbtCollect();
  var d = cbtDraft();
  if (d.step === 0 && !d.situation) { toast('Write a line about what happened'); return; }
  if (d.step === 2 && !d.thought) { toast('Write the thought first'); return; }
  if ((d.step === 0 && cbtCrisis(d.situation)) || (d.step === 2 && cbtCrisis(d.thought))) {
    state.tab = 'cbtcrisis'; render(); return;
  }
  if (d.step === 5 && !d.balanced) { toast('Try writing a balanced thought \u2014 rough is fine'); return; }
  if (d.step < 6) { d.step++; render(); }
  else { state.cbtLast = cbtFinishRecord(); hapt(20); state.tab = 'cbtresult'; render(); }
}


document.addEventListener('input', function (e) {
  if (e.target.id === 'cbtr' || e.target.id === 'cbtr2') {
    var d = cbtDraft(); var v = +e.target.value;
    var lab = document.getElementById(e.target.id === 'cbtr' ? 'cbtev' : 'cbtev2');
    if (d.step === 1) { d.emoBefore = v; if (lab) lab.textContent = v; }
    else if (d.step === 2) { d.beliefBefore = v; if (lab) lab.textContent = v + '%'; }
    else if (d.step === 6) {
      if (e.target.id === 'cbtr') { d.beliefAfter = v; if (lab) lab.textContent = v + '%'; }
      else { d.emoAfter = v; if (lab) lab.textContent = v; }
    }
  }
});

/* ---------------- DATA PORTABILITY ---------------- */
function exportData() {
  var blob = new Blob([JSON.stringify({ result: state.result, journal: state.journal, settings: state.settings, v: 28 }, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = 'psyche-backup.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  toast('Backup downloaded');
}
function importData() {
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json';
  inp.onchange = function () {
    var f = inp.files[0]; if (!f) return; var rd = new FileReader();
    rd.onload = function () { try {
      var d = JSON.parse(rd.result);
      if (d.result) { state.result = d.result; save(K.result, state.result); }
      if (d.journal) { state.journal = d.journal; save(K.journal, state.journal); }
      if (d.settings) { state.settings = d.settings; save(K.settings, state.settings); applyTheme(); }
      closeSheet(); state.tab = 'you'; render(); toast('Data imported');
    } catch (e) { toast('Could not read that file'); } };
    rd.readAsText(f);
  };
  inp.click();
}
function resetAll() {
  if (!confirm('Erase your result, journal, and settings? This cannot be undone.')) return;
  Store.del(K.result); Store.del(K.journal); Store.del(K.progress); Store.del(K.settings);
  state.result = null; state.journal = []; state.progress = null; state.settings = { dark: false };
  applyTheme(); closeSheet(); state.tab = 'home'; render(); toast('Everything reset');
}

/* ---------------- INIT ---------------- */
/* ============================================================
   Psyche v32 · Engine2 — Advanced Analysis Layer
   ------------------------------------------------------------
   Deterministic deep analysis on top of the PRISM engine:
     · 95% confidence intervals per dimension
     · contradiction detection (pairwise, per facet, with question text)
     · response-quality forensics -> reliability score + flags
     · proximity ranking across all 36 archetypes + blended detection
     · retest drift vs. the previous journal reading
     · AI narrative via the Render analysis service (Groq, cached)

   Loads BEFORE app.js (functions resolve QUESTIONS/DIMS/ARCH at call
   time, after app.js has defined them). Zero dependencies. Same
   answers => same numbers, always. The AI narrates; it never scores.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- small math ---------- */
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s / a.length; }
  function stdev(a) {
    if (a.length < 2) return 0;
    var m = mean(a), s = 0;
    for (var i = 0; i < a.length; i++) s += (a[i] - m) * (a[i] - m);
    return Math.sqrt(s / (a.length - 1));
  }
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
  function esc2(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* Aligned 0-100 score for one answer, honoring question direction d (±1).
     Unanswered (null) counts as neutral 3, same as the base engine. */
  function aligned(v, d) {
    if (v == null) v = 3;
    var x = d === -1 ? 6 - v : v;
    return ((x - 1) / 4) * 100;
  }

  /* ---------- adapter: answers array -> records ---------- */
  function toRecords(answers) {
    var out = [];
    for (var i = 0; i < QUESTIONS.length; i++) {
      var q = QUESTIONS[i], parts = q.f.split('.');
      out.push({
        idx: i, text: q.t, dim: parts[0], facet: q.f, facetKey: parts[1],
        value: answers[i] == null ? null : answers[i], d: q.d
      });
    }
    return out;
  }

  /* ---------- response quality forensics ---------- */
  function quality(records) {
    var raw = records.map(function (r) { return r.value == null ? 3 : r.value; });
    var n = raw.length;
    var unanswered = records.filter(function (r) { return r.value == null; }).length;

    var maxRun = 1, run = 1;
    for (var i = 1; i < n; i++) { run = raw[i] === raw[i - 1] ? run + 1 : 1; if (run > maxRun) maxRun = run; }
    var straight = maxRun / n;
    var extreme = raw.filter(function (v) { return v === 1 || v === 5; }).length / n;
    var mid = raw.filter(function (v) { return v === 3; }).length / n;
    var sd = stdev(raw);

    var reliability = 1.0;
    if (straight > 0.3) reliability -= (straight - 0.3) * 1.5;
    if (extreme > 0.75) reliability -= (extreme - 0.75) * 1.2;
    if (mid > 0.6) reliability -= (mid - 0.6) * 1.0;
    if (sd < 0.5) reliability -= 0.25;
    reliability -= (unanswered / n) * 0.8;
    reliability = clamp(reliability, 0, 1);

    var flags = [];
    if (straight > 0.3) flags.push('Straight-lining');
    if (extreme > 0.75) flags.push('All-or-nothing answering');
    if (mid > 0.6) flags.push('Fence-sitting');
    if (sd < 0.5) flags.push('Very uniform answers');
    if (unanswered / n > 0.1) flags.push('Incomplete');

    return {
      reliability: Math.round(reliability * 100) / 100,
      flags: flags,
      straight: Math.round(straight * 100), extreme: Math.round(extreme * 100),
      mid: Math.round(mid * 100), unanswered: unanswered
    };
  }

  /* ---------- contradictions: the two items of each facet disagree ---------- */
  function contradictions(records) {
    var byFacet = {};
    records.forEach(function (r) { (byFacet[r.facet] = byFacet[r.facet] || []).push(r); });
    var out = [];
    Object.keys(byFacet).forEach(function (f) {
      var items = byFacet[f];
      for (var i = 0; i < items.length; i++) for (var j = i + 1; j < items.length; j++) {
        if (items[i].value == null || items[j].value == null) continue;
        var gap = Math.abs(aligned(items[i].value, items[i].d) - aligned(items[j].value, items[j].d));
        if (gap >= 75) {
          var dim = items[i].dim, fk = items[i].facetKey;
          out.push({
            dim: dim, facetName: DIMS[dim].facets[fk].name, gap: Math.round(gap),
            q1: items[i].text, q2: items[j].text
          });
        }
      }
    });
    out.sort(function (a, b) { return b.gap - a.gap; });
    return out;
  }

  /* ---------- confidence intervals per dimension ---------- */
  function dimStats(records) {
    var byDim = {};
    records.forEach(function (r) { (byDim[r.dim] = byDim[r.dim] || []).push(aligned(r.value, r.d)); });
    var out = {};
    DIM_ORDER.forEach(function (d) {
      var s = byDim[d] || [3], m = mean(s), sd = stdev(s);
      var ci = 1.96 * (sd / Math.sqrt(s.length));
      out[d] = {
        score: Math.round(m), ciLow: Math.round(clamp(m - ci, 0, 100)),
        ciHigh: Math.round(clamp(m + ci, 0, 100)),
        consistency: Math.round(clamp(1 - sd / 50, 0, 1) * 100)
      };
    });
    return out;
  }

  /* ---------- proximity to all 36 archetypes ---------- */
  var _protoCache = null;
  function prototypes() {
    if (_protoCache) return _protoCache;
    var protos = [];
    function base(v) { var o = {}; DIM_ORDER.forEach(function (d) { o[d] = v; }); return o; }
    // 20 lean pairs
    DIM_ORDER.forEach(function (x) {
      DIM_ORDER.forEach(function (y) {
        if (x === y) return;
        var p = base(50); p[x] = 80; p[y] = 70;
        protos.push({ key: x + y, name: ARCH[x][y].name, profile: p });
      });
    });
    // 10 twins
    Object.keys(ARCH.TWIN).forEach(function (k) {
      var p = base(47); p[k[0]] = 76; p[k[1]] = 76;
      protos.push({ key: 'TWIN_' + k, name: ARCH.TWIN[k].name, profile: p });
    });
    // 5 pures
    Object.keys(ARCH.PURE).forEach(function (k) {
      var p = base(50); p[k] = 88;
      protos.push({ key: 'PURE_' + k, name: ARCH.PURE[k].name, profile: p });
    });
    // PRISM
    protos.push({ key: 'PRISM', name: ARCH.PRISM.name, profile: base(62) });
    _protoCache = protos;
    return protos;
  }

  function proximity(dims) {
    var ranked = prototypes().map(function (a) {
      var s = 0;
      DIM_ORDER.forEach(function (d) { var diff = dims[d] - a.profile[d]; s += diff * diff; });
      var dist = Math.sqrt(s / DIM_ORDER.length);
      return { key: a.key, name: a.name, similarity: Math.round(clamp(100 - dist, 0, 100) * 10) / 10 };
    }).sort(function (a, b) { return b.similarity - a.similarity; });
    var margin = ranked.length > 1 ? Math.round((ranked[0].similarity - ranked[1].similarity) * 10) / 10 : 100;
    return { ranked: ranked, top3: ranked.slice(0, 3), margin: margin, blended: margin < 3 };
  }

  /* ---------- retest drift vs previous journal reading ---------- */
  function drift(dims, journal, ts) {
    if (!journal) return null;
    var prev = null;
    for (var i = 0; i < journal.length; i++) {
      if (journal[i].ts !== ts && journal[i].dims) { prev = journal[i]; break; }
    }
    if (!prev) return null;
    var deltas = {}, shifts = [];
    DIM_ORDER.forEach(function (d) {
      var dv = dims[d] - prev.dims[d];
      deltas[d] = dv;
      if (Math.abs(dv) >= 8) shifts.push({ dim: d, delta: dv });
    });
    shifts.sort(function (a, b) { return Math.abs(b.delta) - Math.abs(a.delta); });
    return { prevTs: prev.ts, deltas: deltas, shifts: shifts, stable: shifts.length === 0 };
  }

  /* ---------- main ---------- */
  function analyze(answers) {
    var records = toRecords(answers);
    var q = quality(records);
    var stats = dimStats(records);
    var dims = {}; DIM_ORDER.forEach(function (d) { dims[d] = stats[d].score; });
    return {
      v: 1,
      quality: q,
      stats: stats,
      contradictions: contradictions(records),
      proximity: proximity(dims)
    };
  }

  /* ============ UI: deep analysis section for viewYou ============ */
  function sectionHTML(result, journal) {
    var adv = result.advanced;
    if (!adv) {
      return '<div class="card pa mt18"><div class="eb">Deep analysis</div>' +
        '<p class="sub mt8">This reading predates the advanced engine. Retake the reading to unlock confidence intervals, contradiction detection, and the AI narrative.</p></div>';
    }
    var h = '<div class="mt24"><div class="seclabel">Deep analysis · Engine 2</div>';

    /* AI narrative — filled async by fillNarrative() after render, see app.js */
    h += '<div class="card pa" id="ainarrative"><div class="eb">Your reading, narrated</div>' +
      '<p class="sub mt8" id="ainarrative-body" style="font-size:13px">Writing your narrative…</p></div>';

    /* reliability */
    var rel = Math.round(adv.quality.reliability * 100);
    var relColor = rel >= 75 ? 'var(--M, #059669)' : rel >= 50 ? 'var(--I, #d97706)' : 'var(--S, #e11d48)';
    h += '<div class="card pa"><div class="eb">Reading reliability</div>' +
      '<div class="row mt8" style="align-items:center;gap:10px">' +
      '<div class="minitrack" style="flex:1"><i style="width:' + rel + '%;background:' + relColor + '"></i></div>' +
      '<b class="mono" style="color:' + relColor + '">' + rel + '%</b></div>';
    if (adv.quality.flags.length) {
      h += '<div class="pill-row mt8">' + adv.quality.flags.map(function (f) {
        return '<span class="pill">' + esc2(f) + '</span>';
      }).join('') + '</div>';
    } else {
      h += '<p class="sub mt8" style="font-size:12.5px">Clean response pattern — no quality flags.</p>';
    }
    h += '</div>';

    /* confidence intervals */
    h += '<div class="card pa mt14"><div class="eb">Score confidence (95% CI)</div>' +
      '<p class="sub mt8" style="font-size:12.5px">The band is where your true score most likely sits. Tighter band = more consistent answers.</p>';
    DIM_ORDER.forEach(function (d) {
      var s = adv.stats[d];
      h += '<div class="mt8"><div class="row" style="justify-content:space-between;font-size:12.5px">' +
        '<b style="color:' + DIMS[d].color + '">' + DIMS[d].name + '</b>' +
        '<span class="mono" style="color:var(--mut)">' + s.ciLow + '–' + s.ciHigh + '</span></div>' +
        '<div class="minitrack" style="position:relative">' +
        '<i style="position:absolute;left:' + s.ciLow + '%;width:' + Math.max(2, s.ciHigh - s.ciLow) + '%;background:color-mix(in srgb,' + DIMS[d].color + ' 35%,transparent)"></i>' +
        '<i style="position:absolute;left:' + clamp(s.score - 1, 0, 99) + '%;width:2px;background:' + DIMS[d].color + '"></i>' +
        '</div></div>';
    });
    h += '</div>';

    /* contradictions */
    if (adv.contradictions.length) {
      h += '<div class="card pa mt14"><div class="eb">Inner tensions · ' + adv.contradictions.length + '</div>' +
        '<p class="sub mt8" style="font-size:12.5px">You answered these opposite ways about the same trait — usually the most interesting part of a profile.</p>';
      adv.contradictions.slice(0, 4).forEach(function (c) {
        h += '<div class="mt8" style="border-left:3px solid ' + DIMS[c.dim].color + ';padding-left:10px">' +
          '<b style="font-size:13px;color:' + DIMS[c.dim].color + '">' + esc2(c.facetName) + '</b>' +
          '<p class="sub" style="font-size:12.5px;margin:4px 0 0">“' + esc2(c.q1) + '” <span style="color:var(--faint)">vs</span> “' + esc2(c.q2) + '”</p></div>';
      });
      h += '</div>';
    }

    /* archetype proximity */
    var px = adv.proximity;
    h += '<div class="card pa mt14"><div class="eb">Nearest archetypes' + (px.blended ? ' · blended type' : '') + '</div>';
    px.top3.forEach(function (a, i) {
      h += '<div class="row mt8" style="justify-content:space-between;align-items:center;font-size:13px">' +
        '<span>' + (i + 1) + '. <b>' + esc2(a.name) + '</b></span>' +
        '<span class="mono" style="color:var(--mut)">' + a.similarity + '%</span></div>' +
        '<div class="minitrack"><i style="width:' + a.similarity + '%;background:var(--accent)"></i></div>';
    });
    if (px.blended) h += '<p class="sub mt8" style="font-size:12.5px">Your top two are within ' + px.margin + ' points — you genuinely straddle both.</p>';
    h += '</div>';

    /* drift */
    var dr = drift(result.dims, journal, result.ts);
    if (dr) {
      h += '<div class="card pa mt14"><div class="eb">Since your last reading</div>';
      if (dr.stable) {
        h += '<p class="sub mt8" style="font-size:12.5px">Stable — every dimension moved less than the retest noise threshold (8 pts).</p>';
      } else {
        dr.shifts.forEach(function (s) {
          var up = s.delta > 0;
          h += '<div class="row mt8" style="justify-content:space-between;font-size:13px">' +
            '<b style="color:' + DIMS[s.dim].color + '">' + DIMS[s.dim].name + '</b>' +
            '<span class="mono" style="color:' + (up ? 'var(--M,#059669)' : 'var(--S,#e11d48)') + '">' + (up ? '▲ +' : '▼ ') + s.delta + '</span></div>';
        });
      }
      h += '</div>';
    }

    h += '</div>';
    return h;
  }

  window.Engine2 = {
    analyze: analyze,
    sectionHTML: sectionHTML
  };
})();

function syncVersion() {
  ['spv', 'hdv'].forEach(function (id) {
    var n = document.getElementById(id);
    if (n) n.textContent = APP_VERSION;
  });
}

function init() {
  syncVersion();
  pullPrivateOnAuth();
  if (!introSeen() && !state.result) state.tab = 'intro';
  document.querySelectorAll('.brand .v, .spword .vv').forEach(function (el) { el.textContent = APP_VERSION; });
  applyTheme();
  render();
  if (Store.get(K.seen)) { var sp = $('#splash'); if (sp) sp.remove(); }
  else { Store.set(K.seen, '1'); dismissSplash(); }
  if (window.Cloud) {
    Cloud.init();
    Cloud.onAuth(function (u) {
      if (u) syncFromCloud();
      if ($('.scrim')) { closeSheet(); openSettings(); }
    });
  }
  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('service-worker.js'); } catch (e) {}
  }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

})();
