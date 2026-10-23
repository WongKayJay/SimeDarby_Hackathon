# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Residents of Sime Darby Property townships, all ages, using their phones at home. The first resident
in the demo is Farhan, a household of four in a landed home at Elmina Green Seven, City of Elmina.
They open the app to check this month's electricity, water and recycling against their targets,
log a recycling deposit at a smart bin, spend points, join neighbourhood challenges, and report
problems such as leaking taps or overflowing bins. Hackathon judges are a secondary audience.

## Product Purpose

EcoTrack helps residents use less electricity and water and recycle more, by showing their own
usage against personal targets and rewarding progress with points they spend at local partners
and on community benefits. Success is a household that checks in regularly, hits its monthly
targets and takes part in neighbourhood challenges.

## Positioning

It is the township's own app: it knows the resident's home and development, compares
neighbourhoods (landed and high-rise Sime Darby developments) without exposing any household's
bills, and connects saving to township services and rewards in one place.

## Operating Context

- Daily, short check-ins on a phone, often in the evening; occasional longer sessions to redeem
  rewards or read guides.
- Smart recycling bins verify deposit weight; utility readings arrive daily and are verified monthly.
- Service requests go to the township management team and move through submitted → assigned →
  in progress → resolved.

## Capabilities and Constraints

- Features that must all remain: personal sustainability dashboard; recycling, electricity and
  water trackers with targets; rewards marketplace (food, shop, community, other) with vouchers
  and points history; community challenges between developments (area totals only); township
  services (maintenance, leaks, bins, announcements, request tracking); AI sustainability coach
  with a guide library; community interest groups; settings.
- Three languages, fully translated: English, Bahasa Melayu, 中文.
- Light, dark and match-device appearance.
- Stack: Vite, React 19, TypeScript, Tailwind v4, PWA, hash routing; deployable to any static host.
- All figures are sample data generated relative to today; partners are placeholders.

## Brand Commitments

- Must read as an official Sime Darby Property product, not a third-party startup: Sime Darby's
  red and a corporate-property feel. Official hex values and logo files have not been supplied;
  current colours are matched by eye to the published logo.
- Product name: EcoTrack. Township context: "Sime Darby Township" and the resident's development.
- Real Sime Darby developments are used by name (Elmina Green Seven, Kanopi Residences, Triara
  Residences, and others).

## Evidence on Hand

- Coach guides cite TNB, SPAN/Air Selangor, Suruhanjaya Tenaga and SWCorp figures
  (`src/data/articles.ts`).
- No real testimonials, partner logos, user counts or savings results exist; do not invent them.

## Product Principles

1. The resident's own numbers come first; everything else supports acting on them.
2. Privacy by aggregation: neighbourhoods compare totals, never households.
3. Every number is honest: estimates are labelled, figures are traceable.
4. Easy for all ages: large targets, plain language, nothing hidden behind gestures alone.

## Accessibility & Inclusion

Residents of all ages, so readable sizes and strong contrast (WCAG AA), full keyboard and screen
reader support, reduced-motion support, and complete translations in all three languages.
