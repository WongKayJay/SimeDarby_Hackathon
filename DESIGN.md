# Design — EcoTrack (Sime Darby Township)

The locked design system for every EcoTrack screen. Read this before changing any page; extend it
here when the system needs to grow, rather than restyling one page on its own.

Tokens live in `src/styles/tokens.css` (Tailwind v4 `@theme`, OKLCH, light + dark). This file
explains how to use them.

## Product and mode

- **Who:** residents of Sime Darby Property townships (first resident: Farhan, Elmina Green Seven,
  City of Elmina). Phone first, often outdoors or at home in the evening; laptop second.
- **Mode:** Operate. Residents check a number, act on it, and leave. Familiar patterns win;
  character lives in a few precise details, not decoration.
- **Tone:** soft-utilitarian. Calm, warm, plain-spoken. No jokes about money, leaks or privacy.

## Theme: Soft heritage

- Surfaces are warm cream (`paper`), ivory (`paper-2`) and sand (`hero`). Never pure white or black.
- Sime Darby heritage red (`brand`) is an **accent only**: the primary button, the active tab, links,
  the points number, and "your area" in challenges. Keep it under ~5% of any viewport.
- Data hues are fixed by meaning: `leaf` = recycling and "good", `power` = electricity,
  `water` = water, `alert` (amber) = warnings. Red is never the problem colour.
- The logo's layers (`gold`, `sun`, `ember`) appear only in `BrandLayers` arcs and rewards tones.
- Earth tones carry data, not buttons (borrowed from the Oura reference: colour for scores and
  charts, one decisive accent for action).

## Typography

- Display: Bricolage Grotesque (roman only, never italic) for page titles and key numbers.
- Body and UI: Geist. Numbers use `.num` (tabular figures).
- Fixed rem scale; no fluid headings in the app.

## Interaction vocabulary (shared by every dashboard)

| Pattern | Where | Rule |
|---|---|---|
| **Pace marker** | Every `Progress` that tracks a month (`pace` prop) | A 2px ink tick at "where you'd be today at an even pace". Fill past the tick = ahead (recycling) or over budget (utilities). |
| **Month strip** | Home, signature piece | One bar per day for electricity and water, drops for recycling. Drag, hover or arrow keys scrub to any day; the readout above names that day. `role="slider"`. |
| **Selectable chart** | `BarChart` (12-month trend, daily) | Bars are a radio group. Hover previews, tap/arrow keys select. The readout shows value, vs-target and an optional detail line (bill). Unusual days stay amber. |
| **What-if slider** | Electricity, Water | Native range input, 0–30% in 5% steps. Outputs tick to their new values: projected use, bill saving or litres per person, points if verified. Figures come from `config.ts` and `calc.ts`; nothing is invented. |
| **Filter chips / rows** | Recycling materials, Rewards catalogue and history | Tapping filters the list below. The active state is `brand-soft` (or `leaf-soft` for materials) and is clearable in one tap. |
| **Expandable rows** | Community challenge areas | `aria-expanded` rows reveal township, households and the gap to the leader. Only area totals, never household figures. |
| **Count-up** | Points, projected use, bill, target, what-if outputs | 400ms ease-out on the value. Screen readers get the final number only. |

## Motion

- Easings: `--ease-out` cubic-bezier(0.16, 1, 0.3, 1) for arrivals, `--ease-in` for exits,
  `--ease-in-out` for toggles. No bounce.
- Durations: `--dur-micro` 120ms (feedback), `--dur-short` 220ms (state), `--dur-long` 420ms (entrances).
- At most three motion primitives per screen: count-up, bar growth (`.grow-bar`, one-shot), and
  selection transitions. The one celebratory moment is the voucher code uncovering (`.uncover`)
  when a reward is redeemed.
- Animate transform, opacity and clip-path only. Every animation has a `prefers-reduced-motion`
  fallback (150ms fade or an instant value).
- Success is silent: copying a voucher changes the button label to "Copied"; no toasts.

## Components

- Buttons are full pills. Primary = `brand` fill; secondary = ivory with a rule border; ghost = brand text.
- Cards: `rounded-lg`, `paper-2`, soft warm shadow. Never nest cards.
- Sheets: native `<dialog>`, bottom sheet on phones, centred on wider screens.
- Icons: Lucide only, one stroke weight.
- Browser surfaces follow the palette: `accent-color`, `caret-color`, `scrollbar-color`, `::selection`.

## Layout

- Desktop: 16rem side rail plus content up to 72rem. Phone: top bar plus five bottom tabs.
- Every screen is checked at 320, 375, 414, 768 and 1440px, light and dark, en / ms / zh.
  `overflow-x: clip` on `html` and `body`.

## Must stay shared across pages

Fonts, accent placement, button shapes, the data-hue meanings, the pace marker, and the selectable
chart behaviour. Pages may differ in what they show, not in how these patterns behave.
