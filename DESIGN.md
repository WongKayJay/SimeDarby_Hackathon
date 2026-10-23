---
name: EcoTrack — Township Signage
description: The Sime Darby township's own signage, telling each household how far it is from this month's targets.
colors:
  ground: "oklch(96.4% 0.008 140)"
  panel: "oklch(99.2% 0.003 140)"
  panel-sunk: "oklch(92.6% 0.011 145)"
  rule: "oklch(86.5% 0.014 150)"
  rule-soft: "oklch(91% 0.01 150)"
  legend-ink: "oklch(22% 0.025 165)"
  legend-ink-2: "oklch(34% 0.025 165)"
  muted: "oklch(46% 0.02 160)"
  sign-green: "oklch(45% 0.1 158)"
  sign-green-deep: "oklch(38% 0.09 158)"
  on-sign: "oklch(98.6% 0.004 140)"
  road: "oklch(28% 0.018 165)"
  sime-darby-red: "oklch(49% 0.18 25)"
  sime-darby-red-deep: "oklch(43% 0.165 25)"
  sign-yellow: "oklch(84% 0.15 92)"
  info-blue: "oklch(48% 0.13 250)"
  warning-amber: "oklch(80% 0.16 75)"
  warning-amber-soft: "oklch(95.5% 0.045 80)"
typography:
  figure:
    fontFamily: "Sign Dot, Overpass Variable, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1
  display:
    fontFamily: "Sign Dot, Overpass Variable, PingFang SC, Microsoft YaHei, Noto Sans SC, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  display-phone:
    fontFamily: "Sign Dot, Overpass Variable, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.05
  headline:
    fontFamily: "Sign Dot, Overpass Variable, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.15
  headline-phone:
    fontFamily: "Sign Dot, Overpass Variable, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1.15
  button:
    fontFamily: "Sign Dot, Overpass Variable, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 700
    lineHeight: 1
  tag:
    fontFamily: "Sign Dot, Overpass Variable, sans-serif"
    fontSize: "0.7rem"
    fontWeight: 800
    lineHeight: 1.2
  title:
    fontFamily: "Overpass Variable, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "0.01em"
  body:
    fontFamily: "Overpass Variable, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Overpass Variable, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.3
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.sime-darby-red}"
    textColor: "{colors.on-sign}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.sime-darby-red-deep}"
  button-secondary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.legend-ink}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "44px"
  sign-panel:
    backgroundColor: "{colors.sign-green}"
    textColor: "{colors.on-sign}"
    rounded: "{rounded.lg}"
    padding: "16px 20px"
  sign-panel-electricity:
    backgroundColor: "{colors.sign-yellow}"
    textColor: "{colors.legend-ink}"
    rounded: "{rounded.lg}"
  sign-panel-water:
    backgroundColor: "{colors.info-blue}"
    textColor: "{colors.on-sign}"
    rounded: "{rounded.lg}"
  points-plate:
    backgroundColor: "{colors.legend-ink}"
    textColor: "{colors.on-sign}"
    rounded: "{rounded.lg}"
    padding: "24px"
  card:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.legend-ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  tab-active:
    backgroundColor: "{colors.sign-green}"
    textColor: "{colors.on-sign}"
    rounded: "{rounded.sm}"
    height: "40px"
---

# Design System: EcoTrack — Township Signage

## Overview

**Creative North Star: "Township Signage"**

Every monthly target is a destination, and the app is the township's own signage telling each
household how far it has to go. The world comes from the direction and expressway signs Malaysian
residents read every day: sign-green panels with an inset white border rule, white highway
lettering, an info-blue panel, a yellow panel, and an amber diamond for warnings. Sime Darby red
stays the developer's own mark: the brand plate, the primary button, and "you".

Density is moderate and phone first. A screen reads top to bottom as a run of signs. One reversed
plate per screen holds the single most important figure (points), and everything else is either a
sign panel (for something you can go to) or a quiet near-white panel (for reading and controls).
Controls are standard web controls (buttons, tabs, sliders, checkboxes) with signage proportions.
The world lends type, colour and the signature move, never the navigation model.

**Key Characteristics:**
- A sign-green shell (desktop side rail, page sign headers, active tabs) on a pale roadside grey-green ground.
- Direction-sign panels with an inset white border rule for every place you can go: trackers, challenges.
- Overpass (highway-sign lettering) for everything, heavy for legends, regular for reading.
- Sime Darby red only for the brand plate, the primary action and "you".
- The month drawn as a road (Month strip) with day posts, event markers, a YOU tag and a TARGET exit.
- Night mode is a night road: dark ground, sign panels keep their colours like retroreflective sheeting.

## Colors

A Committed signage palette: sign green owns the shell; blue, yellow and amber each carry one meaning.

### Primary
- **Sign Green** (oklch(45% 0.1 158)): the shell and the default sign. Desktop rail, page sign headers, recycling, challenges, active tabs, selected filters, links (as Sign Green Deep).
- **Sime Darby Red** (oklch(49% 0.18 25)): the brand plate, the primary button (Log a deposit, New request, Join, confirm Redeem), "you" in challenges and the coach chat, and the YOU tag on the road. In dark mode it holds at oklch(54% 0.18 25) with a white legend, never a pale salmon.

### Secondary
- **Info Blue** (oklch(48% 0.13 250)): water. Blue information signs are what residents already read as water and public information.
- **Sign Yellow** (oklch(84% 0.15 92)): electricity, always with an ink legend. Cited divergence from the first direction contract, which put electricity on green: two green trackers could not be told apart, and yellow panels are native to Malaysian road signage. Alerts stay distinct by shape (diamond) and hue (amber, not yellow).

### Tertiary
- **Warning Amber** (oklch(80% 0.16 75)) on **Amber Soft** (oklch(95.5% 0.045 80)): only for warnings, always paired with the diamond.

### Neutral
- **Roadside Ground** (oklch(96.4% 0.008 140)): the page background.
- **Panel White** (oklch(99.2% 0.003 140)): cards, list panels, the mobile top bar, the bottom tabs.
- **Panel Sunk** (oklch(92.6% 0.011 145)): segmented-control tracks, progress tracks, hover fills.
- **Legend Ink** (oklch(22% 0.025 165)): text, and the reversed points plate in light mode.
- **Road** (oklch(28% 0.018 165)): the Month strip's road surface.
- **Rules** (oklch(86.5% 0.014 150) / oklch(91% 0.01 150)): hairline borders and dividers.

### Named Rules
**The Three Reds Rule.** Red appears only as the brand plate, the primary action, and "you". History, data, status and selection are never red.

**The One Plate Rule.** Each screen has at most one reversed plate. In light mode it is ink on a pale ground; in dark mode it inverts to a near-white plate on the night ground, so it stays the one reversed element (cited divergence from "ink plate" in the direction contract).

**The Meaning-Per-Hue Rule.** Green = recycling, the shell and "good"; blue = water; yellow = electricity; amber + diamond = warning. A hue never takes a second job.

## Typography

**Display Font:** Overpass Variable (with PingFang SC / Microsoft YaHei / Noto Sans SC for 中文)
**Body Font:** Overpass Variable
**Label Font:** Overpass Variable, bold

**Character:** One family modelled on highway-sign lettering. Weight carries rank: 800 for sign legends and headings, 600–700 for labels and buttons, 400 for reading. A one-glyph "Sign Dot" face (unicode-range U+00B7) borrows the system middle dot, because Overpass sets "·" off-centre.

### Hierarchy
- **Display** (800, 2rem phone / 2.75rem desktop, 1.05): the development name on Home's sign header; point totals (3rem) on the plate.
- **Headline** (800, 1.875rem / 2.25rem, 1.15): page titles.
- **Title** (800, 1.125rem, 1.25, +0.01em): sign legends, card titles, section titles.
- **Body** (400, 1rem, 1.5): reading text, coach answers, descriptions.
- **Label** (700, 0.75–0.875rem): badges, tabs, buttons (button text 0.95rem bold), chart axes; all figures use tabular numerals.
- **Tag** (800, 0.7rem, uppercase): the YOU and TARGET tags on the road and the bottom-tab labels, the only sub-0.75rem text.
- **Figure** (800, 3rem / 2rem in cards): headline numbers such as the points total and a card's key figure.

### Named Rules
**The Weight-Not-Size Rule.** Rank comes from weight and reversal first; sizes stay on the short scale above.

**The Upright Rule.** No italics in headings or legends.

## Layout

Phone first. Mobile: a near-white top bar, page content with a 20px gutter, five standard bottom tabs.
Desktop (≥1024px): a 16rem sign-green side rail and content up to 72rem, with Home in two columns
(month card with the road and signs on the left; points plate, coach and challenges on the right).
Spacing follows a 4px scale; panels pad 16–24px; stacks separate by 24–32px. Every screen is checked at
320, 375/390, 414, 768 and 1440px, in light and dark, and in en / ms / zh. `overflow-x: clip` on html
and body.

## Elevation & Depth

Flat. Depth comes from the panel hierarchy (sign colour over near-white over grey-green ground) and
hairline rules, not shadow. A single 1px soft shadow (`0 1px 2px` ink at 6%) separates cards from the
ground; nothing floats.

### Named Rules
**The Flat Sign Rule.** No emboss, gloss, gradients or glass. A sign is a flat painted plate with an inset rule.

## Shapes

Firm, slightly rounded rectangles: 6px (badges, tab segments), 8px (buttons, inputs, chips), 12px
(cards and sign panels). Sign panels carry a 2px inset white border rule 6px inside their edge
(`outline` with negative offset). The warning is the only rotated shape: a 45° amber diamond with an
ink border. Pills are not used. Dots appear only as data markers (recycling drops on the road, chat bullets).

## Components

### Buttons
- **Shape:** firm sign-plate rectangle (8px), 44px tall (36px small), bold legend.
- **Primary:** Sime Darby Red with a white legend; hover deepens to Sime Darby Red Deep.
- **Secondary:** Panel White with a hairline rule; hover darkens the rule and fills Panel Sunk. Used for list actions such as Redeem in the catalogue, so red is kept for the confirm step.
- **Ghost:** Sign Green Deep text, Leaf Soft hover. Focus: 2px red focus ring, offset 2px, appears instantly.

### Chips
- **Style:** 8px rectangles with a hairline rule on Panel White.
- **State:** selected = Sign Green border, Leaf Soft fill, Sign Green Deep text.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** Panel White with a Rule Soft hairline and the 1px soft shadow.
- **Internal Padding:** 20px phone, 24px desktop. Lists inside a card use full-width divided rows.

### Inputs / Fields
- **Style:** Panel White, 1px rule, 6px radius; hover darkens the rule.
- **Focus:** the focus ring; caret, checkboxes and sliders take Sign Green via `accent-color`.

### Navigation
- **Desktop rail:** Sign Green with white legends; the active item is a white plate with a Sign Green legend; a dark inset-rule plate at the bottom shows points.
- **Mobile:** near-white top bar (wordmark, coach, profile tile); five bottom tabs where the active icon sits on a small Sign Green plate.

### Direction Sign (signature)
A tracker or destination as a sign panel: icon, legend (e.g. "Electricity"), current figure, and
the distance to target on the right ("111 kWh left"), with a diagonal arrow on wider screens. One row
down to 360px; below that the distance drops under the legend. Over-pace or unusual states add a
small amber diamond with a short label. Challenges on Home use the same panel as an exit list.

### Month Strip (signature)
The month as a road: day posts below, the travelled stretch in Sign Green, recycling drops and
amber diamonds for unusual water days above, a red YOU tag on the household's latest day, and a
TARGET exit sign at the road's end. Drag, tap or arrow keys scrub the YOU tag to any day; the readout
above names that day's kWh, litres and kg. It is a `role="slider"`; only transform animates.

### Warning Row
Amber Soft fill, 2px Warning Amber border, the diamond, the message as a legend, and an arrow to act.
On Home it sits directly under the direction signs.

## Do's and Don'ts

### Do:
- **Do** put anything a resident can go to on a sign panel with the inset white rule.
- **Do** keep red to the brand plate, the primary action and "you" (The Three Reds Rule).
- **Do** keep one reversed plate per screen (The One Plate Rule).
- **Do** set every figure in tabular numerals and give each a unit.
- **Do** pair every warning with the amber diamond, never with red.
- **Do** check new screens in en / ms / zh, light and dark, at 320px and 1440px.

### Don't:
- **Don't** use pills, gradients, glass or drop-shadow stacks.
- **Don't** put a small label or kicker above a heading; the heading or sign legend speaks for itself.
- **Don't** reuse a tracker hue for another meaning (The Meaning-Per-Hue Rule).
- **Don't** copy the look of a road sign into controls: tabs, buttons and inputs stay standard web controls.
