# DEV_NOTES — exp/sasmec

Experiment: indoor 3D map for SASMEC @IIUM. Branch `beta`. Nothing committed or pushed yet. Plan lives in `PLAN.md`; this file is the session log.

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
