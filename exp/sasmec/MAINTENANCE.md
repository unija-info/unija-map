# MAINTENANCE — exp/sasmec (one source, one renderer)

Goal: every change happens in ONE place, and the map follows it automatically.

## 1. Where things live (single sources)

| What | File | Who edits |
|---|---|---|
| Floor geometry + roads + depts | `map/img/floors/SVG/LG.svg` (and `L1.svg`…`L9.svg` later) | Designer (Illustrator) |
| Location metadata (name, floor, id, category) | `map/data/spaces.json` | Editor (Google Sheet later) |
| Sidebar list | generated from `spaces.json` at build | — |
| Renderer | `map/js/main.js` `initIndoor3D()` (for `?extrusion=indoor3d`) | Developer |
| Look (colours, pin size, depth) | `map/js/main.js` colour hex + `map/css/style.css` `.i3d-pin` | Developer |

Rule: never hand-place pins or room polygons. Pins are found by `data-space` and the dept group id `_N.`.

## 2. Naming contract (the only thing the renderer relies on)

- Dept group in the SVG: `id="_N._Name"` (N = 1..13 for G). Example: `_4._Jabatan_Kecemasan_Trauma`.
- Dept shapes inside it: `path|rect|polygon` with class `cls-7`.
- Location id in `spaces.json`: `G-04` = floor `G`, number `04` = dept `_4.`.
- Floor code: `G`, `L1`…`L9` (must match `FLOOR_TO_LEVEL` in `main.js`).

If the Illustrator export renames a group, only the `_N.` number matters. Keep it.

## 3. Add or change a room (no code)

1. Edit the room name/category in `spaces.json` (or the Sheet later).
2. If the room's shape changed: re-export `LG.svg` with the same `_N.` ids and replace the file.
3. Hard refresh (`Ctrl+F5`, or close the tab on phone).
4. Check: pin sits in the room, sidebar name matches, tap opens sheet, 3D block highlights yellow.

## 4. Add a new floor (e.g. L1)

1. Drop `map/img/floors/SVG/L1.svg` (same viewBox convention, dept ids `_N.` for that floor).
2. Inline it into `index.html` in `level--2` (copy the `<svg>` block from `LG.svg` pattern).
3. Add the L1 pins in `index.html` (`class="pin" data-space="L1-01"`, one per dept) and the sidebar `<li>` items come from `spaces.json`.
4. Generalise `initIndoor3D()` by floor: loop over every `.level--N` instead of `.level--1` (currently G only). This is the one code change.
5. Verify with `?floor=L1#L1-01` and `?extrusion=indoor3d`.

## 5. What `indoor3d` draws (so you know what to check)

- Floor texture: the SVG minus the dept group, rendered once to a canvas and put on a plane.
- Depts: one `ExtrudeGeometry` per shape, top `#9ddce0`, sides `#1e5c61`, yellow `#ffeb3b` when selected.
- Pins: HTML buttons (`.i3d-pin`) placed each frame by projecting the dept's top-centre to the screen.
- Camera: `outer` group rotation uses the same `rx/ry/rz` as CSS (`XZY` order), `content` uses pan + scale. The values come from `window.__i3dState`, written by `rebuildTx()` in `initDragRotate()`.
- Click: canvas raycast or pin button → `openContent(G-0N)` → same sheet as before.

## 6. Known gaps (not done yet)

- Hover preview from the list is not mirrored to 3D (`previewDept` still CSS-only).
- Floors L1–L9 are not built in 3D (G only).
- No text labels in 3D (`G` level label is CSS-only).
- Pins are above all blocks (no occlusion), which is the intended design.

## 7. Verify checklist (every change)

- `node --check` on `main.js` and `debug.js` (gate on `$LASTEXITCODE`). Node is not on PATH here; use brace counts as the proxy until it is.
- Serve: `python -m http.server 8001 --bind 0.0.0.0`. Fetch the page and check `200`.
- Bump `?v=` on `style.css`, `main.js`, `debug.js` and `APP_VERSION` together.
- Browser: `?extrusion=fake` and `?extrusion=indoor3d`. Check console for `[sasmec] indoor3d failed`.
- Phone: hard refresh the URL, drag, pinch, tap a pin, tap a block.

## 8. Recovery

If the page is blank: clear the stored mode in the console:

```js
localStorage.removeItem('sasmec-extrusion')
```

`indoor3d` is never stored as the default. Only `?extrusion=indoor3d` turns it on.
