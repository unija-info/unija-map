# DEV_NOTES — exp/sasmec

Experiment: indoor 3D map for SASMEC @IIUM. Branch `beta`. Plan lives in `PLAN.md`; this file is the session log.

## Checkpoint 37 — 2026-12-12 (Situm comparison + pause)

**Headspace:** The session moved from fixing the floor directory to comparing the current SASMEC viewer with Situm. Keep the scope distinction clear next time: a visual/static map viewer is an incremental extension of the current SVG + Three.js work; routing needs a connected path graph and floor transitions; live blue-dot navigation is a separate positioning/infrastructure integration. No decision to start a Situm-style rebuild was made.

**Uncommitted work in this window:** Clickable floor headings with same-floor click no-op (v115-v116); 13 detail-panel records for L5-L9 using known names and IDs, with honest “more info unavailable” placeholders; root changelog and PLAN references updated. Browser-verified floor selection, current-floor repeat click, and sidebar/map-pin opening matching L5 details; no console errors. No deploy/commit/push. `node --check` unavailable (Node not installed).

**Hover reminder / rollback:** The user asked for the Codrops-like floor hover highlight. I identified that legacy CSS targets `.map__outline` while current exports use `#level_footprint_outline`, briefly implemented a brightness filter, then rolled that change back at the user's request. Do not re-add without approval; remember it as a future task.

**Owner reminder:** `SVG_CENTER` still appears as a visible dot on L5-L9; make it visually invisible in the next export while preserving the alignment marker/coordinates.

**Open:** Add real L5-L9 descriptions; revisit floor hover highlight; hide the center dot; L2-L4 SVG/dept geometry, `seminar_room_` extrusion, facility markers, pivot-walk decision, real-device verification. Situm-like routing/live positioning remain a discussion only.

## Checkpoint 35 — 2026-12-12 (Clickable floor headings + L5-L9 details)

**Headspace:** A couple of usability gaps surfaced right after the map/pin pass: the floor labels looked clickable but weren't; then same-floor clicks visibly reset/re-entered; and L5-L9 list/pins had names but no detail records. Fixed in one uncommitted batch. Keep the existing floor interaction feel: same-floor heading click is now intentionally a no-op.

**What changed:** Added keyboard-accessible floor-heading buttons (v115) and the same-floor no-op (v116). Added 13 matching `content__item` detail panels for L5-L9, using their known sidebar names and floor/ID; descriptions truthfully say more information is not available yet (no location descriptions were supplied). Updated root `CHANGELOG.md`.

**Verification:** In-browser, headings for all 10 levels render; L5 header selects level 6 and URL; Indoor3D L9 header shows only floor 10; clicking G twice leaves the selected/open state unchanged. A–Z hides floor buttons. All 13 L5-L9 content IDs exist; sidebar L5-01 and map pin L5-02 both open the correct panels. No console errors. `node --check` unavailable (Node not installed). No deploy; changes remain uncommitted/unstaged.

**Reminders for owner:** The `SVG_CENTER` dot is still visible on L5-L9; make it invisible in the next Illustrator export while preserving its center coordinates/ID. The Codrops-style floor-map hover highlight was requested but rolled back for now; revisit later. New SVGs use `#level_footprint_outline`, while the legacy CSS rule targets `.map__outline`.

**Still open:** Supply real L5-L9 descriptions (replace placeholder copy); hide the `SVG_CENTER` dot in the floor art; reimplement floor-map hover highlight later; L2-L4 SVG/dept geometry, `seminar_room_` extrusion, facility markers, pivot-walk decision, real-device visual check.

## Checkpoint 34 — 2026-12-12 (L5-L9 location panels)

**Change:** Added matching `.content__item` records for all 13 L5-L9 IDs using their existing sidebar names and floor/ID labels. Since no descriptions were provided, each panel says “Maklumat lanjut untuk lokasi ini belum disediakan.” This avoids inventing location details while wiring both menu and map pins to the existing detail sheet.

**Verification:** Confirmed all 13 IDs have content items. Clicking sidebar `L5-01` opens its panel; clicking map pin `L5-02` opens “Wad Kardiologi & Kardiotorasik”; no console errors.

## Checkpoint 33 — 2026-12-12 (Clickable floor headings, v115-v116)

**Change:** The sidebar's floor names were CSS-generated pseudo-element labels, not controls. Created accessible buttons on each floor group's first item; clicking one shows that floor map (like selecting the floor directly). If a different floor is open, it returns to all-levels and opens the requested floor; Indoor3D switches directly. Clicking the already-open floor is now a no-op (v116), instead of exiting/re-entering. A–Z mode hides the floor buttons with the grouped headings.

**Verification:** In-browser, all 10 headings are present; clicking L5 selects level 6 and updates `?floor=L5`; Indoor3D clicking L9 leaves only floor 10 visible and updates `?floor=L9`; clicking G twice leaves `levels--selected-1 levels--open` unchanged; A–Z hides headings; no console errors. `node --check` unavailable here (Node not installed).

## Checkpoint 32 — 2026-12-12 (L5-L9 side menu not wired)

**Headspace:** After fixing pins and 3D, side menu for L5-L9 still did nothing. Clicking `L5-01` etc. didn’t highlight the marker or show the level. The list items for L5-L9 used `<span class="list__link">` while G/L1 used `<a href="#" class="list__link">`. The JS wiring `spaces.forEach` looks for `'.list__item > a.list__link'`, so the `span` items never got a click handler. Classic copy-paste from a non-interactive template.

**Fix:** Changed all 13 `L5-L9` list items from `<span>` to `<a href="#">` (13 replacements). Verified: `?floor=L5` now shows 2 clickable items, click on `L5-01` adds `list__item--active` and highlights the pin.

**Lesson:** Keep `list__item` markup consistent (`<a>` for all floors) — the JS selector is strict. If a floor’s list is generated from a different source (manual vs Sheet), ensure it uses the same tag.

## Checkpoint 31 — 2026-12-12 (Invisible border for L5-L9 floor sizing)

**Headspace:** L5-L9 appeared bigger than intended — their viewBox was `539×344` tight-cropped, scaled up to `963` width to match G, so the building filled the same 96vmin as G instead of appearing slightly smaller. User suggested adding an invisible border so all floors align and are sized properly.

**Fix:** Added `invisible_border` (transparent rect `0 0 963 1168` with `SVG_CENTER` at `481,584`) to `LG`, `L1`, `L5-8`, `L9` SVGs. All floors now share the same `963×1168` viewBox with the building centered inside; L5-L9 buildings naturally appear smaller because they occupy less of the viewBox (border padding). Re-inlined all 7 levels (`level--1`, `2`, `6-10`), re-scoped styles per level (still needed for cls-6/cls-7 differences), and recomputed L5-L9 pin positions for the new centered viewBox (`56.32%/26.59%` etc. vs old `25%/24%`). Verified: `L5` pins at `404,211` (flat) and `333,252` (3D on top of blocks), no console errors.

**Changes:**
- `L1.svg`, `L5.svg`, `L9.svg`, `LG.svg`: added `invisible_border` + `SVG_CENTER`, viewBox now `~941-963×1168` for all.
- `index.html`: re-inlined all levels, updated L5-L9 pin left/top for new centered coordinates, kept scoped styles.
- `main.js`: no change needed (existing `fScale` handles the small 963 vs 941 differences, `pinZU` already fixes marker height).

**Still open:** Content details for L5-L9, `seminar_room` not extruded, L2-L4 missing, facility markers, pivot-walk.

## Checkpoint 30 — 2026-12-12 (Pathway + L5-L9 markers fixes, v114)

**Headspace:** After wiring L5-L9 pins, two visual bugs remained: pathway invisible on LG/L1 and markers for L5-L9 sitting below the floor texture instead of on top of extruded blocks. Both were data-layer mismatches, not geometry.

**Bug 1 — Pathway invisible (LG/L1):** Each floor SVG defines its own `.cls-N` colors, but `<style>` inside SVG is global. `L5.svg` defines `.cls-3, .cls-6 { fill: #9ddce0 }` (department blue) while `LG.svg` defines `.cls-3 { fill: #fff }` (pathway white). After inlining 5 SVGs, L5's style overrode LG's, turning LG/L1 pathway from white → blue → invisible on department blue. Fix: scope each SVG's `<style>` to its level (`.level--1 .cls-3`, `.level--6 .cls-3`, etc.) so colors stay isolated. Also fixed L1 `_8.` missing department (13 groups, 26 total pins) and L5-L9 legacy `4.xx` pins (56 removed, replaced with correct `L5-01` etc. inside `level__pins`).

**Bug 2 — L5-L9 markers below floor (v114):** Pins for upper floors were projected at `z = bx.max.z` (extrusion depth only, ~42) without adding floor height `zU = (lvl-1)*5*vbW/96` (~250 for L5). So markers for L5-L9 appeared ~250 units below their departments. G (zU=0) was correct, hence LG/L1 looked fine. Fix: `pin local z = bx.max.z + pinZU` in `main.js` (line 510). Verified: `L5-01/02` at `200,324`/`454,409` on top of blocks, floor switching works, no console errors.

**Changes (v114):**
- `index.html`: scoped styles per level, replaced legacy pins, added 13 new pins for L5-L9 (2+3+3+3+2).
- `main.js`: pin z fix, `deptFillClass()` already handles cls-6/cls-7, `mesh.position.z = zU` from v113.
- `L1.svg`: re-inlined with `_8.` (13 groups).
- Cache-bust v113 → v114.

**Still open:**
- Content details for L5-L9 (`content__item` with `L5-01` etc.) still missing — clicking those pins highlights block but shows no detail panel.
- `seminar_room_` (L5/L9 third department) has a pin but no 3D extrusion (uses `cls-5`/`cls-3`, not department fill) — flat-only.
- L2-L4 SVGs still need `#deparment_space`, facility markers (M10b), pivot-walk decision.

## Checkpoint 29 — 2026-12-12 (L5-L9 wiring + L1 _8. fix, v113-v114 prep)

**Headspace:** Interim wiring for L5-L9: added pins for L5-L9 (computed centroids from SVG), removed 56 legacy `4.xx` pins, fixed stray duplicates, scoped SVG styles. Interim state before pathway/marker z fixes.

## Checkpoint 28 — 2026-12-12 (Multi-floor Indoor3D + class-agnostic renderer, v113)

**Headspace:** Owner provided updated SVGs for G, L1, L5–L8 (shared), L9. Inlined all into index.html. Generalized Indoor3D to process every floor with `#deparment_space` (not just G), with per-floor viewBox scaling and center-aligned planes. Made the renderer class-agnostic (dynamically finds whichever `.cls-N` has `fill: #9ddce0`) because Illustrator re-exports shifted class numbers (G/L1/L9 use cls-7, L5-8 use cls-6). Verified G, L1, L5, L9 all render single-floor with no console errors.

**Changes (v113):**
- SVGs: inlined LG.svg→level--1, L1.svg→level--2, L5.svg→level--6/7/8/9, L9.svg→level--10.
- `main.js`: `deptFillClass()` helper — parses SVG `<style>` to find the class with `fill: #9ddce0`. Used in initIndoor3D, initWebglExtrude, initDeptExtrude, initDeptExtrudeReal.
- `main.js`: initIndoor3D dept extrusion looped over all `.level--N` with `#deparment_space` (G, L1, L5–L9). Per-floor viewBox scaling (`fScale = vbW / fvbW`). Meshes tagged with `userData.lvl`.
- `main.js`: pins from all floors (`.level .pin[data-space]`), filtered by active floor in `frame()`.
- `main.js`: floor planes center-aligned (`pl.position.set(0, 0, zU)`).
- `main.js`: depthU 6→4.2 (70%).
- `index.html` / `debug.js`: cache-bust + APP_VERSION v112 → v113.

**Still open:**
- Real-device visual check of multi-floor 3D.
- L2–L4 SVGs still need `#deparment_space` to get 3D departments.
- L1 missing `_8.` group (L1-08 has no 3D block — probably a corridor).
- Facility markers (M10b), pivot-walk decision.

## Checkpoint 27 — 2026-12-12 (Indoor3D single-floor + lighting, v112)

**Headspace:** After reviving Indoor3D, the owner reported it still looked like "stacked fake 3D" and only LG had 3D. Root cause: stale `sasmec-extrusion=real`/`fake` localStorage forced CSS 3D mode; plus Indoor3D stacked all 10 floor planes (layer cake) with high ambient (0.9) flattening shading. Fixed: one-time migration drops legacy prefs; Indoor3D now renders a single floor at a time (no stacking); ambient 0.45 / directional 0.9 / depth 6vmin for real volume. Verified in-browser: single plane visible, 13 pins, no errors, floor switching updates the plane.

**Changes (v112):**
- `main.js`: one-time migration (`sasmec-migrated-v112`) removes legacy `real`/`fake`/`webgl` prefs.
- `main.js`: `__updateI3dFloors` rewritten — single active floor only (no stacked layer cake); called on `showLevel` and `navigate` in indoor3d mode.
- `main.js`: lighting ambient 0.9→0.45, directional 0.6→0.9; depthU 3.6→6.
- `main.js`: initial plane visibility defaults to active floor (G when none selected).
- `index.html` / `debug.js`: cache-bust + APP_VERSION v111 → v112.

**Still open:**
- Real-device visual check of the improved 3D look.
- L1 (and L2–L9) department extrusion: L1 has `#deparment_space` but uses different group id naming (`UNKNOWN`, `_13._Klinik_Dietetik`) vs G's `^_(\d+)\.` — needs per-floor gid mapping + per-floor viewBox scaling. Deferred.
- Facility markers (M10b), L2–L9 SVGs, pivot-walk decision.

## Checkpoint 26 — 2026-12-12 (Indoor3D revived: Three.js, flat default, user-toggleable)

**Headspace:** Owner approved reviving Indoor3D after the real-device v108–v110 check passed. "Using Three.js yes; default flat SVG; user can toggle." We applied the two traced fixes plus made indoor3d a first-class persisted toggle option. Verified in-browser: default flat, toggle → indoor3d renders 13 meshes + 13 pins, no console errors, toggle persists to localStorage, toggle back to flat works.

**Changes (v111):**
- `main.js`: `cls-7` → `cls-6` (4 sites) — departments now render.
- `main.js`: pivot restructure — added `root` group (screen-space pan), `outer` = rotation pivot at floor center (no `applyEuler` on position), `content` = lift+scale+geometry; `applyView()` rewritten.
- `main.js`: toggle defaults — overall default `fake` → `flat`; 3D fallback `fake` → `indoor3d`; indoor3d now persisted to `sasmec-extrusion` (was removed); stored-pref restore includes indoor3d.
- `index.html` / `debug.js`: cache-bust + APP_VERSION v110 → v111.

**Still open (owner):**
- Real-device visual check of the centered pivot on Android Chrome + desktop (browser can't verify rendering visually).
- Facility markers (M10b) blocked on icons + floor inventory.
- L2–L9 floor SVGs (8 remaining) — Indoor3D only shows G for now.
- Pivot-walk decision still pending.

## Checkpoint 25 — 2026-12-08 (isolated WebGL 3D prototype, `exp/sasmec-3d-proto/`, parked)

**Headspace:** After the Mappedin research, the owner asked "what if we implement that?" — i.e., move the SASMEC map to a real WebGL renderer. Rather than rewrite main code, we built a throwaway prototype in a sibling folder to find out whether the approach is viable and where the parked Indoor3D (M9p) actually broke. The answer: it's viable, and Indoor3D was broken in two specific, fixable ways. Prototype is parked (not merged); main code untouched.

**What the prototype proved (`exp/sasmec-3d-proto/`, 3 files, Three.js 0.160.0 via import map, no build step):**
- Floor G renders as extruded departments: 13 meshes, 13 depts, 13 projected HTML pins.
- Camera bridge reuses the v110 gesture feel: left-drag pan, right-drag orbit (RZ free spin + RX tilt), wheel zoom, context-menu suppression.
- Pin tap highlights both pin and mesh; no console errors.
- Served from repo root; fetches `../sasmec/map/img/floors/SVG/LG.svg` at runtime.

**Two bugs found in the parked Indoor3D (`initIndoor3D`, `main.js`):**
33. Department selector mismatch: indoor3d queries `path.cls-7, rect.cls-7, polygon.cls-7`, but G's department fills use `cls-6` (and `cls-1` for outlines). Result: zero extruded meshes, so Indoor3D never actually rendered departments — explaining the "floor tap not working" park. Fix: change `cls-7` → `cls-6` (4 sites: lines 426, 601, 1001, 1060).
34. Off-center pivot: camera aimed at screen center `(W/2,H/2,0)` while floor geometry sat at world origin `(0,0)` → floor rendered at bottom-left and rotated around that point. Plus the lift (`translateZ(-15vmin)`) was baked into `outer.position` via `.applyEuler`, moving the pivot with it. Fix: camera looks at origin; separate `root` (pan, screen space) / `outer` (rotation pivot at floor center) / `content` (lift + scale + geometry); pan applied after rotation so it can't move the pivot. Matches CSS transform order `translate(pan) rotate(...) translateZ(...)`.

**Decision:** prototype parked, not merged. Main code untouched. The two fixes above are cheap and could revive Indoor3D behind `?extrusion=indoor3d` if desired, but that's a separate call. The prototype stays as a reference implementation.

**Still open (owner):**
- Real-device verification of v108–v110 (left-drag pan, right-drag orbit, tap-after-drag) on Android Chrome + desktop.
- Facility markers (M10b) blocked on custom icons + floor inventory.
- L2–L9 floor SVGs (8 remaining).
- Pivot-walk decision still pending.
- Notion TODO mirror unavailable (no MCP resources).

## Checkpoint 24 — 2026-12-08 (floor list wired + desktop drag remapped, `v108`–`v110`)

**Headspace:** Fast, direct interaction-tuning session. The owner compared the map to familiar map gestures and corrected the orbit when the first right-drag implementation exposed the underside. Next-you: when changing an input gesture, preserve the exact transform behavior they already approved; “orbit” is not permission to change axes. Also, when a small, obvious broken affordance is diagnosed during an active fix flow, don't stop at explaining it and make the owner ask why it wasn't wired.

**What shipped (local, uncommitted):**
- `v108`: sidebar groups by Ground Floor G, then L1–L9; A–Z remains. L1 list entries are anchors wired to their existing location sheets. Clickable G/L1 labels are dark; unwired L2–L9 labels are muted. L2–L9 stay non-clickable until their floor maps/details are wired.
- `v109`: desktop left-drag pans; right-drag orbits. Pointer capture starts after movement so dragging can continue outside `.main`; `pointerleave` no longer ends a held gesture. Touch behavior is unchanged.
- `v110`: corrected right-drag to use the **same old left-drag orbit math**: `pendingRZ = baseRZ - dx * 0.30` and `pendingRX = clamp(baseRX - dy * 0.30, 10, 85)`. It no longer uses the alternate `RY` yaw branch that showed the map from underneath.
- Local server returned HTTP 200. Browser simulation: left-drag +80/+30 → pan +80/+30; drag continued after `pointerleave`, the synthetic drag-click was blocked, and a following floor tap still selected. Right-drag −100/+20 → `rz -45°→-15°`, `rx 70°→64°`, `ry` stayed 0; context menu was suppressed. Synthetic one-finger orbit and pinch pan/zoom remained active. Browser console had no errors.
- No Vercel deployment ID; nothing committed or pushed. Branch `beta` still points at `fd9498a` (`v107`). `node --check` was attempted but Node.js is not installed here; browser parsing/runtime checks passed.

**Bugs + lessons:**
28. Sidebar showed inherited “Nourish & Refresh” category headers and no useful floor grouping. Cause: Codrops category CSS remained while SASMEC data has generic/null categories. Replaced with floor headings and level ordering. Lesson: don't reuse demo category metadata as the SASMEC directory structure.
29. L1 location names did nothing. Cause: their rows were `<span>` elements while the click-handler collection only selects `<a class="list__link">`. Converted the 13 wired L1 rows to anchors. Lesson: when a floor gains pins/sheets, wire its list markup too; verify the event selector matches the actual elements.
30. Clickable G/L1 names looked grey while non-clickable L2–L9 looked dark. Cause: global anchor color versus inherited body text on spans. Styled by interaction role instead of relying on the global tag default.
31. Right-drag showed the map from the wrong angle/underneath. Cause: the first remap sent right-drag to an alternate `RY` yaw path instead of moving the old left-drag behavior. Restored the original `RZ` free-spin + `RX` tilt math on right-drag. Lesson: for a button remap, change the input mapping—not the approved transform equations; verify the `rz/rx/ry` triple.
32. A held drag could stop at the edge of `.main`. Cause: `pointerleave` ended the gesture and the pointer wasn't captured. Capture after the 2px drag threshold and finish on `pointerup`/`pointercancel`.

**Open threads (owner):**
- Verify `v110` on a real desktop: left-drag pans, right-button hold + drag gives the familiar old orbit, context menu stays suppressed, and tap/click still works after a drag. Browser simulation is not real-device proof.
- Hard-refresh the new asset URLs after these uncommitted changes are made available; current code is not deployed.
- Real Android touch verification remains pending; pinch/one-finger tests in this session were synthetic.
- SASMEC pivot decision, missing L2–L9 SVGs/facility inventory, and parked Indoor3D floor-tap remain open as recorded below.
- Notion TODO mirror unavailable (no MCP resources); the active SASMEC plan has no checkbox items to mirror.

## Checkpoint 23 — 2026-12-08 (facility marker behavior approved; next feature scoped)

**Headspace:** The owner chose linked Lift/Escalator interactions after discussing what happens when an icon is tapped, then asked to include Toilets in the next plan. Capture the agreed interaction as project history and an actionable roadmap; don't implement markers until their custom artwork and floor inventory arrive.

**Decision recorded:** `exp/sasmec/PLAN.md` M10b is now approved for linked Lift/Escalator groups with sheets, served-floor pills, and group highlighting in overview. Toilet icons (all-gender/both-gender, men's, women's) are independent per floor. Illustrator contract uses a `facilities` group outside `department space`, no `_N.` IDs, and floor-prefixed DOM IDs on inline. Full working plan: `C:\Users\PC CUSTOM\.opencode\plan\sasmec-facility-icons-plan.md`.

**Next inputs / open threads (owner):**
- Supply the custom SVG/AI icons and an inventory of floor instances, lift/escalator served floors, and escalator endpoints/direction.
- G and L1 SVGs are present; L2–L9 SVGs are still needed before those levels can receive markers.
- Implement/test after assets arrive; keep Indoor3D parked and protect department pins/highlights.

## Checkpoint 22 — 2026-12-08 (left-drag rotation direction clarified and pushed, `v107`)

**Headspace:** The owner was clear about the outcome: holding and dragging left must make the map itself turn left, on both touch and desktop. I first explained the angle/camera distinction and briefly tested the wrong sign, then reverted it; after the owner clarified they wanted the observed wrong turn fixed, I changed the sign and pushed. Next-you: honor the visible behavior they describe; don't argue from the angle sign alone. Their real-device check outranks our synthetic state measurement.

**What shipped (pushed `beta`):**
- `fd9498a` `v107`: changed horizontal free-spin mapping to `pendingRZ = baseRZ - dx * 0.30`; cache-busted `main.js` and `debug.js`.
- Local browser loaded `main.js?v=107`; a synthetic 100px left drag changed `rz` from `-45deg` to `-15deg`. This verifies the handler and asset, **not** the perceived direction on a real phone/PC. No Vercel deployment ID captured.
- Branch is `beta`, pushed to `origin/beta`; clean at `fd9498a` before this note.

**Bugs + lessons:**
27. Left-drag rotation was perceived to turn the map right on both mobile and PC. Cause was the horizontal drag-to-`rz` sign not matching the owner's expected visible motion. Changed from `baseRZ + dx * 0.30` to `baseRZ - dx * 0.30`. Lesson: do not infer perceived direction from angle math alone; verify the exact gesture against the map on the owner's real devices.

**Open threads (owner):**
- Hard-refresh `v107` on real Android Chrome and PC; confirm a held leftward drag visibly turns the map left and that click/tap after dragging still works.
- Pivot/spin walk from Checkpoint 21 remains open (stack depth offset `translateZ(-15vmin)`).
- L2–L9 SVGs still waiting; Indoor3D floor-tap remains parked (`v97`).
- Notion TODO mirror could not be queried in this session (no MCP resources/tools available); active checklist sweep found no checkboxes in `exp/sasmec/PLAN.md`.

## Checkpoint 21 — 2026-12-08 (flat L1 done + drag/pan/pivot investigation — parked at `v106`, pivot still open)

**Headspace:** Long, screenshot-driven session. Owner tests on desktop with real drags and asks "why" before "fix it". Each report was a real bug, but several were my own debug tools lying (bbox centers, window-vs-main center). Next-you: measure with `getBoundingClientRect` on the real art (`svg`, `g[id^="_N."]`), never on the level box, and never trust a marker until it matches what the owner sees.

**What shipped (pushed `beta`):**
- `50b40bb` L1 floor wired (13 pins, sheets, deep links).
- `012ad2e` `v100` all-level px pin placement (`initSvgLayerPins` loops `mallLevels`).
- `5a11de6` `v101` unique mask ids (`mask-G`, `mask-L1`).
- `d3ebf40` `v102` drag direction fix (RZ/RY `+dx`).
- `fabd26c`, `80b11de`, `1e04cf4` `v103–v105` `?debug=pivot` (red = `.mall` center, blue = levels bbox, labelled not-pivot).
- `b4530cb` `v106` middle/Ctrl pan in screen space (`translate` first in `rebuildTx`); verified +200px drag → +213px art x.
- `e8d2717` `v107` step 2 (center art in level box) → **reverted** by `e051f75` per owner ("rollback to step one, something broke"). Live state = `b4530cb` layout.

**Bugs + lessons:**
21. Drag direction inverted (`RZ = baseRZ - dx`). Symptom: left drag went right. Cause: sign. Lesson: check drag sign with a synthetic `pointermove` before claiming a fix (`-100 → -75`, `+100 → -15`).
22. Pivot debug used `window` center (`50%` of viewport) while the map lives in `.main` (starts at the 300px sidebar). Lesson: the pivot is `.mall` center; measure it from `getBoundingClientRect` of `.mall`, not from `innerWidth/2`.
23. Pan applied inside the rotated frame (`translate` after `rotateX/Z`), so a horizontal drag moved the floor diagonally. Fixed `v106` by moving `translate` first. Lesson: in a CSS transform list, the rightmost function runs first; screen-space moves go leftmost.
24. Art top-left aligned in a 96×64vmin box that overflows (art ≈116vmin tall). Rotation pivot = box center, so the art sits ~200px off pivot and orbits when spun. Step 2 attempted to centre the art (`--art-h`, `top:calc((64vmin - var(--art-h))/2)`, pins offset by the same shift). Result: pins stayed right, but the surroundings footprint gap changed and the owner reverted. Lesson: layout changes to the base floor ripple into the surroundings alignment and every pin; get the go and verify the footprint visually first.
25. Measured the "level-current" view as if it were the overview. `.level--current` has `rotate3d(20deg)` + `translateZ(15vmin)`, so projections differ between the floor and the surroundings. Lesson: compare alignment only in the view where both layers share a transform (overview).
26. Remaining pivot walk is by design: the stack has `translateZ(-15vmin)` so the G plate sits ~170px below the pivot at rest. Fix needs re-basing the stack. Not done.

**Open threads (owner):**
- Pivot / spin: decide whether the pivot should sit on the G plate (remove the `-15vmin` depth offset and re-base the stack `translateZ` values) or on the stack's middle (current). Needs go.
- L2–L9 SVGs still waiting (dept ids `_N.`, `mask-Lx`, viewBox per floor). Pins auto-place via `initSvgLayerPins` loop.
- Indoor3D floor tap parked (`v97`), explicit `?extrusion=indoor3d` only.
- Push state: all above is on `origin/beta` (`e051f75`). No uncommitted work from this session besides this note.

## Checkpoint 20 — 2026-12-08 (L1 pathway — each level different VOID, mask id collision, `v101`)

**Owner report:** Raw `L1.svg` corridors (white pathway) vs in-page L1 corridors different.

**Root cause:** Both inlined floors had `<mask id="mask">` + `.cls-4{mask:url(#mask)}`. DOM ids must be unique — when `level--1` (LG, `964.39×1168.69`) and `level--2` (L1, `946.27×1168.43`) are together, L1’s `url(#mask)` resolved to the **first** mask in the document (LG’s `VOID` with its own corridor cutouts), so L1 was cut with LG’s voids.

**What shipped (`beta` `012ad2e`→`5a11de6`, `v100`→`v101`):**
- Made masks unique per floor: `mask-G` / `mask-L1` and `url(#mask-G)` / `url(#mask-L1)` in both `SVG/LG.svg`, `SVG/L1.svg` and the inlined copies in `index.html`. No other ids needed.
- Verified raw vs in-page now match (white corridors at same X).

**Note:** Each level has a **different** `VOID` / `pathway` (different corridor geometry). Keep the mask (and any future filter/clip) ids unique per level when adding `L2..L9`.

## Checkpoint 19 — 2026-12-08 (L1 pin drift — same viewBox-px fix as LG, `v99`→`v100`)

**Owner report:** LG marker centered, L1 marker offset (yellow at bottom, pin in middle, red arrow). Same drift LG had earlier.

**Root cause:** `initSvgLayerPins` only handled `level--1` (G). It used `scale = sw/vw` px placement (`px = (cx - vb.x)*scale`) so the SVG filling the `96vmin` level stays aligned. L1 pins were still the static `left:51.05%` percentages from the inject — `%` is `%` of the `64vmin` level, not `%` of the SVG’s `118vmin` rendered height, so `L1-11` shape center `(1077,669)` vs pin tip `(860,507)` delta `217px`.

**What shipped (`beta` `50b40bb`→`012ad2e`, `v99`→`v100`):**
- Generalized `initSvgLayerPins` to loop `mallLevels` (G/L1..L9), each with its own `viewBox`/`sw`, `floor = LEVEL_TO_FLOOR[idx+1]`, `gid = floor + '-' + n`, same centroid logic (rect center / polygon Shoelace centroid / path `getBBox`), `sw/vw` px placement. `L1-11` (`_11._Klinik_Ent`) now `left:431.5px; top:898.2px` → tip `(1074,665)` vs shape `(1077,669)` delta `3px`.
- `LG.svg` (`964.39×1168.69`) + `L1.svg` (`946.27×1168.43`) inlined, `G-01..13` + `L1-01..13` pins + `content__item` sheets, `highlightDept`/`previewDept` already `FLOOR_TO_LEVEL` generalized, deep links `?floor=G/L1` + `#L1-11` verified yellow + sheet.

**Verified (`127.0.0.1:5501` Five Server + `127.0.0.1:8001`):**
- `L1-11` pin and yellow now coincide (delta 3px) on both servers, `G-02`/`G-11` still centered. `?floor=L1` 13 pins, `?floor=L1#L1-11` yellow + sheet, `?debug` chip `lvl 2`.
- Live `beta-unija-map.vercel.app` at `50b40bb` already had `51.05%/85.80%` HTML but needed hard refresh; `012ad2e` now serves px pins.

**Lesson:** Pins are viewBox-px, not level-%. The LG fix (`scale = svg width / viewBox width`) must apply to every floor; adding a floor without extending the loop reintroduces the drift.

## Checkpoint 18 — 2026-12-06 (indoor3d B: single renderer, parked — `?v=85`→`v97`)

**Owner ask:** do B (one source, one renderer) with detailed maintenance, then iterate on indoor3d.

**What shipped (on `beta` @ `73bcdfa`, uncommitted, `?v=85`→`v97`):**
- `?extrusion=indoor3d` rewritten as single renderer (Indoor3D paper): `Three` `ExtrudeGeometry` per dept (side `#1e5c61` / top `#9ddce0`, yellow select `#ffeb3b/#fbc02d`), floor = SVG minus depts baked to `CanvasTexture`, pins = HTML `.i3d-pin` projected each frame, camera = `outer` (`XZY` = CSS order) + `content` (pan/scale) via `window.__i3dState` from `rebuildTx`.
- `v86`: fixed mirrored map (`outer.rotation` X/Z sign flip for y-down vs y-up).
- `v87`: stacked L1–L9 template floors (5vmin per level) with 0.35 opacity; `all-levels` button raised via `z-index:20`; `indoor3d` reuses `all-levels` as reset.
- `v88-90`: floor click blocked by canvas/opacity — fixed `pointer-events:none` on canvas, moved raycast to `mainEl`, made `all-levels` visible in `indoor3d` (only that button).
- `v91-92`: pins now obey `isExpanded && selectedLevel` (overview 0 pins, `floor=G` 13 pins); `showLevel` expands immediately in `indoor3d` (no CSS transition), `showAllLevels` clears.
- `v93-95`: L1–L9 floor planes now hide when a floor is selected (`visibleFloors` 10→1) and dept meshes hide similarly; pins match floor. Verified `floor=G` 13/13, overview 0.
- `v96-97`: `all-levels` in `indoor3d` now calls `showAllLevels()` (not just `dblclick`), so it returns to 10-floor overview; floor planes wired for raycast (`hit floorPlanes → showLevel(lvl)`) but **still not working** on device — parked.
- New `MAINTENANCE.md` (one source → one renderer, `_N.` contract, add-floor steps 1-5, verify checklist, recovery `localStorage.removeItem`).
- Stored `indoor3d` no longer becomes default (only `?extrusion=indoor3d` explicit), so blank-page store bug fixed.

**Verified (in-app `127.0.0.1:8001`, not yet phone):**
- `indoor3d` 13 pins, floor texture + depts, 0 errors, drag `rz -45→-90`.
- `indoor3d` without floor: 0 pins, 10 floors visible; with `floor=G`: 13 pins, 1 floor visible.
- `all-levels` in `indoor3d` now returns to 0 pins / 10 floors.

**Still parked / TODO:**
- Floor tap in `indoor3d` (raycast on `floorPlanes`) still not working on your device — left as is. Likely `depthWrite:false` / single-sided plane or `isExpanded` timing. Next debug: make planes `DoubleSide` + `depthWrite:true` and log hits.
- `webgl` prototype remains parked (`real→fake` on narrow). Indoor3D is the mobile path.
- L1–L9 real SVGs still waiting; `MAINTENANCE.md` §4 is the add-floor playbook.
- No commit/push; owner to decide.

## Checkpoint 17 — 2026-12-05 (indoor3d = single renderer: floor + pins + shared camera — `?v=85`, verify on phone)

**Owner ask:** "do B with detailed instruction for me and you."

**What shipped (`?extrusion=indoor3d` only; default stays `fake`):**
- `js/main.js` `initIndoor3D()` rewritten: floor = SVG minus depts as one texture; depts = one `ExtrudeGeometry` each (top/side per mesh, so selection doesn't recolour all); pins = HTML `.i3d-pin` buttons projected from 3D each frame; camera = `outer` group (`XZY` rotation = CSS order) + `content` (pan + scale), fed by `window.__i3dState`.
- `rebuildTx()` writes `window.__i3dState` and calls `__i3dSync` (also after drag end). `highlightDept`/`clearHighlight` call `__i3dSelect`. Pin pointer exclusion includes `.i3d-pin`.
- `css/style.css` `#i3d-pins`, `.i3d-pin` (colours, active stroke). Versions `?v=85`.
- New `MAINTENANCE.md` (one source, one renderer; add-floor steps; verify checklist).

**Verified (in-app browser, `127.0.0.1:8001`):** 13 pins mounted and placed; floor texture + extruded depts render; 0 errors; synthetic drag moved `rz -45 → -90` and pin `left` changed (camera sync live).

**Open / not yet:**
- Phone check pending (`192.168.0.122:8001?extrusion=indoor3d`).
- Scale/zoom vs fake not compared side-by-side yet (fake was in all-levels stack view).
- Hover preview from list not mirrored to 3D. Floors L1–L9 not in 3D (G only).

**Lesson:** the Three material order for `ExtrudeGeometry` is `[caps, sides]`. Swapping it made tops look dark; a typo (`matTop`) once blanked the whole mode.

## Checkpoint 16 — 2026-12-05 (true center pivot — Option A — FIXED, owner-verified, `?v=66`)

**Owner ask:** 3D map pivots at the edge, not the center — why?

**Root cause:** Codrops template left-bias. `.mall { perspective-origin: 0% 50% }` pins the vanishing point to the left edge, and `.surroundings,.levels { left:45% }` shoves the plate right to clear the 300px left sidebar. `transform-origin` itself is still `50% 50%` (element center), but perspective makes the rotation read as edge-hinged. JS `rebuildTx()` just rotates around that center + `translate(pan)` — pivot never moved.

**What shipped (on `beta` @ `73bcdfa`; `?v=66`):**
- `map/css/style.css` — `perspective-origin: 0% 50% → 50% 50%` + `.surroundings,.levels { left:45% → 50% }` (both move same delta, so LG footprint vs `surroundings.svg` stays pixel-aligned; `surroundings__map {left:11.05% top:20.89%}` untouched). Braces `256/256`.
- `map/index.html` — `style.css?v=65→66`, `main.js?v=65→66`, `debug.js?v=65→66`.
- `map/js/debug.js` — `APP_VERSION v65→v66`.

**Verified:** LAN `http://192.168.0.122:8001` serves `200` with `v=66`; CSSOM `perspective-origin 50% 50%` + `left 50%` live. Owner-verified on device: pivot now at plate center, orbit feels centered in `.main` (sidebar open = center of map area, hidden = center of full width).

**Open threads / TODO (owner):**
- M7 L1–L9 SVGs; M10 Sheet sync, search/a11y, CHANGELOG + README.
- No commit or push; owner decides.

## Checkpoint 7 — 2026-12-05 (minimizable info sheet — FIXED, owner-verified on Android, `?v=24`)

**Owner ask:** minimize the location sheet without losing the selection — minimized shows the name header only.

**What shipped (UNCOMMITTED on `beta` @ `c9734d3`; `?v=10`):**
- `map/index.html` — chevron button (`content__minimize`, reuses `icon-angle-down/up`) beside ×, hidden until open.
- `map/css/style.css` — `.content--min`: sheet shrinks to 84px strip (px-sized, not em — mobile font inflation must not collapse it; title ellipsis + `text-size-adjust:100%` + zero bottom padding), details `display:none`, 0.4s height transition. Narrow screens (≤65.625em) get 112px — desktop 84px approved, phone titles needed the headroom. Not a positioning change — slide math untouched.
- `map/js/main.js` — `toggleMinimize(force)`; minimize keeps pin/highlight/list/URL, un-shrinks map (`mall--content-open` off); expand restores. `openContent` auto-expands on new selection; `closeContentArea` resets min state + chevron. Title-strip tap toggles (title-rect check, details text stays selectable); chevron button toggles; × still full-closes.
- `map/js/debug.js` `APP_VERSION v10`.

**Verified (in-app browser, temp `127.0.0.1:8125`, LAN `:8000` left running):**
- Minimize → strip (details `none`, title 827px), pin active, 1 selected, URL keeps `#G-04`, map full-size.
- Title tap → expanded, details back, selection intact.
- Minimized + tap G-06 list link → auto-expand on G-06, URL `#G-06`.
- × → full clear (current null, hash cleared, floor kept, 0 selected/pins).
- Follow-up: owner reported mobile strip too short → px sizing + 112px narrow-screen rule (`?v=11`); desktop stays 84px (media query scoped, verified `matchMedia` false on wide viewport). Long names wrap to 2 lines in the strip on narrow screens (`-webkit-line-clamp: 2`, `?v=12`); desktop keeps 1-line ellipsis. Owner: still cut — but `?debugpage` showed v10, which turned out to be CORRECT (APP_VERSION was never bumped past v10 while CSS went to v13: split-brain versioning, my fault). Moved to content-sized strip: `height:auto` + `min-height` (84 desktop / 96 narrow), full wrap no clamp, title left-aligned on mobile incl. expanded mode, `.content--min .content__item{height:auto}` hardening (`?v=13`). Minimize snaps instead of sliding (CSS can't animate to auto).
- `node --check` clean both files; 0 console errors.
- `?v=14`: unified version everywhere (CSS link, both scripts, `APP_VERSION`) — debug number now identifies the whole deploy. `?debugpage` snapshot gains `minSheet` (`css` loaded file, `narrowMQ`, viewport width, title computed whiteSpace/display/align/height/clip, strip height/min-height/min flag) so the phone reports which rule drops instead of guessing from pixels.
- Verified narrow behavior in test browser (1000px viewport, MQ matches): minimized G-11 strip settles at 96px, title `whiteSpace normal / display block / textAlign left`, no clip flags, 0 errors. (First read showed 350px — mid-transition artifact of the 0.4s height slide; settled value is correct.)
- `?v=16`: sidestep — dedicated `#minibar` fixed bottom strip (normal flow, outside the 3D sheet). Narrow screens: minimize hides the transformed sheet entirely and shows the minibar with the full name (copies title color); ▲/name-tap expands, × full-closes. Desktop keeps the shrinking strip. Verified narrow: minibar 62px with full "Klinik Obstetrik & Ginekologi", sheet `display:none`, ▲ restores, × clears to `?floor=G`; 0 errors.
- `?v=17`: expanded sheet follows the minibar contract on narrow screens — title clears the buttons with px padding (116px wasn't enough: buttons are 2em×2em ≈64px each + offsets ≈102px intrusion, worse with inflation) plus buttons slimmed to minibar size (`font-size:1.2em`). Verified narrow: longest G-12 title clears ▼ by +20px (was −25px), 0 errors. Desktop untouched.
- `?v=18`: smoother minimize — minibar slides up + fades in (`minibarIn` 0.35s, `prefers-reduced-motion` respected); sheet fades out over 0.25s before hiding. Rapid toggle guarded (pending fade cancelled; re-open path can never strand the sheet invisible). Verified narrow: animation runs on appear, rapid minimize→expand restores sheet fully opaque, settled state = minibar 62px + sheet hidden, 0 errors.
- `?v=19`: smoother expand — minibar slides back down + fades (`minibarOut` 0.3s, placed after entrance rule so equal-specificity later-wins; ordering bug caught live: entrance was replaying instead). Rapid re-minimize mid-exit and × mid-exit both tidy the leaving state. Verified narrow: min↓→▲→▼ chaos ends minimized with full name, × clears to `?floor=G`, 0 errors.
- `?v=21`: all buttons rounded globally (`.boxbutton{border-radius:12px}` — mall nav, search, sheet, minibar, desktop + mobile). Verified: 9/9 buttons compute 12px, 0 errors.
- `?v=22`: sheet buttons breathing room — × 12px from screen edge, ▼ 8px left of × (global base rule, both states). Verified narrow: 12px edge, ~9px gap, longest title clears ▼ (+7px, was −25px), 0 errors.
- `?v=23`: minibar goes global — desktop minimized uses the bar too (shrinking strip retired: its buttons dangled above short strips). One minimize path, no width branches. Verified: minibar in/out animations, expand/close/rapid-toggle, rounded buttons, 0 errors.
- `?v=24`: minibar respects the desktop sidebar — ends at its 300px panel instead of sliding under it (that buried the ▲/× on wide screens); narrow keeps full width. Verified narrow: full-width bar, buttons visible, 0 errors.
- Owner verification 2026-12-05: minibar + smooth expand + button clearance all good on Android ("good enough"). M9c closed.

**Open threads / TODO (owner):**
- Owner verified on Android 2026-12-05: minibar shows full names, expanded title clears buttons, both directions glide ("good enough"), rapid taps safe. M9c closed.
- M7 L1–L9 SVGs; M10 Sheet sync, search/a11y, CHANGELOG + README.
- No commit or push; owner decides.

## Checkpoint 8 — 2026-12-05 (desktop sidebar LEFT + collapse toggle — FIXED, owner-verified on desktop, `?v=44`)

- `?v=32`: no scrollbars or clipping while the sidebar is hidden — the off-canvas panel was creating page overflow, which grew the scrollbars and pushed the edge toggle under them. Wide screens now set `overflow:hidden` on body while hidden (and keep `.main` at full width). Verified: usable width = window width (1119 = 1119), toggle right edge at viewport edge, 0 errors.
- `?v=33`: sidebar moved LEFT (`.spaces-list`/`.search`/`.main`/toggle/minibar all mirrored; scene composition preserved — everything lives in `.main`, which just shifts). Chevron directions flipped (◀ collapse / ▶ expand); mobile drawer now slides from the left; wide-desktop visual left to owner.
- `?v=34`: nav cluster off the corner — `.mallnav{top:12px;right:12px}` (narrow keeps `top:4em`). Verified: 12px right gap, mobile top offset intact, 0 errors.
- `?v=35`: side buttons follow the sidebar left on small screens (search at left, nav trio at 12px; sheet + minibar buttons stay right). Verified narrow: buttons inside viewport, sheet × still right, 0 errors.
- `?v=36`: true left rail on small screens — search at 12,12 + nav stack at top:88 (12px gaps, equal widths), header shifted right to clear the button. Verified: no overlaps, header starts exactly where the button ends, 0 errors.
- `?v=37`: left rail on all screens — mallnav trio parks top-left of the map (right of the sidebar); hidden-state glide verified, 0 errors.
- `?v=38`: rail parks below the header on all screens (measured header 82px tall → rail top:96px, one value everywhere; move-right-on-hide deleted). Verified narrow: 14px air, hidden state keeps it left, 0 errors.
- `?v=39`: hamburger toggle — CSS-drawn ☰ replaces the collapsed chevron (‹ stays for expanded); on small screens it replaces the magnifier in the same slot and toggles the panel both ways. Verified: top-left 12,12, icon swap, open→aria true→close, magnifier gone, 0 errors. REVERTED per owner (see v40).
- `?v=40`: reverted the hamburger (owner asked rollback) — magnifier back on mobile, chevron toggle desktop-only. Verified: hamb markup gone, toggle hidden on narrow, magnifier 12,12 opens panel, 0 errors.
- `?v=41`: toggle docks top (y96, same row as rail) instead of mid-screen; open at panel edge (x228), hidden glides to screen edge; rail vacates left when hidden (restored rule). Verified narrow unaffected + CSSOM rules, 0 errors; wide row layout left to owner.
- `?v=42`: one left column on desktop — sidebar toggle on top (x312), nav trio below it (y172); hidden state keeps toggle screen-edge + rail right (both verified paths). Verified narrow rail untouched + CSSOM rules, 0 errors; wide column left to owner.
- `?v=43`: rail no longer jumps right on hide — that dodge rule was a leftover from when rail and toggle shared a row; stacked vertically now, so it stays left in both states. Verified narrow + CSSOM, 0 errors.
- `?v=44`: hidden toggle aligned to the rail (left:0→12px; open state was already 312=rail). Verified rule in served CSSOM, 0 errors; wide visual left to owner.
- `?v=31`: zoom removed — with the sidebar hidden the scene keeps its normal size; `.main` still spans the full screen (no black bar / hard edge). The freed space on the right is empty again, not cut off. Braces balanced, LAN serves 200.
- `?v=30`: root cause of the hard edge was `.main { width: calc(100vw - 300px); overflow: hidden }` — the scene was clipped at the sidebar line. With the sidebar hidden, `.main` now spans `100vw` (wide screens only). Verified on a settled read (after a 1.5s wait, not mid-slide): `.main` 1119px = viewport, 0 errors.

**Owner ask:** how to hide the sidebar on desktop (template had no toggle).

**What shipped (UNCOMMITTED on `beta` @ `c9734d3`; `?v=25`):**
- `map/index.html` — `#sidebar-toggle` chevron button (reuses `boxbutton` + `icon-angle-down`, rotates ▶/◀ by state).
- `map/css/style.css` — panel + search slide off-canvas (`translateX(100%)`, 0.4s); toggle parks at sidebar edge / screen edge; minibar stretches full width while hidden; toggle hidden on narrow screens (mobile keeps its own flow).
- `map/js/main.js` — `body.sidebar-hidden` toggle + aria-label/expanded sync.
- Debugging note: transform probes kept reading identity — caused by my own 0.4s transition (every read landed mid-flight); with `transition:none` the rule applies instantly (`matrix(...,1000,0)`). Not a code bug; probe transforms with transitions disabled.

**Verified:** toggle exists but hidden on narrow (mobile flow untouched); class + aria toggle both ways; transform applies; 0 console errors. Wide-desktop slide itself not renderable in this rig (1000px viewport) — owner to confirm visually.
- `?v=26`: recenter on hide — `.levels`/`.surroundings` `left:45%→50%` (+0.4s transition). Verified narrow: settled `left:498.5px` (≈50%), floor visual center 485/1000 (was ~437, perspective tolerance ±15px); mid-transition reads kept masquerading as final values — always verify transforms after a real delay.
- `?v=27`: fill the freed space — `.mall` scales 1.28x about viewport center when the panel hides (recentering alone only shifts ~50px; the void is 300px), combined with the content-open shrink when a sheet is open. Verified narrow: mall matrix reaches 1.28, floor widens, sidebar translates off; 0 errors. (Two red herrings debunked: mid-transition reads kept masquerading as final values; one full-page screenshot caught the panel mid-slide.)
- `?v=28`: fill factor 1.28→1.45 (1.28 undershot: 1130px viewport needs ~1.36). Verified narrow: floor right edge reaches viewport edge (1000/1000), center 480/1000, 0 errors. Mid-transition screenshots keep catching half-slid states — only settled reads count.
- `?v=29`: fill about the LEFT edge (`transform-origin:0 50%`, 1.4x, wide-screens-only) — center-origin wasted half the growth off the left; recenter retired (it fought left-scaling). Verified via CSSOM (both rules parsed with origin) + live simulation of the exact declarations: floor 55–820 → 76–1148 at 1000px viewport (left pinned, right fills); 0 errors.

**Owner verification 2026-12-05 (desktop):** left sidebar approved; collapse toggle + one-column rail verified open and hidden; full-width map on hide with no scrollbars, clipping, or leftover void (zoom experiment landed and was then removed per owner — normal size kept). M9d closed.

## Checkpoint 9 — 2026-12-05 (sidebar name/ID overlap — FIXED, owner-verified on Android, `?v=45`)

**Owner report (Android, screenshot):** long location names run under their floor/ID badge — e.g. `G-03 Pejabat Pengarah & Pentadbiran`, `G-11`, `G-12` overlap `G / G-03`.

**Root cause:** `.list__item::after` (the `G / G-03` badge) was `position:absolute; top:0; right:0` floating over the row, while `.list__link` reserved only `0.5em` right padding. Any name wider than ~200px slid under the badge. Bonus mismatch: `line-height:1` on the row vs `line-height:3` on the badge.

**What shipped (UNCOMMITTED on `beta` @ `c9734d3`; `?v=45`):**
- `map/css/style.css` — `.list__item` is now a flex row (`space-between`, `align-items:flex-start`, 8px gap); badge is a static right column (`position:static`, `flex-shrink:0`, `white-space:nowrap`); name link is `flex:1` + `min-width:0` so long names wrap to 2 lines instead of sliding under the ID. Global rule — desktop 300px sidebar had the same bug. `List.js` search untouched (`valueNames` still reads the link text).
- `map/index.html` — `?v=44` → `?v=45` (css + both scripts); `map/js/debug.js` `APP_VERSION v45`.

**Verified:** `node --check` clean both JS; LAN `:8001` serves index + css 200 with the new rule in the served CSSOM. Owner verified on Android 2026-12-05: `G-03`/`G-11`/`G-12` clear of their IDs — "good". M9e closed.

**Open threads / TODO (owner):**
- M7 L1–L9 SVGs; M10 Sheet sync, search/a11y, CHANGELOG + README.
- No commit or push; owner decides.

## Checkpoint 10 — 2026-12-05 (unified info component + narrow flat rows — FIXED, owner-verified mobile + desktop, `?v=54`)

**Owner asks (series):** why do the floor ▲/▼ lock when a sheet is open (deliberate template lock — explained, kept); sheet buttons flush to the top edge (`?v=46`); why expanded vs minimized are different divs (minibar swap era); unify on the collapsed bar so it expands in place; buttons hidden off-screen with sidebar open (desktop); narrow title/meta/desc alignment iterations; "centered in its own div" (Inspect).

**What shipped (UNCOMMITTED on `beta` @ `c9734d3`; `?v=46`→`?v=54`):**
- `?v=46`: sheet buttons drop 12px (`top:calc(-100%+12px)`) — mirrors the 12px right gap. Title-tap toggle is deliberate M9c (big touch target; details text stays selectable) — explained, kept.
- `?v=47`: unified bar — `.content--open` docks the sheet as a fixed bottom strip (left:300px desktop, full-width narrow/sidebar-hidden); entrance `barIn` slide+fade, close `--closing` fade + `finishClose` (240ms, mid-close tap reopens cleanly); `toggleMinimize` measures details height (no magic numbers, rapid-toggle safe); `#minibar` markup/CSS/JS deleted; per-space panels, highlight, deep links, hover-preview untouched. Title/meta/buttons share one flex row.
- `?v=48`: `width:auto` on the open bar — base `width:100%` + `left:300px` + `right:0` over-constrained the fixed box, rendering the bar 300px too wide and pushing both buttons off-screen on desktop (narrow `left:0` masked it). Reproduced live (closeBtn x=1343 on vw=1119), re-measured inside after fix.
- Narrow alignment arc (`?v=49`–`?v=52`): v49 all-left; v50 details-center + title tightened (0.75em→0.2em); v51 meta left; v52 desc gets its OWN direct rule — `.content__desc{text-align:left}` beats anything inherited, which is why v50/v51 never moved it. Lesson: grep the target element's own rules before claiming an inherited fix works.
- `?v=53`: narrow-only flat rows — `display:contents` dissolves item + details under `.content--open`, title/meta/desc/buttons become direct grid rows (slim header, desc below), all left-edged. Desktop keeps nested flex (concentric, measured). `minParts()` animates details-box on desktop, meta+desc rows on narrow.
- `?v=54`: narrow desc back to centered (title/meta left) — owner's call after A/B; centered-vs-left offset (~48px, buttons steal row space) accepted.

**Verified:** `node --check` clean throughout; desktop open→min→expand→close + bar geometry measured live (in-app browser, wide); in-app narrow MQ confirmed `left:0` + grid placements parse. Owner-verified: desktop buttons on-screen + full 5-step cycle; mobile rows line up; final "all good for mobile and desktop".

**Open threads / TODO (owner):**
- M7 L1–L9 SVGs; M10 Sheet sync, search/a11y, CHANGELOG + README.
- No commit or push; owner decides.

## Checkpoint 11 — 2026-12-05 (pan everywhere + surroundings art swap & footprint alignment — FIXED, owner-verified, `?v=58`)

**Owner asks:** floor rotates but can't pan (new gesture); pan jerky + detaches from road layer (two bugs, one cause); where to put the Illustrator roads export; align LG footprint with surroundings.

**What shipped (UNCOMMITTED on `beta` @ `c9734d3`; `?v=55`→`?v=58`):**
- `?v=55` pan: two-finger drag → `panX/panY` (clamped ±40% min screen dim); desktop middle-drag + Ctrl+drag (autoscroll suppressed); single-finger orbit, wheel zoom, right/Shift yaw untouched; double-tap/click reset zeroes pan. Synthetic-verify: +50/+40 midpoint → `translate(50px,40px)`, rotation frozen; pinch still zooms; reset clean.
- `?v=56` pan smoothing: pan was rebuilding the scene transform synchronously per pointermove (layout thrash = jerk). Now gestures only set `pendingPan/pendingScale`; one rebuild per frame via the existing `scheduleApply` rAF (rotation path unchanged — conditional logic, no extra rebuilds when idle).
- `?v=57` detach fix: `.levels` carries a 0.3s transform transition (expand/stack fly-ins) while `.surroundings` has none — every pan frame the floor trailed 0.3s behind the instant roads. `.main.is-dragging .levels { transition: none }` suspends it mid-gesture only (verified 0.3s→0s→0.3s live); fly-ins happen on tap, unaffected.
- Surroundings swap: owner exported over `map/img/surroundings.svg` (same artboard `0 0 1817.44 2023.11` — drop-in, `?v=58` on the img URL for cache).
- `?v=58` footprint alignment: same layer, same units, same shape translated (+268.92,+52.85 units; minor 1-corner drafting drift flagged to owner). Image pinned to plate scale (181.07vmin wide) + translated origin (`left:11.05%`, `top:20.89%`) so both footprints share screen pixels at any zoom/pan/sidebar/width. Verified rendering in stack view; owner-confirmed fit.

**Verified:** `node --check` clean throughout; owner-verified pan feel + glued layers on phone, desktop bar unchanged, surroundings fit "all good".

**Open threads / TODO (owner):**
- M7 L1–L9 SVGs; M10 Sheet sync, search/a11y, CHANGELOG + README.
- No commit or push; owner decides.

## Checkpoint 12 — 2026-12-05 (free 360° spin — FIXED, owner-verified mobile + desktop, `?v=59`)

**Owner ask:** why can't the floor rotate a full 360 (inherited `rz` clamp −85°…+25°, template guardrail — explained, owner picked full-free over widen-or-keep).

**What shipped (UNCOMMITTED on `beta` @ `c9734d3`; `?v=59`):**
- `map/js/main.js` — single-finger `pendingRZ` clamp removed (one line); `rx` tilt fence (10…85) kept so the plate never goes flat/edge-on; `ry` yaw, pan, zoom, resets untouched. Rotation math is continuous so pins/labels stay upright at any angle via the existing counter-rotation vars.

**Verified:** synthetic 500px drag spun `rz` −45°→+105° through the old wall; hard downward drag fenced at `rx` 10°; double-click resets to −45°; `node --check` clean both files. Owner-verified: full spin good on phone + desktop, backside acceptable.

**Open threads / TODO (owner):**
- M7 L1–L9 SVGs; M10 Sheet sync, search/a11y, CHANGELOG + README.
- No commit or push; owner decides.

## Checkpoint 13 — 2026-12-05 (wheel-zoom layer split — FIXED, owner-verified on desktop, `?v=60`)

**Owner report:** pan glued after v57, but zoom in/out splits the layers mid-gesture (reunite after) — confirmed transition bug, not positioning (owner-verified reunite).

**Root cause:** pinch sets `is-dragging` (covered by the v57 transition-suspend rule) but wheel never does — so each wheel tick the roads snapped instantly while the floor eased 0.3s behind. Same asymmetry as v57, different trigger.

**What shipped (UNCOMMITTED on `beta` @ `c9734d3`; `?v=60`):**
- `map/js/main.js` — wheel ticks add transient `is-zooming` (160ms idle debounce, `mainEl._zoomT` pattern); `map/css/style.css` — `.main.is-zooming .levels { transition: none }` joins the v57 rule (+ comment touch-up). Pinch, resets, fly-ins, pan untouched.

**Verified:** mid-burst `is-zooming` + `0s`; 600ms idle → cleared + `0.3s` restored; `node --check` clean both files. Owner-verified on desktop.

**Open threads / TODO (owner):**
- M7 L1–L9 SVGs; M10 Sheet sync, search/a11y, CHANGELOG + README.
- No commit or push; owner decides.

## Checkpoint 14 — 2026-12-05 (dept 3D: upward extrusion + denser stack + flat toggle — owner-verified, `?v=63`)

**Owner asks:** extrude dept shapes so flat reads 3D; then flip it upward not downward; stacked sides look combed/stepped; add a disable option.

**What shipped (UNCOMMITTED on `beta`; `?v=61`→`?v=63`):**
- `?v=61` first pass (downward slab, 8 layers) — superseded same session, not checkpointed alone.
- `?v=62` upward rebuild: 7 wall silhouettes rise 0.45→3.15vmin from the plate + a detailed cap clone (+3.60vmin) carrying the full dept art; original `#deparment_space` hidden (still queryable for pins/mapping); `.level__pins` lifted +3.6vmin so pins ride the raised tops; `highlightDept`/`previewDept` mirror classes onto cap clones (`data-n`). No direct shape tap handlers existed (pins/list/search only) — hiding originals broke no path.
- `?v=63` smooth + toggle: walls 7→14 at 0.24vmin spacing (same 3.6 height), sides darkened `#2a7379`→`#1e5c61`; "3D" sidebar checkbox (checked default) + `?flat=1` boot param + `localStorage` persistence; flat mode hides walls, restores originals, drops pins to 0.

**Verified:** clones align 0.0px with transforms off (parallax deltas are the extrusion itself); 14 walls + 14-group cap at +31px with pins; selection mirror (G-04 yellow on cap); toggle both directions + `?flat=1` boot + remembered choice; `node --check` clean. Owner-verified on phone: sides smooth, upward look good, toggle works — "all good".

**Open threads / TODO (owner):**
- M7 L1–L9 SVGs; M10 Sheet sync, search/a11y, CHANGELOG + README.
- No commit or push; owner decides.

## Checkpoint 15 — 2026-12-05 (22 walls + `?extrusion=` test switch — live-verified here, phone check pending, `?v=65`)

**Owner asks:** stack more layers; add `?extrusion=true`/`fake` test switch (fake = current approach).

**What shipped (UNCOMMITTED on `beta` @ `c9734d3`; `?v=64`→`?v=65`):**
- `?v=64`: walls 14→22, spacing self-computing (`step = capH/(walls+1)`) so any future count lands exactly on the cap. 308 side shapes. Edge-on test shot reads solid.
- `?v=65` `?extrusion=fake|flat|real` (default `fake`; `?flat=1` kept as alias; bogus values fall back cleanly, page never breaks). `real` unbuilt → renders `fake` + `console.warn`, no UI branch. Effective mode exposed as `window.__sasmecExtrusion` + `?debugpage` snapshot block + clickable fake/flat flag rows at the overlay bottom. Precedence URL > checkbox > stored; explicit URL never wipes the stored choice (`setFlat` persist flag).

**Verified (test browser @ ~1119px, NOT yet owner-verified on phone):** full matrix — default fake; `=flat` flat + storage untouched; plain reload back to fake; `=real` effective fake/requested real; `=bogus` safe fallback; `?flat=1` alias; debugpage overlay shows extrusion block + flag rows. `node --check` clean both files.

**Open threads / TODO (owner):**
- Phone-verify `?v=64`/`?v=65` (smoothness at deep zoom, toggle, shareable fake-vs-flat links).
- M7 L1–L9 SVGs; M10 Sheet sync, search/a11y, CHANGELOG + README.
- No commit or push; owner decides.

## Checkpoint 6 — 2026-12-05 (dead pins + stuck hover-preview — FIXED, owner-verified on Android, `?v=9`)

**Owner report (Android, LAN `192.168.50.199:8000`):** after zoom/rotate, all G pins dead (tap, no response); double-tap reset revives. Search result for same room still opens sheet. Plus: tapping multiple locations leaves the previous room's pale hover highlight stuck (mobile only).

**Root causes:**
- Dead pins: non-current levels sit at `opacity: 0` but still eat hits; after rotation their 3D planes cover the current floor's pins (their click handler returns `false` when expanded → silence). `.surroundings` already `pointer-events: none` (style.css:201) — innocent. Search path works because it never goes through pin hit-testing.
- Stuck preview: touch fires list/pin `mouseenter` without a matching `mouseleave`, so `.dept--preview` is never removed. Desktop unaffected.

**What shipped (UNCOMMITTED on `beta` @ `c9734d3`; `?v=9`):**
- `map/css/style.css` — faded-out levels (`levels--selected-N .level:not(.level--N)`) get `pointer-events: none`. Auto-scoped to expanded state (selector needs `levels--selected-*`), so stack-view floor entry clicks keep working. Not a positioning change — layout math untouched.
- `map/js/main.js` — `clearHighlight()` also drops `.dept--preview`; `openContent()` drops stuck `.content__item--hover`. Preview `mouseenter`/`mouseleave` wiring unchanged.
- `map/index.html` — `style.css?v=8`, `main.js?v=9`, `debug.js?v=9`; `debug.js` `APP_VERSION v9`.

**Verified (in-app browser, temp `127.0.0.1:8124`, LAN `:8000` left running):**
- Hard rotate (`rx30/rz-70/ry25`) → `elementsFromPoint` at G-04 tip returns pin's own icons (no covering plane), pin click opens `G-04` + URL `#G-04`.
- Synthetic `mouseenter` G-05 (1 preview) → click G-06 → 0 previews, 1 selected, current `G-06`.
- Stack view: `level--2` pointer-events `auto`, click enters L2 (`?floor=L1`).
- `node --check` clean both JS files; 0 console errors throughout.

**Open threads / TODO (owner):**
- Owner verified on Android 2026-12-05: pin taps stay alive after rotate/zoom, no stuck hover across multi-taps. Both closed.
- M7 L1–L9 SVGs; M10 Sheet sync, search/a11y, CHANGELOG + README.
- No commit or push; owner decides.

## Checkpoint 5 — 2026-12-05 (M9 deep links — `?floor` + `#id`, hash wins — UNCOMMITTED)

**What shipped (UNCOMMITTED on `beta` @ `c9734d3`; `?v=8`):**
- `map/js/main.js` — `FLOOR_TO_LEVEL`/`LEVEL_TO_FLOOR`, `normSasmecFloor/Id`, `floorOfSasmecId`, `updateSasmecURL` (`replaceState` only, preserves `debug`/`debugpage`, drops `lvl` alias on write), `parseSasmecDeepLink`, `flashSasmecListRow`, `handleSasmecDeepLink` (runs at end of `init`). URL sync hooked into `showLevel` / `navigate` / `openContent` / `closeContentArea` / `showAllLevels`. Null-guards in `showSpace` / `hideSpace` / `openContent` / highlight lookups so L-floor hashes can't throw (`classie.add(null)` was the old crash).
- `map/js/debug.js` — `APP_VERSION v8`, snapshot gains `deepLink` (`window.__sasmecDeepLink`).
- `map/index.html` — `main.js?v=8`, `debug.js?v=8`.
- Canonical: `?floor=G` (upper, `G/L1..L9`); `?lvl=1..10` read-only alias; `#G-04` location id; hash floor always wins over `?floor` (mirrors kgb `#hash` > `?type`).

**Verified (in-app browser, `127.0.0.1:8123`):**
- `?floor=G#G-04` → level 1 + `G-04` sheet + pin active, URL kept.
- `?floor=L2` → level 3, no content, no crash.
- `?floor=L1#G-04` → hash wins, normalized to `?floor=G#G-04`.
- `#L2-07` → level 3 + list row flash, `current` null, URL `?floor=L2#L2-07`, 0 console errors.
- `?floor=X` → all-levels view, URL untouched, no crash.
- `?lvl=3&debugpage` → level 3, URL canonicalized to `?debugpage&floor=L2`, overlay renders, `deepLink.status floor-lvl` in snapshot.
- `node --check` clean on `main.js` + `debug.js`; all assets 200.

**Bugs + lessons:**
15. `showSpace` assumed `contentItem` + pin exist — L floors have neither yet. Guard both before `classie.add` or any L deep-link throws. Same for `hideSpace` and the two `activeSpaceArea` lookups (`mallLevels[selectedLevel-1]` undefined on cold load).
16. `closeContentArea` inside `showAllLevels` re-sets `?floor` — clear after it, not before. Order matters with nested URL writers.

**Open threads / TODO (owner):**
- M7 L1–L9 still waiting on SVGs; L deep-links currently floor + list flash only.
- M10 Sheet sync, search/a11y, CHANGELOG + README housekeeping — untouched.
- No commit or push; owner decides.

## Checkpoint 4 — 2026-12-05 (mobile polish + blue flash fix + drag-then-tap + full debug — UNCOMMITTED)

**Headspace:** Fast, mobile-first session on `192.168.0.122:8000` over LAN. Owner sent a real phone screen-recording — that video became ground truth. The map felt "almost done" on desktop, but the phone exposed three small, phone-only bugs in a row. Fixed one, tested on the phone, fixed the next.

**What shipped (UNCOMMITTED on `beta` @ `3a7df8c`; now 6 modified + 3 untracked, `?v=7`):**
- `map/css/style.css` — killed the blue tap flash (`-webkit-tap-highlight-color:transparent` on `.main/.level/.pin/.list__link` + `user-select:none` on `.main`), kept `touch-action:none` for orbit. Braces `203/203`.
- `map/js/main.js` — broke the level-click capture bug (removed `setPointerCapture` that swallowed `.level` clicks), fixed pinch logic (second finger no longer counted as double-tap), and fixed drag-then-tap (double-tap `lastTapTime` now only set on real taps, cleared on drag, so a drag no longer primes a reset). Braces `143/143`. Single-drag `rz -45→-75` and pinch `pin 0.979→1.958 / ry -16` verified via synthetic `PointerEvent` on `127.0.0.1:8000`.
- `map/js/debug.js` (NEW, untracked) — port of `kgb/map` debug: `?debug=1` bottom-left chip (`rx/ry/rz/scale/pinScale/lvl`) + `?debugpage` full dark overlay (JSON `freestyle/levels/pins/highlight/pointers` + Copy/Pause/Hide/Close + flags row). `window.__sasmecDebug.snapshot()` exposed for tweaks. No cost when flags absent.
- `map/index.html` — `?v=7`, loads `debug.js` after `main.js`.
- `map/img/floors/SVG/LG.svg` + `G-01..13` pins + yellow highlight from Checkpoint 3 unchanged and still verified.
- `map/video_test.mp4` (16s phone recording, untracked, 2.0 MB) — copied from `Downloads/video_2026-12-04_23-05-03.mp4` to view in the in-app browser. Shows `G-04/G-09/G-11` yellow + centred pins + sheet.

**Verified this session:**
- LAN `python -m http.server 8000 --bind 0.0.0.0` → `127.0.0.1:8000` and `192.168.0.122:8000` both `200 len 389676` with `debug.js`. Firewall showed `Block` for `python.exe` — noted, phone still loaded because `Allow` was already granted via Private profile.
- In-app browser: `?debug=1` chip and `?debugpage` overlay both render, `levels.total 10 / lgMounted 13 / lgPlaced 13`, `?debugpage` copy works. Level click after fix → `levels--selected-1 / level--current` ✓. Video frames at 5s/12s/15s show yellow on `G-04/G-09/G-11` with pins.
- Synthetic touch: drag then immediate pin tap (<150ms) now fires (`sel 1 _4...`) — previously consumed as double-tap.

**Bugs + lessons:**
11. **Pointer capture kills child clicks.** `setPointerCapture` on `.main` redirects `click` away from `.level`; mobile had no level click. Fix: no capture, just a `Map<id,{x,y}>`. Lesson: don't capture on a container that owns clickable children.
12. **Second finger = double-tap false positive.** `lastTapTime` on `down` with `size==0` treated the pinch's second finger (50ms later) as a double-tap reset. Fix: only check double-tap when `size==0` (already) and only *set* `lastTapTime` on real taps, not drags.
13. **Drag primes double-tap.** Same `lastTapTime` on every `down` meant a <300ms drag start + quick next tap looked like tap-tap. Fix: `lastTapTime = 0` after a drag, `= now` only after a tap (`!hasMoved`).
14. **Blue flash is just `-webkit-tap-highlight-color`.** The big tilted blue slab is the `.level` (96×64vmin) highlight, not our yellow. It tints the yellow to green until it fades.

**Open threads / TODO (owner):**
- **Shareable deep links (NEW)** — every level `G / L1..L9` and every location `G-01..L9-02` should be directly linkable without menu/search: e.g. `?floor=G` + `#G-04` or `?lvl=1#G-04` opens the exact floor and pin + sheet. Design to match `kgb/map` (`?type=#slug`) but with free inline search (no chip). Spec and implementation parked until next session.
- `L1.svg`→`L9.svg` still waiting (`SVG/` uppercase).
- `Gastrousus` typo, PDF typos, Sheet sync, Codrops credit, scratch `sasmec-map-v2` — still parked.
- `video_test.mp4` still untracked in `map/` — delete or keep per owner.
- No commit or push; owner decides.

## Checkpoint 3 — 2026-12-05 (LG fully usable: real floor, freestyle 3D, centred pins, yellow highlight — UNCOMMITTED)

**Milestone:** Level G (LG) signed off by owner ("all good"). Pattern is proven; L1–L9 repeat it.

**Headspace:** Long, terse, screenshot-driven session. Owner drives via red-arrow screenshots, wants why-before-fix, decides fast. Plan ↔ Build flipped several times; each "go" = implement now. The pin was the whole session: five placement attempts while the freestyle orbit kept exposing the error. Owner is exacting but patient. The fix came only when we stopped theorising and **measured in the browser** (computed SVG size, then `elementsFromPoint` at each pin tip). Keep that: measure first, then change.

**What shipped (UNCOMMITTED on `beta` @ `3a7df8c`; 5 modified files + untracked `map/img/floors/`):**
- `map/img/floors/SVG/LG.svg` (`963.64×1169.09`, 13 department layers `_1.`→`_13.` + `LG_MARKER` entrances, untracked) inlined into `map/index.html` `level--1`. 10 levels G, L1–L9.
- `map/data/spaces.json` — `G-01`→`G-13` have `pin:{x,y,unit:"viewBox"}` + `category:1`. L1–L9 still `pin:null`.
- `map/index.html` — 13 real G pins, sidebar G items are clickable `<a>`, 13 `content__item[data-space="G-0N"]`, `?v=2` on `main.js` and `style.css`.
- `map/css/style.css` — freestyle vars `--rx/--ry/--rz`, `.main{cursor:grab}`, pins and level labels counter-tilt `rotateY(-ry) rotateZ(-rz) rotateX(-rx)`, `--pin-scale`, `.dept--selected` (solid `#ffeb3b` + double glow) and `.dept--preview` (`#fff9c4`).
- `map/js/main.js` — `initDragRotate()` (left-drag orbit `rx/rz`, Shift/right-drag `ry`, wheel 0.5–2×, dblclick reset); `initSvgLayerPins()`; `highlightDept/clearHighlight/previewDept`, wired into `openContent`, `hideSpace` and list hover (`G-` ids only); null-guard on the legacy `.map__space` lookup.

**Verified this session (in-app browser, `python -m http.server`):** all 13 pin tips land inside their own `g[id^="_N."]` room, both at the default view and tilted (`rx 50 / rz -20 / ry 25`), 0 mismatches. `G-04` list click → solid yellow + glow, pin at room centre. 0 console errors. JS braces and parens balance (129/129, 475/475). Not exercised: real mouse drag/wheel (only set the CSS vars), real Android Chrome.

**Bugs + lessons:**
1. **Real root cause of "pins off": my screen mapping, not the centroids.** The inline SVG has no CSS size, so it fills the level *width* (850×1032 px) top-left aligned and overflows the level's 567 px height. I assumed it was letterbox-centred (`min(cw/vw,ch/vh)` + offset), which gave the wrong scale and offset for every pin. Fix: `scale = computed svg width / viewBox width`, no offset, pixel `left/top`. Lesson: measure the real rendered size (`getComputedStyle(svg)`) before writing placement math.
2. **I mis-diagnosed it twice** ("label rect vs teal fill", "BBox of L-shapes"). Centres in `spaces.json` were right all along (`G-01` = `134,116`). Lesson: dump and measure before stating a cause.
3. **Flat SVG pins lie on the floor.** `<g>` pins inside the SVG inherit the parent 3D and render as discs. Keep pins as HTML overlay with the CSS counter-tilt.
4. **`git restore` wiped my wiring.** Restoring `main.js` dropped the highlight hooks, and the notes wrongly claimed they were in the diff. Lesson: re-grep for the call sites after any restore.
5. **A missing CSS `}` killed the whole stylesheet** (`.level--current::after`). Check brace counts after every CSS edit (now 187/187). `node` isn't on PATH here, so counts are the proxy.
6. **`classie.add(null)` throws.** `openContent` ran it for G pins (no `.map__space` in the new SVG). Guarded.
7. **Pin size vs flat floor:** `--pin-scale = (0.65+0.35·sin(rx))·wheelScale` is an approximation, not true perspective scaling. Owner accepted it.

**Open threads:**
- `L1.svg`→`L9.svg` (`img/floors/SVG/`, uppercase `SVG/`): drop in, inline into `level--2..10`, generalise `initSvgLayerPins`/`highlightDept` beyond `.level--1` and `G-` ids, fill `pin` in `spaces.json`. Layer ids follow `_N._Name`.
- Check on real Android Chrome (touch: single-finger orbit, pinch zoom not wired yet).
- `Gastrousus` L2-07 keep/change, PDF typos, Sheet sync, Codrops credit, scratch `sasmec-map-v2` — still parked from Checkpoint 2.
- No commit or push; owner decides.

## Checkpoint 2 — 2026-11-25 (wrap-up, layout + real data + list)

**Headspace:** Steady, step-by-step session. The owner gives short go-aheads and wants each step recorded before the next. They ask "why" before "fix it". They're clear about what's template and what's real. Keep that pace: one step, verify, record, pause.

**Layout (current):**
- `ref/` — frozen full snapshot of the live site, renders on its own. `ref/data/spaces.json` = 73 template entries (Codrops demo names). Never edit unless necessary.
- `map/` — working copy. `map/data/spaces.json` = 70 real SASMEC locations from `MASTER PLAN INFO.pdf` (G 13, L1 13, L2 15, L3 8, L4 8, L5 2, L6 3, L7 3, L8 3, L9 2). Typos corrected.
- `PLAN.md` — plan, at the root of `exp/sasmec/`.
- `DEV_NOTES.md` — this file.
- `file.md` — dropped (it was tracked; git shows ` D`, unstaged).

**What shipped (uncommitted, all under `exp/sasmec/` on `beta`):**
- Baseline port of the live page into `ref/`, then copied to `map/`. Assets return 200 from a local static server.
- `ref/data/spaces.json` (73) and `map/data/spaces.json` (70 real).
- `map/index.html`: sidebar list generated from `map/data/spaces.json`, 70 items, rendered as plain text (not links), with `data-floor` and `data-space` = id.
- `map/css/style.css`: list label now `attr(data-floor) ' / ' attr(data-space)` instead of `L{level}`.
- `node --check map/js/main.js` passes. `map/` and `ref/` both return 200 locally.
- Browser check of `map/` NOT done yet. Owner visual check is pending.

**Bugs + lessons:**
1. **Assumed 5 floors from a truncated grep.** Symptom: missed Levels 5–9. Cause: `head`-style output. Lesson: count the full set before summarizing a structure (`Select-String` over the whole file).
2. **Removed 42 template entries from the working copy without asking.** Symptom: owner wanted the exact live reference kept. Cause: acted on a cleanup decision that wasn't mine. Lesson: reference files stay exactly as extracted; cleanup is a separate, approved step.
3. **Pinned file-path assumption.** Symptom: `main.js` expects `.pin[data-space]`, `.content__item[data-space]`, and `.map__space[data-space]` for every list item. Cause: list and pins/panels are coupled by ID. Lesson: changing the list IDs without the pins breaks clicks (`classie.add(null)` throws). Never link list items to a shop that has no pin/panel; render as text until step 7.
4. **Category headings are tied to 4 template categories.** Symptom: real data has no categories, so grouped-by-category headings disappear. Lesson: keep `data-category` empty unless real categories are supplied; don't invent them.

**Open threads (owner):**
- Floor files: Illustrator floor SVGs (one per floor, same viewBox as live) for step 7 pin calibration. **Parked** — "I will use upload later."
- `Gastrousus` (L2-07 "Pusat Rawatan Harian Endoskopi & Makmal Gastrousus") — keep or change? Not decided.
- Fix the typos in `MASTER PLAN INFO.pdf` (owner reminder).
- Google Sheet sync (step 5): new or existing sheet, who owns it. Not started.
- OK to keep Codrops MIT credit in footer? Not confirmed.
- Delete scratch `Documents\sasmec-map-v2` after port? Not confirmed.
- Relay: stopped. 8 other `browse` processes still running (started 10:35–10:50); not stopped — owner to decide. Shared tab session `mcp-756c9291` still exists.

**Next step (paused):** step 7 — pin calibration — once floor SVGs arrive. Before that, optional: step 4 runtime loader (currently a one-off generator, not a runtime load).

**Not committed, not pushed.** `git status -sb`: `beta`, ` D exp/sasmec/file.md`, `?? exp/sasmec/{PLAN.md,DEV_NOTES.md,map/,ref/}`.
