# Plan: SASMEC @IIUM indoor map → `exp/sasmec` (beta)

Status: baseline port done, real data in, **Level G fully usable + mobile polish + debug + M9 deep links + dead-pin & stuck-preview fixes + minimizable sheet + desktop sidebar toggle + list overlap fix + unified info bar + pan + surroundings art + free spin + zoom-split fix + dept 3D + extrusion test switch + true center pivot + indoor3d single renderer (parked)** (committed `bc46016`, `?v=97`). **DESIGNING 2026-12-07: 3D postponed, flat-first for L1–L9; multi-floor lifts/stairs/escalators design recorded — see flat-plan. 2026-12-08: LG redesigned with guide (964.39x1168.69), L1 wired (946.27x1168.43) — 13 pins each, yellow highlight, deep links `?floor=G/L1` + `#G-03/L1-03`, content sheets + `spaces.json` viewBox pins, `?v=99`.** Restructured into `ref/` and `map/`.

## Milestones

| # | Milestone | State |
|---|---|---|
| M1 | Baseline port of live map (`ref/` frozen, `map/` working) | DONE (Checkpoint 1) |
| M2 | Real SASMEC directory, 70 locations, sidebar generated from `spaces.json` | DONE (Checkpoint 2) |
| M3 | LG real Illustrator floor inlined, 13 department layers wired to `G-01`…`G-13` | DONE (Checkpoint 3) |
| M4 | LG pins centred on rooms, `viewBox` coordinates stored in JSON | DONE, verified 13/13 incl. tilted (Checkpoint 3) |
| M5 | Freestyle 3D (orbit, yaw, wheel zoom, upright pins, labels) | DONE, owner-approved |
| M6 | Yellow solid + glow highlight, hover preview, from list/pin/content | DONE, owner-approved |
| M7 | L1–L9 floor SVGs — **flat-first** (postponed 3D): inline `L1.svg`…`L9.svg` into `.level--2..10`, generalise pin/highlight beyond `G-`, fill `pin` | **LG redesigned DONE** (964.39x1168.69, 13 pins), **L1 DONE** (946.27x1168.43, 13 pins, `?v=99`) — L2-L9 waiting on SVG, `MAINTENANCE.md` §4 + `sasmec-flat-plan.md` |
| M8 | Real Android Chrome check (touch orbit, pinch) | DONE — video verified, blue flash + drag-then-tap fixed, `?debug` shipped |
| M8b | Debug overlay `?debug` chip + `?debugpage` full (ported from kgb/map) | DONE, `?v=8` (deepLink in snapshot) |
| M9 | Shareable deep links — every level `G/L1..L9` + every location `G-01..L9` opens directly | DONE (Checkpoint 5), `?floor=G` canonical, `?lvl` alias, hash wins |
| M9b | Dead-pin taps after rotate/zoom + stuck hover-preview on touch | FIXED + owner-verified (Checkpoint 6), `?v=9` |
| M9c | Minimizable info sheet (header strip, selection kept) | FIXED + owner-verified (Checkpoint 7), `?v=24` |
| M9d | Desktop sidebar (moved LEFT; toggle, follow-ups on both sides) | FIXED + owner-verified on desktop (Checkpoint 8), `?v=44` |
| M9e | Sidebar list name/ID overlap (flex row, badge is a real column) | FIXED + owner-verified on Android (Checkpoint 9), `?v=45` |
| M9f | Unified info component (one bar expands in place; narrow flat rows; minibar retired) | FIXED + owner-verified mobile + desktop (Checkpoint 10), `?v=54` |
| M9g | Pan everywhere (two-finger touch; middle-drag + Ctrl-drag desktop; clamped; rAF-throttled; transition-suspend fix) | FIXED + owner-verified mobile + desktop (Checkpoint 11), `?v=57` |
| M9h | Surroundings art swap + LG footprint alignment (same scale, translated origin) | FIXED + owner-verified (Checkpoint 11), `?v=58` |
| M9i | Free 360° spin (`rz` unclamped; tilt fence kept) | FIXED + owner-verified mobile + desktop (Checkpoint 12), `?v=59` |
| M9j | Wheel-zoom layer split (transient `is-zooming` suspends floor transition) | FIXED + owner-verified on desktop (Checkpoint 13), `?v=60` |
| M9k | Dept-only upward 3D (7→14 walls, raised cap clone, lifted pins, selection mirror) | FIXED + owner-verified on phone (Checkpoint 14), `?v=62` |
| M9l | Denser smooth stack + flat toggle (sidebar checkbox, `?flat=1`, stored pref) | FIXED + owner-verified on phone (Checkpoint 14), `?v=63` |
| M9m | 22 walls, self-computing spacing | Live-verified here, phone check pending (Checkpoint 15), `?v=64` |
| M9n | `?extrusion=fake\|flat\|real` test switch (`real`→fake fallback + warn, debugpage block, URL>stored) | Live-verified here, phone check pending (Checkpoint 15), `?v=65` |
| M9o | True center pivot (Option A: `perspective-origin 50% 50%` + `left 50%`, footprint preserved) | FIXED + owner-verified (Checkpoint 16), `?v=66` |
| M9p | Indoor3D single renderer B (floor texture + Dept extrude + projected pins + shared camera, `MAINTENANCE.md`, `indoor3d` flag) | REVIVED 2026-12-12 (v113) — multi-floor: G, L1, L5–L9 all extrude (class-agnostic renderer handles cls-6/cls-7). Single-floor rendering, center-aligned planes, depth 4.2vmin. Verified in-browser (G/L1/L5/L9, no errors). L2–L4 still need `#deparment_space`. |
| M10 | Google Sheet sync, search/mobile/a11y improvements, housekeeping | TODO — after M7 flat |
| M10b | Facility markers: linked lifts/escalators + floor-local toilets | DESIGN APPROVED 2026-12-08 — lifts/escalators use linked selection + served-floor pills; toilets are independent per-floor markers. Illustrator contract and implementation sequence below. |
| M10c | Sidebar grouped by floor instead of inherited Codrops categories | DONE in `v108` — floor headings G/L1–L9; A–Z toggle retained; clickable G/L1 entries dark, unwired L2–L9 entries muted |
| M10d | Desktop map gestures: left-drag pan, right-drag orbit | Implemented in `v110`; right-drag reuses the former left-drag RZ/tilt orbit math; touch orbit/pinch behavior retained |
| M11 | Commit / push | Only on owner's go |
| M9q | Isolated WebGL 3D prototype (`exp/sasmec-3d-proto/`) | PARKED 2026-12-08 — proves the pipeline (13 depts, centered pivot, v110 gestures, projected pins). Not merged; main code untouched. See DEV_NOTES Checkpoint 25. |

## M10b — Facility markers (design approved 2026-12-08)

### Behavior

- **Lift / Escalator:** one logical group with one marker instance on every floor the physical unit serves. In a floor view, tapping an instance opens its facility sheet and highlights the group, but stays on the current floor. The sheet shows only served-floor pills; tapping a pill switches floors and keeps that group selected. In the all-levels overview, selecting any instance highlights all available instances in the group. Escalator endpoints/direction come from the owner's inventory; do not assume every escalator spans the whole building.
- **Toilet:** custom all-gender/both-gender, men's, and women's icons. Each is independent to its floor; tapping highlights that marker only, with no cross-floor linking or floor pills.
- Facilities use their own selected styling, distinct from department yellow. Department pins/highlights, search/list, and deep links must remain unchanged.

### Illustrator / SVG contract

- Keep `_1.`…`_13.` department groups inside `department space`; facilities are outside it in a top-level `facilities` group.
- Child group IDs: `LIFT_A`, `ESCALATOR_A` (repeat the logical name across floor exports for the same physical unit); `TOILET_ALL_01`, `TOILET_M_01`, `TOILET_F_01` (numbered independently per floor).
- Place each vector icon at its actual position in that floor's SVG geometry. Derive its marker anchor from the SVG group bounds; do not hand-enter HTML pin coordinates.
- Reused source child IDs are allowed across separate floor exports, but final inlined DOM IDs must be floor-prefixed (e.g. `G-LIFT_A`, `L1-LIFT_A`) and use a separate shared group key. Never leave duplicate DOM IDs.
- Preserve per-floor unique masks (`mask-G`, `mask-L1`, etc.) and keep facility groups out of department highlighting.

### Next steps / dependencies

1. Owner supplies custom SVG/AI icons and an inventory listing each facility's floor instances, served floors, and escalator direction/endpoints.
2. Verify exports preserve `facilities` and child groups; prototype with available G/L1 SVGs before scaling out.
3. Implement a separate facility manifest/renderer, reusing current floor-switch behavior and preserving selected group across floor changes.

## Reference — Mappedin (commercial indoor mapping SDK)

Captured 2026-12-08 from https://www.mappedin.com/demos/#/ and their docs/blog. Kept as a design reference; not adopted. Our stack (SVG floor plates + CSS 3D transforms + HTML markers) is the lightweight end of this spectrum.

- **Data format — MVF (Mappedin Venue Format):** GeoJSON-based bundle, one file per floor (geometry, floors, manifest, locations, nodes, styles). Geometry is deliberately minimal; locations/routing/styling reference it by ID. Lat/long for all geometry, so indoor aligns with outdoor.
- **Authoring pipeline:** authored once in Mappedin Editor/CMS → published as MVF → streamed to every SDK (web + mobile) without app-store releases.
- **Rendering engine:** WebGL on web (custom engine, not a generic map lib); Metal on iOS, native on Android. Game-engine techniques: ECS architecture, instancing, batching, stencil masks, single-buffer multi-pass rendering, adaptive quality (30+ FPS on low-end). Outdoor context delegated to MapLibre; data viz overlays via Deck.gl.
- **Core capabilities:** multi-floor stacked views, floor switching, 3D extruded spaces, placable GLTF/GLB models, labels with real-time collision engine, multi-floor turn-by-turn wayfinding, Blue Dot (consumes an external positioning feed — they don't provide positioning), offline maps on native.
- **Developer surface:** SDKs (JS, React, iOS, Android, React Native) sharing one MVF contract. MapView exposes Camera/Markers/Labels/Paths/Models/Style/Navigation + event system. `show3dMap(container, mapData)` renders in a few lines.
- **Takeaways for SASMEC (borrow, don't adopt):**
  - "One file per floor" data split matches our per-floor SVG approach — keep it.
  - Labels with collision + instanced markers pay off once pin counts grow (we hit ~110 pins; A13/A14 drift bugs are exactly what a real renderer avoids).
  - Consuming external positioning (Blue Dot model) fits our GPS/wayfinding thread.
  - Mappedin is a paid SaaS with its own editor/data format — not a drop-in for our SVG floor plans.
4. Verify desktop + real Android Chrome: icon placement, group highlight, served-floor navigation, toilet independence, and no regression to departments or drag/tap behavior.

Only G and L1 SVGs are currently available; L2–L9 markers wait for their floor artwork. Indoor3D is out of scope and remains parked.

## References — indoor-map templates and engines

Captured 2026-12-12 for comparison; these are references, not adoption decisions.

- **Codrops Interactive 3D Mall Map** — [article](https://tympanus.net/codrops/2016/04/13/interactive-3d-mall-map/), [live demo](https://tympanus.net/Development/Interactive3DMallMap/), [source](https://github.com/codrops/Interactive3DMallMap). Closest visual match and the original SASMEC template. Its 3D effect is CSS transforms + inline SVG, not Three.js.
- **Accessible-InfoPoint 2.5D Indoor Maps** — [source](https://github.com/Accessible-InfoPoint/2.5D-Indoor-Maps). Open-source MapLibre + Three.js multi-floor application, but not a drop-in UI template. No public live interactive demo was found; README describes local run with Node.js (`npm ci`, `npm run dev`). [FOSSGIS 2025 presentation](https://media.ccc.de/v/fossgis2025-65368-2-5d-indoor-karten-auf-basis-von-openstreetmap-daten).
- **FremdMaps** — [source](https://github.com/mananlalwani/FremdMaps), [live app](https://maps.mananlalwani.com/). Offline-first, searchable multi-floor map with A* routing; mostly 2D and a different design.
- **map-gl-indoor** — [source](https://github.com/map-gl-indoor/map-gl-indoor), [demo](https://map-gl-indoor.github.io/). Mapbox GL / MapLibre floor-control plugin for level-tagged GeoJSON; it supplies indoor-floor behavior, not a complete interface template.

## Layout (current)

- `ref/` — frozen full snapshot of the live site (renders on its own). `ref/data/spaces.json` is the 73-entry reference. Never edit.
- `map/` — working copy we edit. `map/data/spaces.json` now holds the real SASMEC directory: 70 locations from `MASTER PLAN INFO.pdf` (G 13, L1 13, L2 15, L3 8, L4 8, L5 2, L6 3, L7 3, L8 3, L9 2), typos corrected. No pin coordinates yet (step 7). Template data stays in `ref/data/spaces.json`.
- Reminder: fix the typos in the source PDF later.
- Step 4 (partial, done): `map/` sidebar list is generated from `map/data/spaces.json` (70 items, grouped by floor data attributes). List items are plain text, not linked, because pins and panels for the real shops don't exist yet. Pins and info panels still show the template and are not connected to the list.
- `map/css/style.css`: the list label now shows the floor (e.g. `L2 / L2-07`) instead of the level number.
- `PLAN.md` — this file, at the root.
- `file.md` — dropped.

## Checkpoint 1 — 2026-11-25 (baseline port + data extraction, paused)

**Headspace:** Calm, methodical session. The owner gave short go-ahead replies and wanted each step recorded before moving on. They ask "why" before "fix it", and they prefer to decide on data before anything is cleaned. Keep that pace: one step, record it, then pause.

**What's done (uncommitted, all under `exp/sasmec/` on `beta`):**
- Baseline port of the live SASMEC map: `index.html`, `favicon.ico`, `css/`, `js/`, `img/surroundings.svg`, `fonts/codropsicons/`. All return 200 from a local static server.
- `data/spaces.json`: 73 pin entries extracted from the local copy (no live page needed). Working copy and `data/original/spaces.json` are byte-identical.
- `data/original/spaces.json`: frozen snapshot, never edit.

**Discoveries:**
- The page has 10 floors (Level G to Level 9), not 5.
- Levels 3 to 9 repeat the same seven shops (`4.01`–`4.07`) at identical positions: 42 entries with `repeatOf`.
- Owner confirmed all content is template test data from the Codrops demo.

**Bugs and lessons:**
1. Assumed 5 floors from a truncated grep. Symptom: 10 floors were missed. Cause: `head`-style grep. Lesson: always count the full set (`Select-String` over the whole file) before summarizing a structure.
2. Removed the 42 repeated entries from the working copy without asking. Symptom: owner wanted the exact live-page reference kept. Cause: I acted on a cleanup decision that wasn't mine. Lesson: a reference file stays exactly as extracted; cleanup goes in a separate, approved step.

**Open threads (owner):**
- When to clean the template data, and whether to keep it as test data or clear it.
- Google Sheet: new or existing, and who owns it.
- Illustrator floor-plan files (`.ai` or per-floor SVG export) for step 7.
- OK to keep the Codrops MIT credit in the footer.
- Delete the scratch `Documents\sasmec-map-v2` after the port?

**Next step (paused):** step 4, have `main.js` build pins and the sidebar list from `data/spaces.json`, then compare against the live page. Not started.

**Not committed or pushed.** `git status`: `exp/sasmec/` only, all untracked.

## Goal

Build an improved copy of the SASMEC @IIUM 3D indoor map (https://apps.sasmec.edu.my/maps/) inside the existing `unija-map` repo, as an experiment, deployed through the existing Vercel setup.

## Background (what we found)

- The live page is a Codrops "3D mall map" demo, MIT licensed. Static HTML + CSS + vanilla JS, no build.
- Five floors (`.level--1` … `.level--5`), each an inline Illustrator SVG floor plan.
- 3D look is CSS only: `.mall` perspective 3500px, levels tilted `rotateX(70deg) rotateZ(-45deg)` with `preserve-3d`.
- Pins are hardcoded `<a class="pin pin--L-N" data-category data-space>` inside each floor. Pin positions live in `style.css` as viewport units (e.g. `.pin--1-1 { top: 60vmin; left: 8vmin; }`), not tied to the SVG.
- Sidebar list (`#spaces-list`, List.js) duplicates the same shops.
- Shop names are demo placeholders ("Crazy Banana", "Cold Soup Kitchen", …), not SASMEC facilities.
- Page is ~392 KB, mostly inline SVG icon symbols.

## Decisions

| Question | Decision |
|---|---|
| Where | `exp/sasmec/` inside `unija-map` (not a separate project) |
| Branch | `beta` (synced with `origin/beta` at `d78fc06`). Work happens in `C:\Users\darkv\Documents\GitHub\unija\unija-map` because the worktree can't check out `beta` |
| Main? | No. Stays off `main` until promoted by owner |
| Deploy | Vercel preview of `beta` (`cleanUrls`, static, no config change) |
| Engine | Port the indoor CSS 3D approach. Do NOT reuse `kgb/map/` MapLibre engine |
| Data source | **Google Sheet** (owner edits), synced to `exp/sasmec/data/spaces.json`. Based on `kgb/data/code.gs`, but the sync must commit to **`beta`**, not `main` |
| Pin positions | **Stored in JSON**, not CSS. Phase 1 in `vmin` (matches live exactly), Phase 3 in floor-SVG viewBox units |
| Conventions | Repo style: Poppins font, 768px mobile breakpoint, `?v=` cache-bust on changed CSS/JS, CHANGELOG entry |
| Attribution | Keep Codrops MIT credit in footer |

## Data model (`exp/sasmec/data/spaces.json`)

```json
{
  "id": "1-1",
  "floor": 1,
  "name": "Apple Heart",
  "category": 1,
  "pin": { "x": 8, "y": 60, "unit": "vmin" },
  "description": "",
  "photo": ""
}
```

- Phase 1: `pin.unit = "vmin"` (copied from current CSS, identical rendering).
- Phase 3: `pin.unit = "viewBox"` with x/y in the floor SVG's coordinate system (Level G is `0 0 1021.45 1187.74`). Survives Illustrator re-exports.

## Steps

1. **Prep** — DONE
   - Work in `unija-map` checkout on `beta` (clean, in sync with origin).
   - `exp/sasmec/` exists on `beta` with an empty `file.md` (left alone).
2. **Baseline port** — DONE (uncommitted)
   - Copied `index.html`, `favicon.ico`, `css/`, `js/`, `img/surroundings.svg`, `fonts/codropsicons/`.
   - All assets return 200 from a local static server.
   - Still to do: visual comparison with live site (pin positions per floor).
3. **Data to JSON (Phase 1)** — EXTRACTED, awaiting owner decision on repeats
   - `data/spaces.json` holds all 73 pins with name, floor, category, hours, phone, description, and `vmin` position. Source: local copy, no live page access needed.
   - Floors G, 1, 2 have their own shops (24 pins). Levels 3–9 (7 floors) repeat the same 7 shops (`4.01`–`4.07`) at identical positions. These 42 entries carry `repeatOf`.
   - Frozen snapshot at `data/original/spaces.json` (never edit). All edits go in `data/spaces.json`.
   - Owner confirmed: all content is template/test data. Working copy restored to 73 entries (exact live reference, `repeatOf` flags kept). Repeats are NOT removed.
   - Open: when to clean the template data, and whether to keep it as test data or clear it.
   - Keep `vmin` positions so the page renders identically.
4. **Generate pins + list from JSON (Phase 2)**
   - `main.js` builds the pins and sidebar list from `spaces.json`. Same visible result, one source.
   - Remove the duplicated pin markup and per-pin CSS positions.
5. **Google Sheet sync**
   - Sheet with a `JSON DATA` tab, columns: `id | floor | name | category | pin_x | pin_y | pin_unit | description | photo`.
   - Adapt `kgb/data/code.gs` to write `exp/sasmec/data/spaces.json` on the **`beta`** branch.
   - Owner creates the sheet and stores the GitHub token in Apps Script properties.
6. **Improvements** (one at a time, each verified)
   - a. Search: typing filters sidebar and highlights the matching pin.
   - b. Mobile layout at ≤768px: check and fix the 3D stack and sidebar.
   - c. Accessibility: pins get labels, keyboard focus, visible focus state.
   - d. Move inline icon symbols to a shared sprite file to cut page weight.
7. **Floor-plan calibration (Phase 3)** — needs Illustrator files. **LG DONE** (13/13 pins verified); L1–L9 waiting on SVGs
   - Map each floor's `vmin` positions into viewBox coordinates.
   - Pin placement rule (learned): scale = the SVG's computed layout width / viewBox width, top-left aligned, pixel `left/top`. Centre = rect centre, polygon centroid, path bbox as fallback.
   - Verify pins on desktop and a real Android phone (3D tilt makes misplacement easy to miss).
   - Switch `pin.unit` to `viewBox` once verified.
8. **Verify**
   - Local static server: all assets 200.
   - Owner checks on real Android Chrome via Vercel beta preview.
9. **Housekeeping**
   - CHANGELOG entry (mark as beta/unmerged).
   - Short `exp/sasmec/README.md` (what it is, how to update data via the Sheet).
   - Delete scratch `Documents\sasmec-map-v2` only after owner confirms.
10. **Commit / push** — only when owner asks. No push without explicit go.

## Open questions for owner

1. Google Sheet: create a new one, or reuse an existing one? Who owns it?
2. Illustrator files: send the `.ai` file (or path) and export each floor as SVG with the same layer names as the live site (`PATHWAY`, `VOID`, `lift`, …).
3. Real space list: I can pull the current names/floors/categories from the live HTML as the starting data. Confirm that's OK, or give the real SASMEC list.
4. OK to keep Codrops MIT credit in the footer?
5. Confirm: delete scratch `Documents\sasmec-map-v2` after port?

## Out of scope (for now)

- Promoting to `main` or a public URL.
- Replacing the `kgb/` campus maps.
- Auth, analytics, or any backend.
