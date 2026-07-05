# Turning on the cloud (Supabase) — 5 minutes

Psyche runs 100% offline by default. Follow these steps only when you want **accounts, cross-device sync, public share links, and rarity stats.** Nothing here changes the offline experience — the cloud is purely additive.

## 1. Create the project
1. Go to **supabase.com** → New project. Pick a name and a strong database password. Wait ~2 min for it to provision.

## 2. Create the tables + functions
1. In the project, open **SQL Editor → New query**.
2. Paste the entire contents of **`supabase/schema.sql`** and click **Run**. This creates:
   - `readings` — the anonymous stats population + the backing for share links
   - `user_readings` — your private, per-user synced readings
   - `get_stats()` — the percentile / rarity function
   - Row-level security policies that keep each user's synced data private
3. *(Optional but recommended)* New query → paste **`supabase/seed.sql`** → Run. This loads 520 synthetic readings so rarity stats ("only 6% are The Architect") are meaningful from the very first real user.

## 3. Wire up the app
1. In Supabase, go to **Project Settings → API**. Copy the **Project URL** and the **anon public** key.
2. Open **`config.js`** and paste them in:
   ```js
   window.PSYCHE_CONFIG = {
     SUPABASE_URL: "https://YOUR-REF.supabase.co",
     SUPABASE_ANON_KEY: "eyJhbGci..."
   };
   ```
   The anon key is **safe to ship in the browser** — row-level security is what protects your data, not key secrecy.

## 4. (Optional) Allow your domain
- Auth → URL Configuration: add your deployed site URL (e.g. `https://psyche.netlify.app`) to the redirect allow-list so email/password sign-in works smoothly.
- For dev, email confirmations can be toggled in **Auth → Providers → Email** (turn off "Confirm email" if you want instant sign-in while testing).

## 5. Deploy
Deploy the whole folder (Netlify / Vercel / Pages). That's it.

---

## What each feature does once on

- **Accounts + sync** — Settings → Account. Sign in with email + password; your readings back up to `user_readings` and pull onto any device you sign in on.
- **Rarity stats** — the "Where you stand" card on the **You** tab: your percentile on each dimension and how rare your archetype is, computed live by `get_stats()` over the whole population.
- **Share links** — **You → Copy link** mints a public URL like `…/r.html?id=ab12cd34`. Anyone who opens it sees your archetype card (rendered by `r.html`) with a "Map yourself on PRISM" CTA and your "Built by Aryan S" credit. Perfect for reels/stories.

## Privacy notes
- The anonymous `readings` rows store only the five dimension scores + archetype name (+ an optional display name you set when sharing). No email, no answers.
- Synced `user_readings` are locked to each user by row-level security — no one can read another user's data with the anon key.
