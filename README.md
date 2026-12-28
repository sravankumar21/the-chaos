# THE CHAOS — Personal Intelligence & Knowledge Dashboard

A free, private, daily dashboard for AI news, software engineering, technology talks, and real-life perspective. Built as a static React app, hosted on GitHub Pages, and refreshed by GitHub Actions. No paid services, no databases, no mandatory API keys.

**Live app:** `https://<your-username>.github.io/the-chaos/`

---

## What you get

- **The Chaos** — daily digest split into **AI News** and **Software & Dev**, with fresh highlights, plain-English explainers (what happened, in simple words, simple example, why it matters), and direct source links for deeper reading only.
- **Podcasts & Launches** — curated model launches, keynotes, interviews, and podcast episodes from public feeds.
- **Life & Case Studies** — short, balanced stories about relationships, boundaries, decisions, communication, and emotional maturity.
- **My Knowledge Vault** — bookmarks from every tab, stored only as small metadata in your browser.
- **Offline access** — a service worker caches the app shell and the most recently fetched JSON.

Everything personal (read state, bookmarks, activity) stays in your browser's `localStorage`. Nothing is sent anywhere.

---

## Prerequisites (mandatory)

1. A GitHub account.
2. Node.js 20+ and npm (for local development).
3. Python 3.10+ (only needed to run the digest fetcher locally).
4. A browser with `localStorage` and service worker support (Chrome, Edge, Firefox, Safari).

No API key, credit card, server, database, or paid subscription is required.

---

## 1. Create the repository

1. Create a new public repository on GitHub named **`the-chaos`**.
2. Clone it locally:

   ```sh
   git clone https://github.com/<your-username>/the-chaos.git
   cd the-chaos
   ```

3. Copy all project files into it (or initialize this folder as the repository).

The `vite.config.js` uses `base: '/the-chaos/'`, so the repository name should remain `the-chaos`. If you rename the repository, update `base`, `manifest.json`, `sw.js`, and the notification URL accordingly.

---

## 2. Local development

```sh
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173/the-chaos/`).

Useful checks:

```sh
npm run lint       # static checks
npm run build      # production build into dist/
npm run preview    # preview the production build
```

---

## 3. Project structure

```
public/
  data/
    digest.json            live digest (generated)
    podcasts.json          live recommendations (generated)
    life-cases.json        curated case studies
    metadata.json          sync status (generated)
  icons/                   PWA icons
  manifest.json
  sw.js                    service worker
scripts/
  fetch_digest.py          standard-library RSS/Atom fetcher
  feeds_registry.py        configurable feed list
src/
  components/              reusable UI
  features/                digest, podcasts, life, bookmarks
  hooks/                   local state, content loading
  services/                JSON loading
  utils/                   formatting, filtering, storage
  data/                    bundled starter/fallback JSON
.github/workflows/
  daily_digest.yml         scheduled 7 PM IST update
  deploy_pages.yml         GitHub Pages deployment
```

---

## 4. Configuring feeds (optional customization)

Edit `scripts/feeds_registry.py`. Each feed has:

```python
{
  "id": "openai-news",                  # stable unique id
  "source": "OpenAI",                   # publisher shown in UI
  "url": "https://openai.com/news/rss.xml",
  "category": "AI News",                # AI News, Software & Dev, Podcasts, or Tech Talks
  "tags": ["OpenAI", "AI"],
  "kind": "ai",                         # ai | dev | youtube | podcast
}
```

The fetcher detects RSS and Atom automatically. Individual feed failures are isolated: one broken feed never stops the digest. Feeds that were checked and known to work are listed in the registry.

Run locally to test:

```sh
python3 scripts/fetch_digest.py --max-per-feed 10
```

The script writes `public/data/digest.json`, `public/data/podcasts.json`, and `public/data/metadata.json`.

**Relevance scoring** uses title/description keywords, topic tags, and recency. Older low-signal entries are skipped; important recent items are kept. Deduplication uses canonical URLs and stable IDs.

---

## 5. Optional: Gemini summaries

The app works fully without Gemini. If a `GEMINI_API_KEY` secret exists, the fetcher asks Gemini to produce a short four-part explainer (what happened, in simple words, simple example, why it matters) using only the supplied feed item text. If the key is missing, invalid, rate-limited, or returns bad output, the fetcher silently uses a deterministic fallback summary built from the feed description. The frontend never sees or stores the key.

To enable it:

1. Get a Gemini API key from Google AI Studio.
2. In your GitHub repo: **Settings → Secrets and variables → Actions → New repository secret**.
3. Add secret name `GEMINI_API_KEY`.

Do **not** put the key in source code, `.env`, frontend files, or committed JSON.

---

## 6. Optional: Telegram notification

Telegram is a convenience, not a dependency. If both secrets are set, the daily workflow sends a short Markdown message with highlights, article count, feed health, and the app URL. If either secret is missing, the notification step silently skips.

1. Create a Telegram bot with [@BotFather](https://t.me/BotFather) and copy the token.
2. Get your chat ID (for example, by messaging your bot and checking `https://api.telegram.org/bot<TOKEN>/getUpdates`).
3. Add repository secrets:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`

If a notification fails, the digest still succeeds.

---

## 7. GitHub Secrets configuration

Go to **Settings → Secrets and variables → Actions → New repository secret**.

| Secret | Required? | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Optional | Better summaries; fallback exists |
| `TELEGRAM_BOT_TOKEN` | Optional | Bot token for notification |
| `TELEGRAM_CHAT_ID` | Optional | Destination chat |

Never add secrets to frontend files. Every secret is read only inside GitHub Actions or the Python fetcher running in Actions.

---

## 8. GitHub Actions permissions

### Daily digest workflow

`daily_digest.yml` needs permission to commit updated JSON back to `main`:

- **Settings → Actions → General → Workflow permissions**
- Select **Read and write permissions**
- Optionally enable **Allow GitHub Actions to create and approve pull requests**

The workflow itself declares:

```yaml
permissions:
  contents: write
```

It also uses a concurrency group named `daily-digest` so overlapping runs cannot corrupt data.

### Pages deployment workflow

`deploy_pages.yml` uses the official GitHub Actions Pages deployment and declares:

```yaml
permissions:
  contents: read
  pages: write
  id-token: write
```

---

## 9. Enable GitHub Pages

1. Go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main`. The `Deploy to GitHub Pages` workflow builds and deploys automatically.
4. You can also run it manually with **Actions → Deploy to GitHub Pages → Run workflow**.

Because GitHub Actions bot commits do not trigger other workflows on `push`, the Pages workflow also runs on a schedule at **13:50 UTC (7:20 PM IST)**, 20 minutes after the daily digest. This keeps the website in sync with the latest JSON without needing a personal access token.

---

## 10. Manually test the digest workflow

1. Go to **Actions → Daily Digest → Run workflow**.
2. Wait for the run to finish.
3. Open the workflow logs to see feed successes/failures.
4. Check `public/data/metadata.json` for `last_successful_update`, `last_attempted_update`, and feed counts.
5. Check the deployed app after the Pages workflow completes.

The scheduled run is `cron: '30 13 * * *'` — 13:30 UTC = **7:00 PM IST**. The Pages deployment follows at 13:50 UTC = 7:20 PM IST.

---

## 11. Offline testing

1. Open the deployed app once while online and wait for it to load fully.
2. For Chrome: **DevTools → Application → Service Workers** and confirm `sw.js` is activated.
3. Toggle **Offline** in DevTools (or use your browser's offline mode).
4. Reload. The app shell and last cached JSON should still load.
5. Reconnect; the next load refreshes the cache.

Only public app data is cached. No bookmarks, read state, secrets, or personal data are cached by the service worker.

---

## 12. Fallback behaviour

- If `digest.json`, `podcasts.json`, `life-cases.json`, or `metadata.json` is missing/malformed, bundled starter content is shown and the header says **Starter data (not yet synced)**.
- Starter data is never presented as freshly fetched information.
- If `localStorage` is unavailable or full, state falls back to in-memory storage for the session and the app keeps working.
- If a feed fails, it is recorded in metadata and the rest of the feeds continue.
- If Gemini is unavailable, summaries are generated deterministically from feed text.
- If Telegram is unconfigured or unreachable, the digest still completes.

---

## 13. Troubleshooting

| Problem | Fix |
| --- | --- |
| Blank/deployed 404 | Confirm repo name is `the-chaos` and Pages source is **GitHub Actions** |
| Assets missing under subdirectory | Keep `base: '/the-chaos/'` in `vite.config.js` |
| Digest workflow cannot push | Enable **Read and write permissions** in Actions settings |
| Feed shows `FAILED` | The URL may have changed; update `feeds_registry.py` or remove it |
| No data changes committed | Workflow only commits when JSON actually changes |
| Gemini not improving summaries | Check secret spelling; inspect workflow logs for fallback reason |
| Telegram not sending | Both secrets must be set; check bot token/chat ID |
| Offline not working | Service workers require HTTPS (GitHub Pages provides it) and a first online load |
| Read/bookmark state resets | Browser storage was cleared or privacy mode blocks `localStorage`; in-memory fallback applies |

---

## Cost

- GitHub Pages: free for public repositories.
- GitHub Actions: free minutes for public repositories.
- RSS/Atom, YouTube, and podcast feeds: public and free.
- Gemini/Telegram: optional; app and digest work without them.

Target running cost: **₹0**.
