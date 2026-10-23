---
version: 1
slug: "src-main-tsx"
primary_target: "src/main.tsx"
related_targets: ["src/pages/Home.tsx"]
---

Scope: the whole EcoTrack app shell and every screen (Home, Track, Rewards, Community, Services, Coach, Settings, sheets). Mode: Operate. Phone first, desktop second.

Audience and task: residents of Sime Darby Property townships (demo: Farhan, Elmina Green Seven) checking monthly electricity, water and recycling against targets, logging deposits, redeeming points, joining challenges, reporting issues. Must read as an official Sime Darby Property product.

Constraints: every feature and flow stays; en / ms / zh fully translated; light, dark and match-device; WCAG AA for all ages; sample data only, no invented claims.

## Direction contract

THESIS: Every monthly target is a destination and the app is the township's signage telling each household how far it has to go. Refuses the category default of a grey screen of rounded cards with one accent.

OWN-WORLD: Road-sign green shell (header band, side rail) with an inset white border rule; sign panels in green (electricity, recycling) and info blue (water) carrying white highway lettering (Overpass, heavy weights for signs, regular for body); Sime Darby red only for the brand mark, primary button and "you"; amber warning diamond for alerts; pale grey-green ground; dark mode is a night road with reflective panels. One reversed ink plate per screen; panels on a module grid; reference codes and tabular figures as first-class labels.

STORY: The resident sees where they live, how far each household target is, and what to do next (log a deposit, check a leak, redeem), then acts with familiar buttons and tabs.

FIRST VIEWPORT: Phone: green sign header (brand strip, development name at ~30px heavy, greeting); reversed ink points plate with "Log a deposit"; "This month" route strip (the month as a road, day posts, YOU marker, target exit); three direction-sign rows with distance-to-target on the right; amber warning row when a leak is flagged; standard bottom tabs. Desktop: green side rail plus the same composition in two columns.

FORM: Township wayfinding signage, position 5 of 7 on the ordered list; seed:0b14508697e1abc5. Signature move: the month as a signed route (route strip) with the household's position against the target exit, reused for challenges as an exit-list sign. Raises: one reversed plate per screen (from Timetable Slide Rack); strict module grid (from Grid Specimen); visible reference codes (from Catalog Sleeve); tabular figure columns (from Datamatics).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
