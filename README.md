# EcoTrack — Sime Darby Township

A mobile-first sustainability app for township residents. It runs in any browser, adapts to laptop screens, and can be installed to a phone's home screen as a PWA.

## Features

**Trackers**
- **Recycling:** deposit history, material type with verified weight, points per deposit, and a monthly goal. "Scan a bin" walks through a smart-bin deposit.
- **Electricity:** monthly kWh, a 12-month trend, a personalised target (5/10/15% below your 3-month average), an estimated bill with savings, and points for verified months.
- **Water:** monthly m³, trend and target, alerts for unusual days (with one-tap leak reporting), saving tips, and points for verified months.

**Everything else**
- **Dashboard:** points balance, progress towards this month's targets, a coach insight, challenges and announcements in one place.
- **Rewards:** points wallet, a catalogue (food, shop discounts, community activities, other benefits), redeemed vouchers with codes, and a points history.
- **Community challenges:** monthly goals between Sime Darby Property neighbourhoods, both landed (e.g. Elmina Green Seven, Serenia Anira) and high-rise (e.g. Kanopi Residences, Triara Residences). Only area totals are shown; no household's usage or bill is ever visible. Residents can create their own.
- **Township services:** maintenance requests, leaking taps or overflowing bins with an optional photo, status tracking, and announcements.
- **AI sustainability coach:** chat that answers from the resident's own data and a library of 14 saving guides on electricity, water and waste. Each answer cites its guide, suggests follow-up questions, and can go deeper with "tell me more". A Guides tab lets residents read the library directly.
- **Interest groups:** join or leave groups and see the next meet-up.
- **Languages:** English, Bahasa Melayu and 中文 (Settings). Light, dark or match-device appearance.

## Run it

Requires Node.js 20 or later.

```bash
npm install
npm run dev       # http://localhost:5173, also reachable from a phone on the same Wi-Fi
npm run build     # production build in dist/
npm run preview   # serve the production build
```

To try it on a phone, run `npm run dev`, then open the "Network" URL it prints on a phone connected to the same Wi-Fi.

## Demo data

All numbers are sample data, generated relative to today so the app always looks current (`src/data/seed.ts`). State is saved in the browser; **Settings → Reset demo data** restores it. In this prototype:

- the bin scan and scale weight are simulated, and a deposit verifies about 4 seconds after confirming
- new service requests move to "Assigned" after about 8 seconds
- partners and places are placeholders, not real businesses

## Where things live

| Path | What it is |
| --- | --- |
| `src/config.ts` | Points rules, tariff rate, target options, water-alert thresholds |
| `src/styles/tokens.css` | Every colour, font, radius and motion value (light and dark) |
| `src/i18n/` | Translations: `en.ts` is the source of keys; `ms.ts` and `zh.ts` must match |
| `src/lib/calc.ts` | Targets, projections, bill estimate, alerts, points |
| `src/lib/coach.ts` | The coach: on-device answers plus the optional LLM hook |
| `src/data/articles.ts` | The coach's saving guides (sources: TNB, SPAN/Air Selangor, Suruhanjaya Tenaga, SWCorp) |
| `src/data/` | Demo data and saving tips |
| `src/pages/` | One file per screen |

**Brand colours.** "Soft heritage": Sime Darby Property's heritage red (`--color-brand`) is used only as an accent (buttons, active states, key numbers) on warm cream and sand surfaces (`--color-paper`, `--color-hero`), with the logo's orange and yellow layers as muted accents (`--color-sun`, `--color-gold`, `--color-ember`). The values are matched by eye to the published logo; swap in official hex values in `src/styles/tokens.css` if the brand team provides them. Warnings use amber so red stays the brand colour; water stays blue and recycling green so they read at a glance.

**Electricity estimate.** Uses TNB's domestic rate from July 2025 (energy + capacity + network = 44.43 sen/kWh, plus a RM10 retail charge above 600 kWh). AFA, the EEI rebate, KWTBB and SST are excluded, and the app labels the figure as an estimate.

## Connecting a real AI model

The coach works offline with no API key. To use an LLM, deploy a small backend route that accepts `POST { message, history, lang, context, knowledge }` and returns `{ reply }`. `knowledge` holds the guides retrieved for the question, so the model can ground its answer in them, then set:

```bash
VITE_COACH_ENDPOINT=https://your-backend.example.com/api/coach
```

Keep the model API key on that server. If the endpoint fails, the app falls back to the on-device coach.

## Deploying

`npm run build` produces a static site in `dist/`. It uses hash routing and relative paths, so it works on Vercel, Netlify, GitHub Pages or any static host without extra configuration.
