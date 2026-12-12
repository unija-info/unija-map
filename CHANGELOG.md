# CHANGELOG — unija-map

High-level project history. For technical detail see:
[`kgb/map/CHANGELOG.md`](kgb/map/CHANGELOG.md) · [`kgb/bus-stop/CHANGELOG.md`](kgb/bus-stop/CHANGELOG.md)

---

## Unreleased — `beta` branch (unmerged work, not yet on `main`)

MapLibre 3D migration for `kgb/map/` — full detail in [`kgb/map/CHANGELOG.md`](kgb/map/CHANGELOG.md):
- Leaflet replaced by MapLibre GL JS on OpenFreeMap `bright` 3D vector tiles (default view); Esri satellite kept as a toggle; foot routing via FOSSGIS `routed-foot`
- Markers overhauled after a cascade-ordering bug (`.ml-marker{position:relative}` beat MapLibre's own rule → index-marched pins); final form is badge-only HTML pins with pitch-gated float stems
- Debug tooling: `?debug=1` live camera chip, `?debugpage` full debug overlay; old always-on zoom indicator removed
- `config.json` tuning file, campus focus mask (outside dim + pan restriction), `feature.md` Malay user guide, root `AGENTS.md`, and first headless harness (`kgb/map/harness.debug.js`) as regression tool
- Detail overlays on the 3D vector view: footpaths (reddish dashed) and sports grounds (green) — previously invisible under the `bright` base style (a pink parking-aisle overlay shipped briefly, then removed — it recolored the internal driveways)
- Campus lock lifts on demand (GPS/route outside campus frees `MaxBounds`, restores inside); off-campus users and town→campus routes frame correctly
- Animated route guidance: walker dots stream start→end (HTML markers, after canvas dash layers silently refused creation on-device); speed/spacing/cap tunable in `config.json route:{...}`, `?testroute=1` demo route, speed capped for long distances
- Walk/Drive toggle in the Directions panel (persisted), curved dotted tails bridging road-snap gaps to off-road pins
- Alias search: Sheet/JSON `alias` column (comma-separated old names, `code.gs` v1.3.1) with `Juga dikenali sebagai 'X'` hint in map search, directions, and hub list; empty search shows `Tiada hasil ditemui` + inert `📍 Cadang Lokasi` placeholder button
- Selected building tints teal (own footprint copy + outline, works from pin tap / search / list / deep-link with retry-then-poll timing cover); selected-pin ring fixed, pins pop in softly with hysteresis tiers and smooth stem growth
- Boot loader overlay with `Kod`/`Versi` provenance lines (loader + hamburger menu), campus boundary refreshed from OSM Way 1120569731 v9, interior boundary fill moved to `config.json`
- Google-Maps-ification of `kgb/map/` UI: category pills row (Semua Kategori + scroll hint) beside/below search, Tier-1 icon rail (menu/location/panel/saved) with sidebar hidden by default, Tier-3 floating detail card that docks to the rail, photo-top card with circular Arah/Simpan/Dekat/Maps/Kongsi actions, Simpan (`localStorage`) + Berhampiran (nearest-5) + saved-list panel, pitch capped 68.5 (horizon band), `Dapatkan Arah` no longer auto-GPS, `APP_VERSION` provenance fix
- Rail + mobile follow-ups (unmerged): single-open sidetabs + single rail highlight, menu docked in sidebar, mobile bottom rail (3 icons + captions, hideable sheet with `hidden` state, full sheet covers search), saved decoupled to pins-only, per-view pitch/bearing in `config.json`, GPS HTTPS-only honest toasts
- Hidden `/osm-status` page (unlinked, `noindex`): bilingual BM/EN live map-data status — active TileJSON version, OSM `osm_date` snapshot, next Sunday cutoff + Tuesday release with MYT-first display and countdowns; `osm_date` read via first-party `api/osm-date.js` proxy (btrfs sends no CORS headers; third-party proxies proven unreliable), build-ID-derived estimate as last resort
- External-maps chooser + bare-coords Sheet compat with per-app brand icons: Maps circle opens Google/Apple/Waze (all built from `coords`, Apple legacy `?ll=&q=`), `parseCoords` takes bare `lat,lng`, chooser rows show true-vector logos (`media/logo/`, wired `html90`)
- Popup tip photo card + Directions external fallback (`html93–94`): desktop tap popup is a photo mini-card (Butiran → info overlay, Arah → in-app Directions; `Tiada Gambar` placeholder when photo-less); Directions panel gains origin-aware Google/Apple/Waze row for when our route disappoints
- Walk shortcut fallback (`html97`, RETIRED in `html109`): `Laluan terus` beeline default-selected when the foot router detours badly (missing OSM footways); one-tap `Ikut jalan`; drive unaffected — removed once footways were mapped, Arah is OSRM-only now
- Building tint fixes (`html98–101`): same-feature flood, no self-seeding from our own layer, per-place `tint.solo`/`tint.soloPrefix` exceptions for tile-fused neighbours (DABS/Perdana, Asrama Blok A–Q); OSM `name` tags never reach tiles (schema has no `name`)
- Marker depth sort (`html102`): pins stack by screen Y on settle, tapped pin always front
- GPS campus gate (`html103–105`): outside-campus GPS shows no blue dot, camera stays; two-line notice (big `Anda berada di luar kampus` + `Peta ini hanya menunjukkan lokasi GPS anda di dalam kampus.`), fires every GPS-on tap
- Arah range limit (`html106`): endpoints beyond 1 km from the boundary skip in-app routing (walk + drive) — external Google/Apple/Waze row becomes the hero; `route.maxInAppM` knob
- Fake-GPS debug (`html107`): `?testcoordinate=lat,lng` feeds one fix through the real gate for desk testing
- Debug flags index (`html108`): `?debugpage` gains a pinned index of all debug flags with one-tap example links (new tabs)
- Walk beeline removed (`html109`): `Laluan terus` retired, Arah OSRM-only in both modes
- Gender + fakulti phase 1 (`html110`, script v1.4.0): Sheet `gender`/`fakulti` columns — search + info rows, short code with full name from `config.json faculty.names`
- Phase-2 sub-filter chips (`html111`): data-driven gender/fakulti chip row under category pills
- Rich details + subplaces (`html112→html113`, script v1.5.0→v1.5.1): styled `details` (breaks/bold/links/tel/mailto), `##` unit dropdowns, subplace search + `#slug/unit` links, `· N sub lokasi` badges — `details`-only, no extra columns
- Multi-photo gallery (`html114→html116`): filename-auto (`<NUMBER>-2/-3/-4`, max 3 extras) swipe gallery in info card, dots + `1/N` counter + `‹` `›` arrows, single-photo cards unchanged
- Details images + lightbox (`html117→html119`): `![caption](file)` embeds photos in details (folder-auto), 2+ consecutive become a mini-carousel, tap for fullscreen viewer — cover photo taps enlarge too, viewer swipes + pinch-zooms
- Experimental SASMEC @IIUM indoor map (`exp/sasmec/`, beta/unmerged): `v107` adjusts the left-drag rotation direction; details in `exp/sasmec/DEV_NOTES.md` Checkpoint 22.
- SASMEC `v108`: sidebar now groups locations under Ground Floor / Level 1–9 headings instead of inherited demo categories; A–Z toggle remains available.
- SASMEC sidebar: L1 and L5–L9 location names are clickable; L2–L4 remain non-clickable until their map details are wired.
- SASMEC `v115–v116`: floor-group headings are clickable and open the corresponding floor map, including in Indoor3D; clicking the already-open floor does not reset/re-enter it.
- SASMEC L5–L9: added detail panels for 13 listed locations; names and floor/IDs are wired, with a clear “more information not yet available” note until descriptions are supplied.
- SASMEC sidebar contrast: clickable floor names are dark; unwired L2–L9 names are muted.
- SASMEC `v109`: desktop left-drag pans the map and right-drag orbits it; pointer capture keeps an active drag continuous outside the map.
- SASMEC `v110`: right-drag now uses the original free-spin/tilt orbit mapping instead of the alternate yaw axis.

---

## 2026-05-06 — Category Overlay Panel (`kgb/map/`)

- Clicking a category header (or opening `?type=` deep link) now slides in a category overlay panel listing all locations in that category with a share button — mirrors the location info overlay UX
- Tapping a location inside the category overlay opens the location info overlay on top; pressing `←` returns to the category overlay with category markers restored
- Category header click no longer expands the accordion; "📍 Lihat di peta" button removed — category click opens the overlay directly on all platforms
- The "Kategori" field in the location info overlay is now a colored tappable badge — tapping it opens the category overlay for that category
- Mobile `flyToBounds` accounts for the half-height sheet so all category markers are visible above it

→ Full detail: [`kgb/map/CHANGELOG.md`](kgb/map/CHANGELOG.md) v2.9

---

## 2026-04-30 — Shareable Deep Links (`kgb/map/`)

- `?type=<category-slug>` and `#<place-slug>` deep-link URLs now fully supported
- Share buttons added: "Salin Pautan" in the location info overlay; link icon in each category header
- `handleDeepLink()` restores map state on page load from URL params; `#hash` takes priority over `?type=`
- All URL mutations use `history.replaceState` — no browser history pollution

→ Full detail: [`kgb/map/CHANGELOG.md`](kgb/map/CHANGELOG.md) v2.8

---

## 2026-04-27 — Image Relocation & SEO Metadata (`kgb/bus-stop/`)

- Bus stop photos moved from `kgb/bus-stop/image/bus-stop/` → `kgb/data/bus-stop/image/` to consolidate all data assets under `kgb/data/`
- All image paths in `script.js` updated to absolute `/kgb/data/bus-stop/image/` (3 locations: sidebar list, info overlay, fullscreen overlay)
- OG/Twitter card title and description made more descriptive (highlights "Pickup & Drop Point Bas Ekspress")

→ Full detail: [`kgb/bus-stop/CHANGELOG.md`](kgb/bus-stop/CHANGELOG.md) v2.8

---

## 2026-04-23 — Mobile Zoom Gestures (`kgb/map/`)

- Hold one finger + tap with second finger → zoom out (Google Maps-style two-finger gesture)
- Double-tap (one finger) → zoom in at tap position (replaces Leaflet default, same feel)
- Pinch zoom unaffected; desktop double-click zoom untouched

→ Full detail: [`kgb/map/CHANGELOG.md`](kgb/map/CHANGELOG.md) v2.7

---

## 2026-04-23 — Multi-Format Image Support (`kgb/map/`)

- Info overlay image loading now tries `.jpg` → `.png` → `.webp` in order before showing the "Tiada Gambar" placeholder
- Upload location images in any of the three formats — no schema or folder structure changes required

→ Full detail: [`kgb/map/CHANGELOG.md`](kgb/map/CHANGELOG.md) v2.6

---

## 2026-04-22 — Location Images in Info Overlay (`kgb/map/`)

- Info overlay now shows a photo of the selected campus location at the top of the panel
- Images hosted in `kgb/data/kgb-map/images/{folder}/{number}.jpg`; URL derived by convention from existing `locationType` and `number` fields — no schema changes
- Locations without an uploaded image show a styled placeholder (grey card, `hide_image` icon, "Tiada Gambar" text)
- `CATEGORY_SLUG` constant maps each `locationType` to its image subfolder

→ Full detail: [`kgb/map/CHANGELOG.md`](kgb/map/CHANGELOG.md) v2.5

---

## 2026-04-19 — Info Menu Panel & Documentation Update

- `kgb/map/`: hamburger button in search bar opens a right-slide info panel (full-screen on mobile, 380px popup on desktop) containing campus hero image, nav links, feedback buttons, and version info; sidebar title/subtitle and version bar moved exclusively to the panel; "Senarai Lokasi" header reordered above action buttons on mobile
- `kgb/info.html`: updated features list (satellite map, bus stop map, mobile bottom sheet, campus boundary, 360° VT, live location count), clarified tech stack, fixed `lang` attribute, updated copyright year
- `feedback/kgb/report.html`: iframe height overridden to 2060px (inline style) to match shorter bug report form

→ Full detail: [`kgb/map/CHANGELOG.md`](kgb/map/CHANGELOG.md) v2.4

---

## 2026-04-16 — Zoom-Based Marker Tiers (`kgb/map/`)

- Priority categories (PENTADBIRAN, AKADEMIK, FAKULTI) always show full markers; other categories show as small colored dots at low zoom, upgrading to full at zoom ≥ 17.5 (desktop) / 17 (mobile)
- Hovering a dot temporarily upgrades it to full; selecting a location keeps its marker full until deselected
- Location count in sidebar subtitle now fetched live from data (`mapData.length`)

→ Full detail: [`kgb/map/CHANGELOG.md`](kgb/map/CHANGELOG.md) v2.3

---

## 2026-04-16 — Version Info Bar & Campus Boundary Path Fix (`kgb/map/`)

- `kgb/map/` now shows app version (parsed from CHANGELOG.md) and last data update date (GitHub Commits API) in a sidebar info bar above the nav footer
- Fixed campus boundary fetch failing on Vercel: path changed from relative `../data/` to absolute `/kgb/data/campus-boundary.json` (Vercel `cleanUrls` drops the trailing slash, breaking relative resolution)

→ Full detail: [`kgb/map/CHANGELOG.md`](kgb/map/CHANGELOG.md) v2.1–v2.2

---

## 2026-04-16 — Navigation Linking & Landing Page Restructure

- Root `index.html` restructured into campus-group layout (Gong Badak, Besut, Kota) with sub-cards per campus
- `kgb/index.html` now acts as a hub with "Peta Interaktif" cards linking to both interactive maps
- Sidebar footer added to `kgb/map/` and `kgb/bus-stop/` with cross-links between maps and back to root

---

## 2026-04-15 — File Reorganisation, Description Field & Campus Boundary Fix

- `bus-stop-kgb/` moved to `kgb/bus-stop/`; data files consolidated under `kgb/data/` and renamed (`map.json` → `kgb-map.json`, `data.json` → `bus-stop.json`)
- Campus boundary polygon switched from live Overpass API query to a local cached file (`kgb/data/campus-boundary.json`), fixing 504 timeout errors
- Optional `description` field on bus stops now shown in the sidebar and info overlay when present

---

## 2026-04-05 to 2026-04-11 — `kgb/map/` Interactive Campus Map

New sub-project launched. Highlights across v1.0–v2.0:
- Interactive Leaflet.js map of ~110 campus locations with 10-category color system
- Accordion sidebar, text-only info overlay, real-time search, mobile bottom sheet
- Zoom-responsive area labels (Tasik UniSZA, Padang New Zealand, etc.)
- KOLEJ KEDIAMAN rendered as rounded squares; full location name on tooltip hover
- Campus boundary polygon overlay

→ Full version history: [`kgb/map/CHANGELOG.md`](kgb/map/CHANGELOG.md)

---

## 2026-01-14 to 2026-01-31 — `kgb/bus-stop/` Bus Stop Map

Bus stop map built up from v1.0 to v2.6. Highlights:
- Interactive Leaflet.js map of express bus pick-up/drop-off points around UniSZA KGB
- Expandable tooltips, accordion sidebar, company filtering, real-time search dropdown
- Mobile bottom sheet with swipe gestures and scroll-aware drag behavior
- Stop info overlay with photo, directions, and operator list

→ Full version history: [`kgb/bus-stop/CHANGELOG.md`](kgb/bus-stop/CHANGELOG.md)

---

## 2025-10-23 to 2025-11-04 — Initial Setup

- Repository created; `index.html` root landing page
- `kgb/index.html` — static campus map image with searchable, filterable location directory
- Google Sheet → Apps Script → GitHub API data sync pipeline established
- `vercel.json`, `info.html`, `feedback.html`, map image assets added
