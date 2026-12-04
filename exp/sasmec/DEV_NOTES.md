# DEV_NOTES — exp/sasmec

Experiment: indoor 3D map for SASMEC @IIUM. Branch `beta`. Nothing committed or pushed yet. Plan lives in `PLAN.md`; this file is the session log.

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
