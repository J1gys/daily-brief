# Deploying Daily Brief

Daily Brief is a standard Next.js 16 app with no database, no environment variables, and no paid APIs. You can deploy it to either **Vercel** or **Render** from the same Git repository.

**At a glance**

| | Vercel | Render |
| --- | --- | --- |
| Service type | Project (serverless) | Web Service (long-running Node server) |
| Build command | `next build` (default) | `npm ci && npm run build` |
| Start command | managed by Vercel | `npm run start` |
| Node version | 22.x default (requires ≥ 20.9) | set `NODE_VERSION=22` |
| Env vars / secrets | none | none |
| Free tier | Hobby (personal, non-commercial) | Free instance sleeps after ~15 min idle |
| Suggested region | Singapore (`sin1`), optional | Singapore |

---

## Before you deploy (both platforms)

### 1. Pin Node 22 (recommended)

Next.js 16.5.3 requires **Node.js ≥ 20.9.0**. Vercel's default is already 22.x; Render can pick an older version unless told otherwise. The simplest fix is to add `"engines"` to `package.json`:

```json
"engines": {
  "node": ">=20.9.0"
}
```

Or add a `.node-version` file at the repo root containing:

```
22
```

The Render instructions below also set `NODE_VERSION=22` directly, which is enough on its own.

### 2. Commit and push the code

Both platforms deploy from Git. The local repo currently has only the Create Next App commit, with the app changes uncommitted and no remote. Create an empty repo on GitHub (or GitLab / Bitbucket) — without a README or .gitignore — then:

```bash
git add -A
git commit -m "Build Daily Brief"
git branch -M main
git remote add origin https://github.com/<you>/daily-brief.git
git push -u origin main
```

`.gitignore` already excludes `node_modules`, `.next`, `.env*`, and build output.

### 3. Sanity-check the production build locally (optional but useful)

Stop the dev server first so it doesn't fight over `.next`:

```bash
npm ci
npm run lint
npm run build
npm run start     # serves the production build on http://localhost:3000
```

### Things that behave differently in the cloud

- **Build fetches live data.** `/` is prerendered at build time, which pulls all 9 RSS feeds and GetDayTrends from the build machine. Every fetch catches errors and has an 8s timeout, so a dead source will not fail the build — the affected section just shows its fallback ("unavailable" note, or curated X trends) until the next revalidation.
- **Cloud IPs may be blocked.** Some publisher feeds and GetDayTrends occasionally block or throttle datacenter IPs. If that happens, X falls back to the curated list and the badge labels it `Curated`; it is not a deployment failure.
- **Everything is cached in-process or in the platform cache.** Headlines refresh every 15 minutes, trending tabs and example searches hourly, and each `/topic?q=…` result for 30 minutes. There is no cron job or external cache to configure.
- **No secrets.** Do not add any `TIKTOK_CC_COOKIE` or `YOUTUBE_API_KEY` variables; those code paths were removed.
- **Timezone is fixed.** Date and time display uses `Asia/Manila`, so the server's timezone does not matter.

---

## Option A — Deploy to Vercel

Vercel is the zero-config option: it detects Next.js, supports Cache Components (`use cache`) and partial prefetching out of the box, and handles the incremental cache for you.

### Dashboard (recommended)

1. Push the repo to GitHub/GitLab/Bitbucket (see above).
2. Open [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep the defaults:
   - **Framework Preset:** Next.js
   - **Root Directory:** `./`
   - **Build Command:** leave empty / default (`next build`)
   - **Install Command:** leave default, or set `npm ci` for deterministic installs
   - **Output Directory:** default (`.next`)
4. **Environment Variables:** none. Skip this step.
5. (Optional) Under **Project Settings → General → Node.js Version**, confirm **22.x**.
6. (Optional) Under **Project Settings → Functions → Function Region**, choose **Singapore (`sin1`)** if available on your plan — lower latency from Manila and likely friendlier access to Philippine news sites.
7. Click **Deploy**. The first build takes roughly a minute, including feed fetches.

After that, every push to `main` triggers a production deployment, and pull requests get preview URLs.

### Vercel CLI (alternative)

Useful if you want to deploy the local folder without a Git remote:

```bash
npx vercel          # preview deployment
npx vercel --prod   # production deployment
```

The CLI asks a few project questions the first time (link to a project, root directory `.`, keep detected Next.js settings, no env vars).

### Notes

- **Hobby plan is non-commercial.** Vercel's Hobby tier is for personal, non-commercial projects. If this is used for work, use Pro.
- **`/topic?q=…` is a public endpoint.** Every unique query is cached for 30 minutes and triggers two Google News fetches on a miss. Fine for personal use; if the URL is shared broadly, consider auth or rate limiting.
- **No cron or database setup is needed.**

---

## Option B — Deploy to Render

Render runs the Next.js server as a long-running Node process (`next start`), so create a **Web Service** — not a Static Site (a Static Site cannot run `/topic`'s server-rendered search or the `"use cache"` handlers).

### Dashboard (recommended)

1. Push the repo to GitHub/GitLab/Bitbucket.
2. In the Render Dashboard, choose **New → Web Service** and connect the repository.
3. Configure the service:

   | Setting | Value |
   | --- | --- |
   | Name | `daily-brief` (or anything you like) |
   | Runtime / Language | Node |
   | Region | Singapore (closest to Manila) |
   | Branch | `main` |
   | Root Directory | leave blank |
   | Build Command | `npm ci && npm run build` |
   | Start Command | `npm run start` |
   | Health Check Path | `/` (optional) |
   | Instance Type | Free (sleeps when idle) or Starter+ (always on) |

4. Under **Environment Variables**, add:

   | Key | Value |
   | --- | --- |
   | `NODE_VERSION` | `22` |

   Do **not** set `PORT` yourself — Render injects it, and `next start` reads it automatically and binds publicly. There are no other variables to add.
5. Click **Create Web Service**. Render installs dependencies, builds, and starts the server. Watch the Logs tab until it reports a live deploy.

Future pushes to `main` auto-deploy by default. You can also trigger **Manual Deploy → Deploy latest commit** or roll back from the dashboard.

### Blueprint (`render.yaml`, optional)

You can commit this file at the repo root and use **New → Blueprint** to create the service from code instead of clicking through the settings:

```yaml
services:
  - type: web
    name: daily-brief
    runtime: node
    region: singapore
    plan: free
    buildCommand: npm ci && npm run build
    startCommand: npm run start
    healthCheckPath: /
    envVars:
      - key: NODE_VERSION
        value: 22
```

Change `plan` to `starter` (or higher) if you want an always-on instance. The free plan is fine for a personal tool but sleeps after ~15 minutes of inactivity.

### Notes

- **Free tier cold starts.** After ~15 minutes idle, Render spins the instance down; the next request waits for the server to boot and fetch feeds (a few seconds). A paid instance stays warm.
- **Cache is per-instance and ephemeral.** Self-hosted ISR / `"use cache"` data lives in `.next/cache` on the instance's filesystem. It resets on every deploy or restart, and multiple instances do not share it. That is harmless here — data is simply re-fetched; no persistent disk is needed.
- **Custom domain (optional).** Render gives you a `https://<name>.onrender.com` URL immediately; add your own under **Settings → Custom Domains**.
- **Hobby-scale traffic.** One small instance is plenty for a personal front page; there is no database or background worker.

---

## Verify the deployment (either platform)

Replace `<url>` with your Vercel or Render URL.

1. **Front page** — open `/`:
   - Global: 5 headlines; Philippines: 5 headlines; Trending PH: 5 items.
   - Masthead badge shows `Live news · X live` when GetDayTrends responded, or `Live news · X curated` if it fell back.
   - Trending tabs switch instantly across TikTok, YouTube, IG Reels, X, Facebook. X should read `Top 5 · Live` (or `Top 5 · Curated` if GetDayTrends was unreachable from the cloud region).
2. **Topic Brief** — open `/topic?q=pasko`:
   - Global/Philippines results appear, Trending PH shows matching counts per tab, and the search form at the top works.
   - `/topic` with no query shows clickable example chips (these are generated dynamically, so the exact topics differ from local).
3. **Dark mode** — toggle to dark, reload: the choice persists. Check `/topic` too. The theme is stored per browser origin, so a Vercel preview URL and production URL keep separate choices.
4. **Fresh query** — open `/topic?q=<some-unique-term>` and confirm it returns quickly and cleanly; a repeat load should be near-instant from cache.
5. **Logs** — check the Vercel deployment's **Logs** / Render's **Logs** tab for unhandled errors. A skipped feed is silent by design; if a whole column is empty on the deployed site but populated locally, suspect the region's IP being blocked and try changing the region.

Quick command-line check (any shell with `curl`):

```bash
curl -I https://<url>          # expect HTTP/2 200
curl -s https://<url>/ | findstr "DAILY BRIEF"   # Windows; use grep on macOS/Linux
```

---

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Render build fails with an engine/unsupported Node error | Node older than 20.9 | Set `NODE_VERSION=22` (or add `engines` / `.node-version`) and redeploy |
| Render deploy succeeds but port scan times out | Wrong start command, or `PORT` overridden | Start command must be `npm run start`; remove any `PORT` env var |
| A column is empty or X says `Curated` on the deployed site only | Feeds or GetDayTrends blocked/throttled the cloud IP, or were down during build | Check logs; wait for the 15-minute revalidation (or trigger a redeploy); move the region to Singapore |
| Render first visit is slow after a quiet period | Free instance spun down | Expected; upgrade to an always-on plan if it matters |
| Vercel shows old headlines right after deploy | Page was prerendered at build time | Wait up to 15 minutes for revalidation, or redeploy |
| Vercel warns about commercial use on Hobby | Hobby is personal-only | Upgrade to Pro or deploy on Render |
| Dark mode choice missing after switching domains | `localStorage` is per origin | Expected; toggle again on the new domain |
| Search feels slow for a brand-new topic | Each uncached `/topic?q=…` calls Google News twice | Expected; repeat searches for the same topic hit the 30-minute cache |

---

## Cost summary

- **Vercel:** Hobby is free for personal projects; Pro is paid for commercial use.
- **Render:** Free instance is $0 but sleeps on idle; paid instance is always-on.
- **External data:** all sources are free and unauthenticated (RSS feeds, Google News RSS, Google Trends RSS, GetDayTrends). No API keys, cookies, or usage-based bills.
