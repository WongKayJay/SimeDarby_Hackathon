# Session context — EcoTrack (Sime Darby Township)

Last updated: 2026-10-23. Start a new session by asking Claude to read this file.

## What this is

**EcoTrack** is a mobile-first sustainability web app and installable PWA for residents of Sime Darby Township. It's sleek, easy to use and works on a laptop too. Copy is in English by default, with switching to Bahasa Melayu and 中文.

## Status

- All requested features are built, and `npm run build` passes.
- Impeccable's detector (`impeccable.cmd detect --json src`) returns `[]`.
- Checked at 320, 375, 414, 768 and 1440px, in light and dark mode, and in en, ms and zh: no horizontal overflow and no console errors.
- **Nothing is committed.** The folder isn't a git repo yet; the intended remote is `WongKayJay/SimeDarby_Hackathon`. Only commit or push when asked.
- The last finished step was the **"Soft heritage"** palette, which the user picked after finding the earlier red palette straining. There are no pending tasks.

## Feature checklist (all done)

- **Recycling tracker:** scan a bin, deposit history, material type and verified weight, points wallet, rewards catalogue.
- **Electricity tracker:** monthly kWh, 12-month trend, personalised target (−5/−10/−15% vs the 3-month average), estimated bill and savings, points for verified months.
- **Water tracker:** monthly m³, trend and target, unusual-usage alerts with one-tap leak reporting, saving tips, points.
- **Home dashboard:** points card, coach tip, "This month" targets, challenges.
- **Rewards marketplace:** food, shop, community and other rewards; voucher codes; points history.
- **Community challenges:** between real Sime Darby Property developments, landed and high-rise (City of Elmina neighbourhoods, plus a league across townships). Each area shows a landed or high-rise icon. Only area totals are shown, never individual bills. Residents can create challenges.
- **Township services:** maintenance requests (leaks, bins and so on), photo upload, a four-step status tracker, announcements.
- **AI coach:** offline in three languages. It searches a library of 14 saving guides (`src/data/articles.ts`), quotes the best match with a source link, ties it to the household's numbers, offers follow-up questions, and continues on "tell me more". Replies type out like a streaming model. A Guides tab lists the library. It can call an LLM if `VITE_COACH_ENDPOINT` is set (the retrieved guides are sent as `knowledge`); the key stays on a server.
- **Interest groups:** join or leave.
- **Interactive dashboards (2026-10-23):** Home greets the resident with their development ("Welcome back to Elmina Green Seven · City of Elmina") and opens with the Month strip (`src/components/MonthStrip.tsx`: drag or arrow-key scrub through daily kWh, litres and deposits). Shared patterns: pace markers on progress bars, selectable bar charts, a daily chart, what-if sliders (Electricity, Water), material filters (Recycling), reward and history filters plus copy-code (Rewards), expandable challenge rows (Community), and count-up numbers. Rules live in `DESIGN.md`.
- **Settings:** language, theme (light, dark or system), targets, and reset demo data.

## Decisions the user made

1. **Stack:** React with Node installed (recommended option).
2. **Coach:** rule-based now and LLM-ready (recommended option).
3. **Brief:** residents are the audience; use is sustainability; it must be easy to use, in Sime Darby brand colours, and gentle on the eyes.
4. **Copy and spacing:** less wordy and more spacing. Impeccable distill and layout passes are done.
5. **Palette:** use more of the Sime Darby palette, then soften it. The user chose **Soft heritage**.

## Stack

Vite 8, React 19, TypeScript, Tailwind v4 (`@tailwindcss/vite`), vite-plugin-pwa, react-router-dom 7 (`createHashRouter`), lucide-react, Bricolage Grotesque (display) and Geist (body) via @fontsource. Config uses `base: './'`, so the build runs on any static host.

```bash
npm install
npm run dev       # http://localhost:5173 (--host, so phones on the same Wi-Fi can open it)
npm run build     # tsc --noEmit && vite build -> dist/
npm run preview   # serve the build (used port 4173 in this session)
```

On this Windows machine, run this first in PowerShell so node and npm are on PATH:
`$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')`

## Design: Soft heritage

All values live in `src/styles/tokens.css` as OKLCH tokens in Tailwind `@theme`. Dark mode is defined under `prefers-color-scheme` and under `[data-theme=dark]`.

| Role | Token | Light value |
|---|---|---|
| Background | `paper` | cream #FAF6F2 |
| Card | `paper-2` | ivory |
| Points card | `hero` | sand #F4E7DD |
| Brand accent | `brand` | heritage red #AE2D2F |
| Logo layers | `gold`, `sun`, `ember` | muted yellow, orange, red |
| Electricity | `power` | — |
| Water | `water` | blue |
| Recycling / good | `leaf` | green |
| Warnings | `alert` | amber, so red stays the brand colour |

Rules to keep:
- Red is for accents only: the main button, the active tab, links, the points number, and your own area in challenges.
- `BrandLayers` (in `src/components/ui.tsx`) draws three thin 7px arcs in the corner of the points cards.
- Contrast: red on cream 6.07:1, red on sand 5.39:1, cream on red 6.28:1, amber on cream 4.87:1, dark-mode brand on paper 6.56:1.
- Hallmark rules apply: no italic headings, every colour comes from a token, `overflow-x: clip` on html and body, and layouts are checked at 320, 375, 414 and 768px.
- `.hallmark/log.json` holds the custom-theme entry.
- PWA `theme_color` is `#faf6f2`, set in both `vite.config.ts` and `index.html`.
- `public/icon.svg` is a red square with thin arcs and a cream leaf.

Alternatives offered but not chosen: drop the arcs entirely, or a "Terracotta & sand" palette.

## Where things live

| Path | What |
|---|---|
| `src/config.ts` | Points per kg, TNB rate (RM0.4443/kWh, +RM10 above 600 kWh), target options, water-alert thresholds, coach endpoint |
| `src/styles/tokens.css`, `index.css` | Tokens and base and utility styles (`.num`, `.reveal`, `dialog.sheet`) |
| `src/i18n/en.ts`, `ms.ts`, `zh.ts` | Copy. `en.ts` is the source of keys; the other two must match |
| `src/lib/calc.ts` | Targets, projections, bill, water alerts, points, `selectSummaries` |
| `src/lib/coach.ts` | Intents, guide retrieval, local replies with sources and follow-ups, `homeInsight`, `askCoach` |
| `src/data/articles.ts` | The coach's guide library (electricity, water, waste) in en/ms/zh, with keywords and `searchArticles` |
| `src/data/seed.ts`, `tips.ts` | Demo data relative to today (deterministic PRNG); the resident is Farhan at No. 18, Elmina Green Seven, City of Elmina (landed, household of 4). `AREAS` lists the Sime Darby developments used in challenges. `STATE_VERSION` is 2 |
| `src/store.tsx` | Context and reducer, persisted to localStorage `ecotrack-state` (v1) |
| `src/components/` | `ui.tsx` (Button, Card, Sheet, Segmented, Progress, BrandLayers…), `AppShell`, `BarChart`, `Utility`, `ScanSheet`, `TipList`, `MaterialIcon` |
| `src/pages/` | Home, Track (+ `track/Recycling`, `track/Electricity`, `track/Water`), Rewards, Community, Services, NewRequest, Coach, Settings |

**Layout:** on desktop, a 16rem side rail with seven nav items. On mobile, a top bar plus five bottom tabs (Home, Track, Rewards, Community, Services).

## Demo behaviour

- Deposits verify about 4 s after you confirm them.
- New service requests move to "Assigned" after about 8 s.
- A water spike seeded 3 days ago triggers the leak alert.
- Partners are placeholders.
- **Settings → Reset demo data** restores the seed state.

## Design skills installed (global, `C:\Users\there\.claude\skills\`)

- **impeccable** (pbakaus/impeccable). On Windows, use `scripts\impeccable.cmd context` and `detect --json src`.
- **awesome-design-md** (voltagent/awesome-design-md, full collection).
- **hallmark** (nutlope/hallmark).

## Screenshot tooling (temporary)

The checks used `shoot.mjs` (puppeteer-core with the installed Chrome) and `oklch.mjs` (contrast checks), saved in the session scratchpad: `C:\Users\there\AppData\Local\Temp\claude\C--Users-there\4805d4f8-c10c-41db-a30e-6c1751ff46cb\scratchpad\tools\`. That folder may be deleted, so recreate the scripts if needed.

## Possible next steps (none requested yet)

- `git init`, commit, and push to `WongKayJay/SimeDarby_Hackathon`.
- Deploy `dist/` to Vercel, Netlify or GitHub Pages.
- Wire a real LLM backend for the coach.
- Swap in official Sime Darby hex values if the brand team provides them.
