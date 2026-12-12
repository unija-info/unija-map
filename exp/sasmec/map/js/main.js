/**
 * main.js
 * http://www.codrops.com
 *
 * Licensed under the MIT license.
 * http://www.opensource.org/licenses/mit-license.php
 * 
 * Copyright 2016, Codrops
 * http://www.codrops.com
 */
;(function(window) {

	'use strict';

	// helper functions
	// from https://davidwalsh.name/vendor-prefix
	var prefix = (function () {
		var styles = window.getComputedStyle(document.documentElement, ''),
			pre = (Array.prototype.slice.call(styles).join('').match(/-(moz|webkit|ms)-/) || (styles.OLink === '' && ['', 'o']))[1],
			dom = ('WebKit|Moz|MS|O').match(new RegExp('(' + pre + ')', 'i'))[1];
		
		return {
			dom: dom,
			lowercase: pre,
			css: '-' + pre + '-',
			js: pre[0].toUpperCase() + pre.substr(1)
		};
	})();
	
	// vars & stuff
	var support = {transitions : Modernizr.csstransitions},
		transEndEventNames = {'WebkitTransition': 'webkitTransitionEnd', 'MozTransition': 'transitionend', 'OTransition': 'oTransitionEnd', 'msTransition': 'MSTransitionEnd', 'transition': 'transitionend'},
		transEndEventName = transEndEventNames[Modernizr.prefixed('transition')],
		onEndTransition = function(el, callback, propTest) {
			var onEndCallbackFn = function( ev ) {
				if( support.transitions ) {
					if( ev.target != this || propTest && ev.propertyName !== propTest && ev.propertyName !== prefix.css + propTest ) return;
					this.removeEventListener( transEndEventName, onEndCallbackFn );
				}
				if( callback && typeof callback === 'function' ) { callback.call(this); }
			};
			if( support.transitions ) {
				el.addEventListener( transEndEventName, onEndCallbackFn );
			}
			else {
				onEndCallbackFn();
			}
		},
		// the mall element
		mall = document.querySelector('.mall'),
		// mall´s levels wrapper
		mallLevelsEl = mall.querySelector('.levels'),
		// mall´s levels
		mallLevels = [].slice.call(mallLevelsEl.querySelectorAll('.level')),
		// total levels
		mallLevelsTotal = mallLevels.length,
		// surroundings elems
		mallSurroundings = [].slice.call(mall.querySelectorAll('.surroundings')),
		// selected level position
		selectedLevel,
		// navigation element wrapper
		mallNav = document.querySelector('.mallnav'),
		// show all mall´s levels ctrl
		allLevelsCtrl = mallNav.querySelector('.mallnav__button--all-levels'),
		// levels navigation up/down ctrls
		levelUpCtrl = mallNav.querySelector('.mallnav__button--up'),
		levelDownCtrl = mallNav.querySelector('.mallnav__button--down'),
		// pins
		pins = [].slice.call(mallLevelsEl.querySelectorAll('.pin')),
		// content element
		contentEl = document.querySelector('.content'),
		// content close ctrl
		contentCloseCtrl = contentEl.querySelector('button.content__button'),
		contentMinCtrl = contentEl.querySelector('button.content__minimize'),
		// check if a content item is opened
		isOpenContentArea,
		// check if currently animating/navigating
		isNavigating,
		// check if all levels are shown or if one level is shown (expanded)
		isExpanded,
		// spaces list element
		spacesListEl = document.getElementById('spaces-list'),
		// spaces list ul
		spacesEl = spacesListEl.querySelector('ul.list'),
		// all the spaces listed
		spaces = [].slice.call(spacesEl.querySelectorAll('.list__item > a.list__link')),
		// reference to the current shows space (name set in the data-name attr of both the listed spaces and the pins on the map)
		spaceref,
		// sort by ctrls
		sortByNameCtrl = document.querySelector('#sort-by-name'),
		toggle3dCtrl = document.querySelector('#toggle-3d'),
		// listjs initiliazation (all mall´s spaces)
		spacesList = new List('spaces-list', { valueNames: ['list__link', { data: ['level'] }, { data: ['floor'] } ]} ),
		FLOOR_TO_LEVEL = { 'G': 1, 'L1': 2, 'L2': 3, 'L3': 4, 'L4': 5, 'L5': 6, 'L6': 7, 'L7': 8, 'L8': 9, 'L9': 10 },
		LEVEL_TO_FLOOR = { 1: 'G', 2: 'L1', 3: 'L2', 4: 'L3', 5: 'L4', 6: 'L5', 7: 'L6', 8: 'L7', 9: 'L8', 10: 'L9' },

		// smaller screens:
		// open search ctrl
		openSearchCtrl = document.querySelector('button.open-search'),
		// main container
		containerEl = document.querySelector('.container'),
		// close search ctrl
		closeSearchCtrl = spacesListEl.querySelector('button.close-search');

	// --- M9 shareable deep links (?floor=G + #G-04; ?lvl=N alias; hash wins) ---
	function normSasmecFloor(f) {
		if (!f) return null;
		var u = String(f).trim().toUpperCase();
		if (FLOOR_TO_LEVEL.hasOwnProperty(u)) return u;
		return null;
	}
	function normSasmecId(raw) {
		if (!raw) return null;
		var u = String(raw).trim().toUpperCase();
		if (/^(G|L[1-9])-\d{2}$/.test(u)) return u;
		return null;
	}
	function floorOfSasmecId(id) {
		if (!id) return null;
		var p = String(id).split('-')[0].toUpperCase();
		if (FLOOR_TO_LEVEL.hasOwnProperty(p)) return p;
		return null;
	}
	function updateSasmecURL(opts) {
		try {
			opts = opts || {};
			var url = new URL(window.location.href);
			if (opts.hasOwnProperty('floor')) {
				if (opts.floor) { url.searchParams.set('floor', opts.floor); }
				else { url.searchParams.delete('floor'); }
				url.searchParams.delete('lvl');
			}
			if (opts.hasOwnProperty('id')) {
				if (opts.id) { url.hash = opts.id; }
				else { url.hash = ''; }
			}
			history.replaceState(null, '', url.toString().replace(/#$/, ''));
		} catch (e) {}
	}
	function parseSasmecDeepLink() {
		var out = { floorParam: null, lvlParam: null, hashId: null, resolvedLevel: null, resolvedId: null, status: 'none' };
		try {
			var params = new URLSearchParams(window.location.search);
			out.floorParam = normSasmecFloor(params.get('floor'));
			var lvlRaw = parseInt(params.get('lvl'), 10);
			if (lvlRaw >= 1 && lvlRaw <= 10) out.lvlParam = lvlRaw;
			var hashRaw = window.location.hash ? window.location.hash.slice(1) : '';
			try { hashRaw = decodeURIComponent(hashRaw); } catch (e) {}
			out.hashId = normSasmecId(hashRaw);
		} catch (e) {}
		if (out.hashId) {
			var hf = floorOfSasmecId(out.hashId);
			if (hf && FLOOR_TO_LEVEL[hf]) {
				out.resolvedLevel = FLOOR_TO_LEVEL[hf];
				out.resolvedId = out.hashId;
				out.status = 'location';
				return out;
			}
			out.status = 'invalid-hash';
			return out;
		}
		if (out.floorParam) {
			out.resolvedLevel = FLOOR_TO_LEVEL[out.floorParam];
			out.status = 'floor';
			return out;
		}
		if (out.lvlParam) {
			out.resolvedLevel = out.lvlParam;
			out.status = 'floor-lvl';
			return out;
		}
		return out;
	}
	function flashSasmecListRow(id) {
		try {
			var li = spacesEl.querySelector('li[data-space="' + id + '"]');
			if (!li) return false;
			classie.add(li, 'list__item--active');
			if (li.scrollIntoView) { try { li.scrollIntoView({ block: 'nearest' }); } catch (e) { try { li.scrollIntoView(); } catch (e2) {} } }
			return true;
		} catch (e) { return false; }
	}
	function handleSasmecDeepLink() {
		var parsed = parseSasmecDeepLink();
		try { window.__sasmecDeepLink = parsed; } catch (e) {}
		if (!parsed.resolvedLevel) return parsed;
		try {
			showLevel(parsed.resolvedLevel);
		} catch (e) { return parsed; }
		if (parsed.resolvedId) {
			var contentItem = null, pinEl = null;
			try { contentItem = contentEl.querySelector('.content__item[data-space="' + parsed.resolvedId + '"]'); } catch (e) {}
			try { pinEl = mallLevelsEl.querySelector('.pin[data-space="' + parsed.resolvedId + '"]'); } catch (e) {}
			if (contentItem && pinEl) {
				try { openContent(parsed.resolvedId); } catch (e) {}
			} else {
				flashSasmecListRow(parsed.resolvedId);
				try { highlightDept(parsed.resolvedId); } catch (e) {}
				try { updateSasmecURL({ floor: LEVEL_TO_FLOOR[parsed.resolvedLevel] || null, id: parsed.resolvedId }); } catch (e) {}
			}
		}
		return parsed;
	}
	function init() {
		// one-time migration: drop legacy 'real'/'fake'/'webgl' extrusion prefs (v112)
		try {
			if (!window.localStorage.getItem('sasmec-migrated-v112')) {
				var _le = window.localStorage.getItem('sasmec-extrusion');
				if (_le === 'real' || _le === 'fake' || _le === 'webgl') {
					window.localStorage.removeItem('sasmec-extrusion');
				}
				window.localStorage.setItem('sasmec-migrated-v112', '1');
			}
		} catch (e) {}
		initFloorListHeaders();
		// init/bind events
		initEvents();
		initDragRotate();
		initFlatToggle();
		handleSasmecDeepLink();
	}
	function initFloorListHeaders() {
		var labels = { G: 'Ground Floor — G' };
		for (var i = 1; i <= 9; i++) labels['L' + i] = 'Level ' + i + ' — L' + i;
		var seen = {};
		var items = spacesEl.querySelectorAll('.list__item[data-floor][data-level]');
		for (var i = 0; i < items.length; i++) {
			var floor = items[i].getAttribute('data-floor');
			if (seen[floor] || !labels[floor]) continue;
			seen[floor] = true;
			var button = document.createElement('button');
			button.type = 'button';
			button.className = 'floor-jump';
			button.setAttribute('data-floor-level', items[i].getAttribute('data-level'));
			button.textContent = labels[floor];
			button.setAttribute('aria-label', 'Show ' + labels[floor] + ' floor map');
			items[i].insertBefore(button, items[i].firstChild);
		}
	}
	function initFlatToggle() {
		var mode = 'flat', explicit = false, requested = null;
		try {
			var q = new URLSearchParams(window.location.search);
			var ex = (q.get('extrusion') || '').toLowerCase();
			// webgl prototype parked — treat as real until camera math is fixed
			if (ex === 'webgl') ex = 'real';
			var _isN0 = false;
			try { _isN0 = window.matchMedia('(max-width: 65.625em)').matches || window.innerWidth < 900; } catch (e) {}
			if (ex === 'real' && _isN0) { try { console.warn('[sasmec] ?extrusion=real → fake on narrow'); } catch (e) {} ex = 'fake'; }
			if (ex === 'fake' || ex === 'flat' || ex === 'real' || ex === 'webgl' || ex === 'indoor3d') { requested = ex; mode = ex; explicit = true; }
			else if (q.get('flat') === '1') { requested = 'flat'; mode = 'flat'; explicit = true; }
			else if (q.get('flat') === '0') { requested = 'fake'; mode = 'fake'; explicit = true; }
			else if (window.localStorage.getItem('sasmec-flat') === '1') { requested = 'stored-flat'; mode = 'flat'; }
			else {
				try {
					var se = window.localStorage.getItem('sasmec-extrusion');
					// indoor3d is now a first-class persisted mode
					if (se === 'real' || se === 'fake' || se === 'webgl' || se === 'indoor3d') { requested = 'stored-' + se; mode = se; }
				} catch (e2) {}
			}
		} catch (e) {}
		try { window.__sasmecExtrusion = { requested: requested, effective: mode, explicit: explicit }; } catch (e) {}
		setExtrusionMode(mode, !explicit);
		if (toggle3dCtrl) toggle3dCtrl.addEventListener('click', function() {
			var cur = document.body.classList.contains('flat-depts') ? 'flat' : (document.body.classList.contains('real-depts') ? 'real' : (document.body.classList.contains('webgl-depts') ? 'webgl' : (document.body.classList.contains('indoor3d-depts') ? 'indoor3d' : 'fake')));
			if (cur === 'flat') {
				var last = 'indoor3d';
				try { var le = window.localStorage.getItem('sasmec-extrusion'); if (le === 'real' || le === 'fake' || le === 'webgl' || le === 'indoor3d') last = le; } catch (e) {}
				if (window.__sasmecExtrusion && (window.__sasmecExtrusion.requested === 'real' || window.__sasmecExtrusion.requested === 'webgl' || window.__sasmecExtrusion.requested === 'indoor3d')) last = window.__sasmecExtrusion.requested;
				try { var q2 = new URLSearchParams(window.location.search); var ex2 = (q2.get('extrusion')||'').toLowerCase(); if (ex2==='webgl') ex2='real'; if (ex2==='real'||ex2==='fake'||ex2==='webgl'||ex2==='indoor3d') last = ex2; } catch (e2) {}
				setExtrusionMode(last, true);
			} else {
				setExtrusionMode('flat', true);
			}
		});
	}
	function setExtrusionMode(mode, persist) {
		// this phone's GPU glitches on real even at 12 — fall back to fake on narrow (indoor3d is the mobile fix, keep it)
		try {
			var _isN = false;
			try { _isN = window.matchMedia('(max-width: 65.625em)').matches || window.innerWidth < 900; } catch (e) {}
			if (mode === 'real' && _isN) {
				try { console.warn('[sasmec] real → fake fallback on narrow (GPU)'); } catch (e2) {}
				mode = 'fake';
			}
			if (mode === 'webgl' && _isN) mode = 'fake';
		} catch (e3) {}
		try {
			document.body.classList.toggle('flat-depts', mode === 'flat');
			document.body.classList.toggle('real-depts', mode === 'real');
			document.body.classList.toggle('webgl-depts', mode === 'webgl');
			document.body.classList.toggle('indoor3d-depts', mode === 'indoor3d');
		} catch (e) {}
		var pinsWrap = document.querySelector('.level--1 .level__pins');
		if (pinsWrap) {
			var pz = (mode === 'flat') ? '' : 'translateZ(3.60vmin)';
			// indoor3d has its own 3D — keep pins flat in CSS, Three will lift them if needed
			if (mode === 'indoor3d') pz = '';
			pinsWrap.style.transform = pz;
			pinsWrap.style.webkitTransform = pz;
		}
		if (mode === 'indoor3d') { initIndoor3D(); }
		if (mode === 'webgl') { try { console.warn('[sasmec] ?extrusion=webgl prototype parked — using real'); } catch (e) {} mode = 'real'; try { document.body.classList.remove('webgl-depts'); document.body.classList.add('real-depts'); } catch (e2) {} }
		if (mode === 'webgl') initWebglExtrude();
		if (toggle3dCtrl) toggle3dCtrl.checked = (mode !== 'flat');
		if (persist === false) return;
		try {
			window.localStorage.setItem('sasmec-flat', mode === 'flat' ? '1' : '0');
			if (mode === 'real' || mode === 'fake' || mode === 'webgl' || mode === 'indoor3d') window.localStorage.setItem('sasmec-extrusion', mode);
		} catch (e) {}
		try { if (window.__sasmecExtrusion) window.__sasmecExtrusion.effective = mode; } catch (e2) {}
	}
	var _indoorReady = false, _indoorIniting = false;
	var _webglReady = false, _webglIniting = false, _webglScene = null, _webglRenderer = null, _webglCamera = null, _webglGroup = null;
	function i3dOpener(gid) {
		return function(ev) { ev.preventDefault(); openContent(gid); };
	}
	// Find which CSS class in the SVG holds the department fill color (#9ddce0).
	// Class numbers vary across Illustrator exports, so detect dynamically.
	function deptFillClass(svg) {
		var cls = 'cls-6'; // fallback
		try {
			var style = svg.querySelector('style');
			if (style) {
				var m = style.textContent.match(/\.cls-(\d+)\s*\{[^}]*fill:\s*#9ddce0/i);
				if (m) cls = 'cls-' + m[1];
			}
		} catch (e) {}
		return cls;
	}
	// indoor3d = the single renderer for ?extrusion=indoor3d.
	// Floor: the SVG (minus depts) as one texture. Depts: one ExtrudeGeometry each.
	// Pins: HTML buttons projected from 3D each frame. Camera: same rx/ry/rz/pan/scale as CSS.
	function initIndoor3D() {
		if (_indoorReady || _indoorIniting) return;
		var lgLevel = document.querySelector('.level--1');
		var mainEl = document.querySelector('.main');
		if (!lgLevel || !mainEl) return;
		var svg = lgLevel.querySelector('svg');
		var deptRoot = svg && svg.querySelector('#deparment_space');
		if (!svg || !deptRoot) return;
		_indoorIniting = true;
		var canvas = document.getElementById('indoor3d-canvas');
		if (!canvas) {
			canvas = document.createElement('canvas');
			canvas.id = 'indoor3d-canvas';
			canvas.setAttribute('aria-hidden', 'true');
			mainEl.appendChild(canvas);
		}
		var pinsHost = document.getElementById('i3d-pins');
		if (!pinsHost) {
			pinsHost = document.createElement('div');
			pinsHost.id = 'i3d-pins';
			mainEl.appendChild(pinsHost);
		}
		import('three').then(function(THREE) {
			try {
				var vb = svg.viewBox && svg.viewBox.baseVal ? svg.viewBox.baseVal : { x: 0, y: 0, width: 963.64, height: 1169.09 };
				var vbW = vb.width, vbH = vb.height;
				// same units as the CSS stack: .levels is 96vmin wide, cap 3.6vmin, perspective 3500px
				function vminPx() { return Math.min(window.innerWidth, window.innerHeight) / 100; }
				function pxPerUnit() { return 96 * vminPx() / vbW; }
				var depthU = 4.2 * vbW / 96;
				var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
				renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
				renderer.setClearColor(0x000000, 0);
				var scene = new THREE.Scene();
				var camera = new THREE.PerspectiveCamera(30, 1, 1, 10000);
				camera.position.set(0, 0, 3500);
				camera.lookAt(0, 0, 0);
				// CSS order: rotateX(rx) rotateZ(rz) rotateY(ry) translateZ(-15vmin) translate(pan) scale(s)
				// root = screen-space pan wrapper; outer = rotation pivot at floor center; content = lift+scale+geometry
				var root = new THREE.Group();
				var outer = new THREE.Group();
				outer.rotation.order = 'XZY';
				var content = new THREE.Group();
				outer.add(content);
				root.add(outer);
				scene.add(root);
				scene.add(new THREE.AmbientLight(0xffffff, 0.45));
				var sun = new THREE.DirectionalLight(0xffffff, 0.9);
				sun.position.set(300, -400, 900);
				scene.add(sun);

				function shapePoints(el) {
					var tag = (el.tagName || 'path').toLowerCase();
					var pts = [], i;
					if (tag === 'rect') {
						var x = parseFloat(el.getAttribute('x')) || 0, y = parseFloat(el.getAttribute('y')) || 0;
						var w = parseFloat(el.getAttribute('width')) || 0, h = parseFloat(el.getAttribute('height')) || 0;
						return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
					}
					if (tag === 'polygon') {
						var nums = (el.getAttribute('points') || '').trim().split(/[\s,]+/).map(parseFloat).filter(function(v) { return !isNaN(v); });
						for (i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
						return pts;
					}
					try {
						var len = el.getTotalLength();
						var samples = Math.max(16, Math.ceil(len / 6));
						for (i = 0; i < samples; i++) {
							var p = el.getPointAtLength(i / samples * len);
							pts.push([p.x, p.y]);
						}
					} catch (e) {}
					return pts;
				}

				var floorPlanes = [];
				// floor planes: G (SVG minus depts) + template L1..L9 stacked at the CSS offsets (5vmin per level)
				function addFloorPlane(src, zU, skipDepts, opacity, lvl) {
					var vbS = src.viewBox && src.viewBox.baseVal && src.viewBox.baseVal.width ? src.viewBox.baseVal : { x: 0, y: 0, width: vbW, height: vbH };
					var s = vbW / vbS.width;
					var pw = vbS.width * s, ph = vbS.height * s;
					var clone = src.cloneNode(true);
					// copy the page's computed fills into the clone (the image can't see page CSS)
					var o = src.querySelectorAll('*'), c = clone.querySelectorAll('*');
					for (var k = 0; k < o.length && k < c.length; k++) {
						var cs = getComputedStyle(o[k]);
						c[k].setAttribute('style', 'fill:' + cs.fill + ';fill-opacity:' + cs.fillOpacity + ';stroke:' + cs.stroke + ';stroke-width:' + cs.strokeWidth + ';stroke-opacity:' + cs.strokeOpacity);
					}
					if (skipDepts) { var dr = clone.querySelector('#deparment_space'); if (dr) dr.parentNode.removeChild(dr); }
					clone.setAttribute('width', vbS.width * 2);
					clone.setAttribute('height', vbS.height * 2);
					var img = new Image();
					img.onload = function() {
						var cv = document.createElement('canvas');
						cv.width = vbS.width * 2; cv.height = vbS.height * 2;
						cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
						var mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: opacity, depthWrite: false });
						var pl = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat);
						pl.userData.lvl = lvl;
						pl.userData.baseOpacity = opacity;
						// top edge aligned with the G plate (same as the CSS levels: top-left aligned, 96vmin wide)
						pl.position.set(0, 0, zU); // center-aligned (v113)
						// single-floor (v112): only G (level 1) visible initially; __updateI3dFloors refines on toggle
						try {
							var _activeInit = (isExpanded && selectedLevel) ? selectedLevel : 1;
							pl.visible = (lvl === _activeInit);
						} catch (e) {}
						content.add(pl);
						floorPlanes.push(pl);
					};
					img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
				}
				addFloorPlane(svg, 0, true, 1, 1);
				for (var lv = 2; lv <= 10; lv++) {
					var tsvg = document.querySelector('.level--' + lv + ' svg');
					if (tsvg) addFloorPlane(tsvg, (lv - 1) * 5 * vbW / 96, false, 0.35, lv);
				}
				window.__i3dFloors = floorPlanes;
				// single-floor rendering (v112): only the active floor's plane shows — no stacked "layer cake"
				window.__updateI3dFloors = function() {
					var activeLvl = (isExpanded && selectedLevel) ? selectedLevel : 1; // 1 = G (default floor with departments)
					floorPlanes.forEach(function(pl) {
						pl.visible = (pl.userData.lvl === activeLvl);
					});
					meshes.forEach(function(m) { m.visible = m.userData.gid && FLOOR_TO_LEVEL[floorOfSasmecId(m.userData.gid)] === activeLvl; });
				};

				// depts: one extruded mesh per shape; caps = group 0 (top), sides = group 1
				// Generalized (v113): process ALL floors that have #deparment_space, not just G
				var meshes = [], anchors = {}, pinEls = [];
				for (var fi = 1; fi <= 10; fi++) {
					var floorLevel = document.querySelector('.level--' + fi);
					if (!floorLevel) continue;
					var floorSvg = floorLevel.querySelector('svg');
					if (!floorSvg) continue;
					var floorDeptRoot = floorSvg.querySelector('#deparment_space');
					if (!floorDeptRoot) continue;
					var floorVb = (floorSvg.viewBox && floorSvg.viewBox.baseVal && floorSvg.viewBox.baseVal.width) ? floorSvg.viewBox.baseVal : { width: vbW, height: vbH };
					var fvbW = floorVb.width, fvbH = floorVb.height;
					var fScale = vbW / fvbW; // scale floor coords to G's coordinate space
					var floorCode = (fi === 1) ? 'G' : 'L' + (fi - 1);
					var floorDcls = deptFillClass(floorSvg);
					var floorDeptGroups = floorDeptRoot.querySelectorAll('g[id^="_"]');
					for (var gi = 0; gi < floorDeptGroups.length; gi++) {
						var mm = (floorDeptGroups[gi].getAttribute('id') || '').match(/^_(\d+)\./);
						if (!mm) continue;
						var n = parseInt(mm[1], 10);
						var gid = floorCode + '-' + (n < 10 ? '0' + n : n);
						var shapes = floorDeptGroups[gi].querySelectorAll('path.' + floorDcls + ', rect.' + floorDcls + ', polygon.' + floorDcls);
						for (var si = 0; si < shapes.length; si++) {
							var pts = shapePoints(shapes[si]);
							if (pts.length < 3) continue;
							var sh = new THREE.Shape();
							for (var pi = 0; pi < pts.length; pi++) {
								var sx = (pts[pi][0] - fvbW / 2) * fScale, sy = -(pts[pi][1] - fvbH / 2) * fScale;
								if (pi === 0) sh.moveTo(sx, sy); else sh.lineTo(sx, sy);
							}
							var mesh = new THREE.Mesh(
								new THREE.ExtrudeGeometry(sh, { depth: depthU, bevelEnabled: false }),
								[new THREE.MeshLambertMaterial({ color: 0x9ddce0 }), new THREE.MeshLambertMaterial({ color: 0x1e5c61 })]
							);
							mesh.userData.gid = gid;
							mesh.userData.lvl = fi;
							// sit the extrusion on its floor plane (zU), not at the origin
							var zU = (fi - 1) * 5 * vbW / 96;
							mesh.position.z = zU;
							content.add(mesh);
							meshes.push(mesh);
						}
					}
				}
				meshes.forEach(function(m) {
					m.geometry.computeBoundingBox();
					var g = m.userData.gid;
					if (!anchors[g]) anchors[g] = new THREE.Box3();
					anchors[g].union(m.geometry.boundingBox);
				});


				// pins: from all floors that have meshes, placed by projection
				var srcPins = document.querySelectorAll('.level .pin[data-space]');
				for (var pk = 0; pk < srcPins.length; pk++) {
					var gidP = srcPins[pk].getAttribute('data-space');
					var bx = anchors[gidP];
					if (!bx) continue;
					var btn = document.createElement('button');
					btn.type = 'button';
					btn.className = 'i3d-pin';
					btn.setAttribute('data-space', gidP);
					btn.setAttribute('data-category', srcPins[pk].getAttribute('data-category') || '1');
					btn.setAttribute('aria-label', gidP);
					var icon = srcPins[pk].querySelector('.pin__icon');
					btn.innerHTML = '<span class="pin__icon">' + (icon ? icon.innerHTML : '') + '</span>';
					btn.addEventListener('click', i3dOpener(gidP));
					pinsHost.appendChild(btn);
					var pinLvl = FLOOR_TO_LEVEL[floorOfSasmecId(gidP)] || 1;
					var pinZU = (pinLvl - 1) * 5 * vbW / 96;
					pinEls.push({ el: btn, gid: gidP, lvl: pinLvl, local: new THREE.Vector3((bx.min.x + bx.max.x) / 2, (bx.min.y + bx.max.y) / 2, bx.max.z + pinZU) });
				}
				try { updateI3dPins(); } catch (eI) {}

				var view = window.__i3dState || { rx: 70, ry: 0, rz: -45, scale: 1, panX: 0, panY: 0 };
				var W = 1, H = 1, selGid = null;
				function applyView() {
					var D = Math.PI / 180;
					// CSS is y-down, Three is y-up: X and Z tilts flip sign, Y yaw does not
					// root carries screen-space pan; outer is the rotation pivot at floor center;
					// content carries the lift (translateZ) + scale + geometry.
					outer.rotation.set(-view.rx * D, view.ry * D, -view.rz * D, 'XZY');
					content.position.set(0, 0, -15 * vminPx());
					content.scale.setScalar(pxPerUnit() * view.scale);
					root.position.set(view.panX, -view.panY, 0);
				}
				function layout() {
					var r = mainEl.getBoundingClientRect();
					W = r.width || window.innerWidth; H = r.height || window.innerHeight;
					renderer.setSize(W, H, false);
					camera.aspect = W / H;
					camera.fov = 2 * Math.atan((H / 2) / 3500) * 180 / Math.PI;
					camera.updateProjectionMatrix();
					applyView();
				}
				window.__i3dSync = function() { view = window.__i3dState || view; applyView(); };
				window.__i3dSelect = function(gid) {
					selGid = gid || null;
					meshes.forEach(function(m) {
						var on = !!selGid && m.userData.gid === selGid;
						m.material[0].color.set(on ? 0xffeb3b : 0x9ddce0);
						m.material[1].color.set(on ? 0xfbc02d : 0x1e5c61);
					});
					pinEls.forEach(function(p) { p.el.classList.toggle('i3d-pin--active', !!selGid && p.gid === selGid); });
				};
				var ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
				mainEl.addEventListener('click', function(ev) {
					if (ev.target.closest && ev.target.closest('.mallnav, .content, .i3d-pin, .sidebar-toggle, .search, .spaces-list, button')) return;
					var r = canvas.getBoundingClientRect();
					mouse.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
					mouse.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
					ray.setFromCamera(mouse, camera);
					var hits = ray.intersectObjects(meshes, false);
					if (hits.length) { openContent(hits[0].object.userData.gid); return; }
					var fhits = ray.intersectObjects(floorPlanes, false);
					if (fhits.length) {
						var lvl = fhits[0].object.userData.lvl;
						if (lvl) showLevel(lvl);
					}
				});
				function frame() {
					requestAnimationFrame(frame);
					if (!document.body.classList.contains('indoor3d-depts')) return;
					scene.updateMatrixWorld(true);
					renderer.render(scene, camera);
					var activeLvl = (isExpanded && selectedLevel) ? selectedLevel : 1;
					pinEls.forEach(function(p) {
						if (p.lvl !== activeLvl) { p.el.style.display = 'none'; return; }
						p.el.style.display = '';
						var v = p.local.clone().applyMatrix4(content.matrixWorld).project(camera);
						p.el.style.left = ((v.x + 1) / 2 * W).toFixed(1) + 'px';
						p.el.style.top = ((1 - v.y) / 2 * H).toFixed(1) + 'px';
					});
				}
				layout();
				if (window.ResizeObserver) new ResizeObserver(layout).observe(mainEl);
				else window.addEventListener('resize', layout);
				frame();
				_indoorReady = true; _indoorIniting = false;
			} catch (e) {
				_indoorIniting = false;
				try { console.warn('[sasmec] indoor3d failed', e); } catch (e2) {}
			}
		}).catch(function(e) {
			_indoorIniting = false;
			try { console.warn('[sasmec] indoor3d import failed', e); } catch (e2) {}
		});
	}
	function initWebglExtrude() {
		var lgLevel = document.querySelector('.level--1');
		var mallEl = document.querySelector('.mall');
		if (!lgLevel || !mallEl) return;
		if (_webglReady || _webglIniting) return;
		_webglIniting = true;
		var svg = lgLevel.querySelector('svg');
		var deptRoot = svg && svg.querySelector('#deparment_space');
		if (!svg || !deptRoot) { _webglIniting = false; return; }
		var canvas = document.getElementById('webgl-canvas');
		if (!canvas) {
			canvas = document.createElement('canvas');
			canvas.id = 'webgl-canvas';
			canvas.setAttribute('aria-hidden', 'true');
			mallEl.appendChild(canvas);
		}
		import('three').then(function(THREE) {
			try {
				var sw = lgLevel.clientWidth || 600;
				var sh = lgLevel.clientHeight || 400;
				var dpr = window.devicePixelRatio || 1;
				var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
				renderer.setPixelRatio(Math.min(dpr, 2));
				// level is 96x64vmin, canvas matches it via CSS; use its px size
				var rect = canvas.getBoundingClientRect();
				sw = rect.width || sw; sh = rect.height || sh;
				renderer.setSize(sw, sh, false);
				renderer.setClearColor(0x000000, 0);
				var scene = new THREE.Scene();
				// perspective matching CSS  perspective:3500px
				var perspPx = 3500;
				var fov = 2 * Math.atan((sh/2) / perspPx) * 180 / Math.PI;
				if (fov < 8) fov = 10; if (fov > 45) fov = 35;
				var camera = new THREE.PerspectiveCamera(fov, sw/sh, 1, 4000);
				camera.position.set(sw/2, sh/2, perspPx);
				camera.lookAt(sw/2, sh/2, 0);
				scene.add(new THREE.AmbientLight(0xffffff, 0.92));
				var dir = new THREE.DirectionalLight(0xffffff, 0.6);
				dir.position.set(sw*0.7, sh*0.2, 900);
				scene.add(dir);
				var vb = svg.viewBox && svg.viewBox.baseVal ? svg.viewBox.baseVal : { x:0,y:0,width:963.64,height:1169.09 };
				var vbW = vb.width || 963.64, vbH = vb.height || 1169.09;
				var scale = sw / vbW;
				var capHPx = 3.6 * (Math.min(window.innerWidth, window.innerHeight)/100);
				var depth = capHPx;
				// group that mimics CSS freestyle (rx/ry/rz/pan/scale)
				var group = new THREE.Group();
				scene.add(group);
				var matTop = new THREE.MeshLambertMaterial({ color: 0x9ddce0 });
				var matSide = new THREE.MeshLambertMaterial({ color: 0x1e5c61 });
				// floor plane
				var floorGeo = new THREE.PlaneGeometry(vbW*1.55, vbH*1.45);
				var floorMat = new THREE.MeshLambertMaterial({ color: 0xf0f0f0, transparent:true, opacity:0.85 });
				var floor = new THREE.Mesh(floorGeo, floorMat);
				floor.position.set(0, 0, -1);
				scene.add(floor);
				var groups = deptRoot.querySelectorAll('g[id^="_"]');
				groups.forEach(function(g) {
					var gid = g.getAttribute('id')||'';
					var mm = gid.match(/^_(\d+)\./);
					if (!mm) return;
					var wDcls = deptFillClass(svg);
					var fills = g.querySelectorAll('path.' + wDcls + ', rect.' + wDcls + ', polygon.' + wDcls);
					fills.forEach(function(shape) {
						var tag = (shape.tagName||'path').toLowerCase();
						var pts = [];
						if (tag === 'rect') {
							var rx = parseFloat(shape.getAttribute('x'))||0, ry = parseFloat(shape.getAttribute('y'))||0;
							var rw = parseFloat(shape.getAttribute('width'))||0, rh = parseFloat(shape.getAttribute('height'))||0;
							pts = [[rx,ry],[rx+rw,ry],[rx+rw,ry+rh],[rx,ry+rh]];
						} else if (tag === 'polygon') {
							var str = shape.getAttribute('points')||'';
							var nums = str.trim().split(/[\s,]+/).map(parseFloat).filter(function(v){return !isNaN(v);});
							for (var i=0;i+1<nums.length;i+=2) pts.push([nums[i], nums[i+1]]);
						} else {
							try {
								var len = shape.getTotalLength();
								if (!len) return;
								var samples = Math.max(16, Math.ceil(len/6));
								for (var si=0; si<samples; si++) {
									var t = si / samples * len;
									var pt = shape.getPointAtLength(t);
									pts.push([pt.x, pt.y]);
								}
							} catch (e2) { return; }
						}
						if (pts.length < 3) return;
						var shape2 = new THREE.Shape();
						for (var pi=0; pi<pts.length; pi++) {
							var x = (pts[pi][0] - vb.x) * scale;
							var y = sh - (pts[pi][1] - vb.y) * scale; // flip Y to match Three Y up
							if (pi===0) shape2.moveTo(x, y);
							else shape2.lineTo(x, y);
						}
						shape2.closePath();
						var geo = new THREE.ExtrudeGeometry(shape2, { depth: depth, bevelEnabled: false });
						var mesh = new THREE.Mesh(geo, [matSide, matTop]);
						group.add(mesh);
					});
				});
				// ground plane (level footprint) for reference — same size as level
				var grp = group;
				function syncWebgl() {
					try {
						var rx = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rx')) || 70;
						var ry = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ry')) || 0;
						var rz = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rz')) || -45;
						// match CSS order: rotateX(rx) rotateZ(rz) rotateY(ry) around centre of level
						grp.position.set(sw/2, sh/2, -15 * (Math.min(window.innerWidth, window.innerHeight)/100));
						grp.rotation.order = 'XZY';
						grp.rotation.x = rx * Math.PI/180;
						grp.rotation.z = rz * Math.PI/180;
						grp.rotation.y = ry * Math.PI/180;
						// pan/scale come from .levels transform: translate(pan) scale3d
						var levelsEl = document.querySelector('.levels');
						var tx = 0, ty = 0, sc = 1;
						try {
							var tr = getComputedStyle(levelsEl).transform;
							// we track pan/scale via JS vars instead — read from CSS vars if needed
							var panMatch = (levelsEl.style.transform||'').match(/translate\(([^,]+)px,([^)]+)px\)/);
							if (panMatch) { tx = parseFloat(panMatch[1])||0; ty = parseFloat(panMatch[2])||0; }
							var scMatch = (levelsEl.style.transform||'').match(/scale3d\(([^,]+),/);
							if (scMatch) sc = parseFloat(scMatch[1])||1;
						} catch (e5) {}
						// apply pan in screen px scaled to world
						grp.position.x += tx;
						grp.position.y -= ty; // Three Y up
						grp.scale.set(sc, sc, sc);
					} catch (e6) {}
				}
				syncWebgl();
				renderer.render(scene, camera);
				_webglReady = true; _webglScene = scene; _webglRenderer = renderer; _webglCamera = camera; _webglGroup = group;
				_webglIniting = false;
				// hook into existing freestyle rAF — wrap apply/rebuild
				var _origSchedule = window.requestAnimationFrame;
				// poll CSS vars each frame while dragging
				function webglLoop() {
					try { if (document.body.classList.contains('webgl-depts')) { syncWebgl(); renderer.render(scene, camera); } } catch (e7) {}
					requestAnimationFrame(webglLoop);
				}
				webglLoop();
				var ro = window.ResizeObserver ? new ResizeObserver(function() {
					try {
						var r2 = canvas.getBoundingClientRect();
						var nw = r2.width, nh = r2.height;
						if (!nw || !nh) return;
						renderer.setSize(nw, nh, false);
						camera.aspect = nw/nh;
						var fov2 = 2 * Math.atan((nh/2)/3500) *180/Math.PI;
						if (fov2 < 8) fov2 = 10; if (fov2 > 45) fov2 = 35;
						camera.fov = fov2; camera.updateProjectionMatrix();
						camera.position.set(nw/2, nh/2, 3500);
						camera.lookAt(nw/2, nh/2, 0);
					} catch (e8) {}
				}) : null;
				if (ro) ro.observe(canvas);
			} catch (e) { _webglIniting = false; }
		}).catch(function(){ _webglIniting = false; });
	}
	// alias for older call sites
	function setFlat(on, persist) { setExtrusionMode(on ? 'flat' : 'fake', persist); }

	// --- map gestures: mouse-left pans, mouse-right orbits; touch keeps one-finger orbit ---
	function initDragRotate() {
		var mainEl = document.querySelector('.main');
		if (!mainEl || !mallLevelsEl) return;

		var rx = 70, ry = 0, rz = -45;
		var scale = 1;
		var panX = 0, panY = 0, basePanX = 0, basePanY = 0, isPan = false;
		var startX = 0, startY = 0, baseRX = rx, baseRY = ry, baseRZ = rz;
		var isPointerDown = false, hasMoved = false, activeButton = 0;
		var pendingRX = rx, pendingRY = ry, pendingRZ = rz, rafId = 0;
		var pointers = new Map();
		var pendingPanX = 0, pendingPanY = 0;
		var pendingScale = 1;
		var pinchStartDist = 0, pinchStartScale = 1, pinchMidX = 0, pinchMidY = 0;
		var lastTapTime = 0;
		// pan clamp in screen px — floor can shift but never get lost off-screen
		function panLimit() { try { return Math.min(window.innerWidth, window.innerHeight) * 0.4; } catch (e) { return 400; } }

		function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }

		function apply() {
			document.documentElement.style.setProperty('--rx', rx + 'deg');
			document.documentElement.style.setProperty('--ry', ry + 'deg');
			document.documentElement.style.setProperty('--rz', rz + 'deg');
			var tiltScale = 0.65 + 0.35 * Math.sin(rx * Math.PI / 180);
			document.documentElement.style.setProperty('--pin-scale', (tiltScale * scale).toFixed(3));
		}

		function rebuildTx() {
			panX = pendingPanX; panY = pendingPanY;
			// pan first = screen-space (moves with the mouse, not rotated by rx/rz/ry)
			var baseTx = 'translate(' + panX + 'px,' + panY + 'px) rotateX(var(--rx, 70deg)) rotateZ(var(--rz, -45deg)) rotateY(var(--ry, 0deg)) translateZ(-15vmin) scale3d(' + scale + ',' + scale + ',1)';
			mallLevelsEl.style.transform = baseTx;
			mallLevelsEl.style.webkitTransform = baseTx;
			var rsv = document.querySelector('.surroundings');
			if (rsv) { rsv.style.transform = baseTx; rsv.style.webkitTransform = baseTx; }
			window.__i3dState = { rx: rx, ry: ry, rz: rz, scale: scale, panX: panX, panY: panY };
			if (window.__i3dSync) window.__i3dSync();
		}
		function applyScale(newScale) {
			scale = clamp(newScale, 0.5, 2.0);
			pendingScale = scale;
			rebuildTx();
			var tiltScale = 0.65 + 0.35 * Math.sin(rx * Math.PI / 180);
			document.documentElement.style.setProperty('--pin-scale', (tiltScale * scale).toFixed(3));
		}

		function scheduleApply() {
			if (rafId) return;
			rafId = requestAnimationFrame(function() {
				rafId = 0;
				rx = pendingRX;
				ry = pendingRY;
				rz = pendingRZ;
				apply();
				applyScale(pendingScale);
			});
		}

		function getDistance(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.hypot(dx, dy); }
		function getMid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
		function capturePointer(ev) {
			try {
				if (mainEl.setPointerCapture) mainEl.setPointerCapture(ev.pointerId);
			} catch (e) {}
		}

		mainEl.addEventListener('pointerdown', function(ev) {
			if (ev.pointerType === 'mouse' && ev.button !== 0 && ev.button !== 1 && ev.button !== 2) return;
			if (ev.target.closest && ev.target.closest('.mallnav, .spaces-list, .search, .content, .content__button')) return;
			if (ev.target.closest && ev.target.closest('.pin, .i3d-pin')) return;
			// touch double-tap to reset (only tap-tap, not drag-then-tap)
			if (ev.pointerType !== 'mouse' && pointers.size === 0) {
				var now = Date.now();
				if (now - lastTapTime < 300) {
					pendingRX = 70; pendingRY = 0; pendingRZ = -45;
					rx = 70; ry = 0; rz = -45; panX = 0; panY = 0; pendingPanX = 0; pendingPanY = 0; apply();
					applyScale(1);
					lastTapTime = 0;
					return;
				}
			}
			pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
			if (pointers.size === 1) {
				isPointerDown = true;
				hasMoved = false;
				activeButton = ev.button;
				startX = ev.clientX;
				startY = ev.clientY;
				baseRX = rx; baseRY = ry; baseRZ = rz; basePanX = panX; basePanY = panY;
				isPan = ev.pointerType === 'mouse' && ((ev.button === 0 && !ev.shiftKey) || ev.button === 1);
				pendingRX = rx; pendingRY = ry; pendingRZ = rz;
			} else if (pointers.size === 2) {
				hasMoved = true;
				mainEl.classList.add('is-dragging');
				var pts = Array.from(pointers.values());
				pinchStartDist = getDistance(pts[0], pts[1]) || 1;
				pinchStartScale = scale;
				var mid = getMid(pts[0], pts[1]);
				pinchMidX = mid.x; pinchMidY = mid.y;
				basePanX = panX; basePanY = panY;
				pendingRX = rx; pendingRY = ry; pendingRZ = rz;
			}
			if (activeButton === 2 || activeButton === 1) ev.preventDefault();
		});

		mainEl.addEventListener('contextmenu', function(ev) {
			if (ev.target.closest && ev.target.closest('.mallnav, .spaces-list, .search, .content, .content__button, .pin, .i3d-pin, button')) return;
			if (activeButton === 2) ev.preventDefault();
		});

		mainEl.addEventListener('pointermove', function(ev) {
			if (!pointers.has(ev.pointerId)) return;
			pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
			if (pointers.size === 2) {
				capturePointer(ev);
				var pts = Array.from(pointers.values());
				var dist = getDistance(pts[0], pts[1]) || 1;
				var mid = getMid(pts[0], pts[1]);
				// pinch zoom + two-finger drag pan (midpoint delta)
				var mdx = mid.x - pinchMidX;
				var mdy = mid.y - pinchMidY;
				var lim = panLimit();
				pendingPanX = clamp(basePanX + mdx, -lim, lim);
				pendingPanY = clamp(basePanY + mdy, -lim, lim);
				pendingScale = pinchStartScale * (dist / pinchStartDist);
				scheduleApply();
				ev.preventDefault();
				return;
			}
			if (!isPointerDown) return;
			var dx = ev.clientX - startX;
			var dy = ev.clientY - startY;
			if (!hasMoved && Math.hypot(dx, dy) > 2) {
				hasMoved = true;
				mainEl.classList.add('is-dragging');
				capturePointer(ev);
			}
			if (!hasMoved) return;
			if (isPan) {
				var lim1 = panLimit();
				pendingPanX = clamp(basePanX + dx, -lim1, lim1);
				pendingPanY = clamp(basePanY + dy, -lim1, lim1);
				scheduleApply();
			} else {
				// Keep the former left-drag orbit math; right-drag now invokes it.
				// Free spin on rz; fence tilt so the map cannot turn underneath.
				pendingRZ = baseRZ - dx * 0.30;
				pendingRX = clamp(baseRX - dy * 0.30, 10, 85);
			}
			scheduleApply();
			ev.preventDefault();
		});

		function endPointer(ev) {
			if (pointers.has(ev.pointerId)) {
				pointers.delete(ev.pointerId);
			}
			if (pointers.size === 1) {
				// continue single-finger orbit from remaining pointer
				var remaining = Array.from(pointers.values())[0];
				startX = remaining.x; startY = remaining.y;
				baseRX = pendingRX; baseRY = pendingRY; baseRZ = pendingRZ; basePanX = panX; basePanY = panY; isPan = ev.ctrlKey || ev.metaKey || activeButton === 1;
				rx = pendingRX; ry = pendingRY; rz = pendingRZ; apply();
				isPointerDown = true;
				hasMoved = false;
				activeButton = 0;
				return;
			}
			if (!isPointerDown) return;
			isPointerDown = false;
			mainEl.classList.remove('is-dragging');
			if (hasMoved) {
				if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
				rx = pendingRX; ry = pendingRY; rz = pendingRZ; apply();
				rebuildTx();
				lastTapTime = 0;
				hasMoved = false;
				var block = function(e) {
					e.stopPropagation();
					e.preventDefault();
					mainEl.removeEventListener('click', block, true);
				};
				mainEl.addEventListener('click', block, true);
				setTimeout(function(){ mainEl.removeEventListener('click', block, true); }, 0);
			} else {
				// was a tap, not a drag — remember for double-tap
				if (ev.pointerType !== 'mouse') lastTapTime = Date.now();
			}
			hasMoved = false;
		}
		mainEl.addEventListener('pointerup', endPointer);
		mainEl.addEventListener('pointercancel', endPointer);

		mainEl.addEventListener('dblclick', function(ev) {
			if (ev.target.closest && ev.target.closest('.pin, .level')) return;
			pendingRX = 70; pendingRY = 0; pendingRZ = -45;
			rx = 70; ry = 0; rz = -45; panX = 0; panY = 0; pendingPanX = 0; pendingPanY = 0; apply();
			applyScale(1);
		});

		document.documentElement.style.setProperty('--pin-scale', '1');
		mainEl.addEventListener('wheel', function(ev) {
			if (ev.target.closest && ev.target.closest('.spaces-list, .content')) return;
			ev.preventDefault();
			var delta = ev.deltaY > 0 ? -0.06 : 0.06;
			classie.add(mainEl, 'is-zooming');
			try { if (mainEl._zoomT) { clearTimeout(mainEl._zoomT); } } catch (e) {}
			mainEl._zoomT = setTimeout(function() { classie.remove(mainEl, 'is-zooming'); mainEl._zoomT = null; }, 160);
			applyScale(scale + delta);
		}, { passive: false });

		apply();
		initSvgLayerPins();
		initDeptExtrude();
	}

	function initSvgLayerPins() {
		// pin placement that fixed LG drift: scale = real SVG width / viewBox width, px left/top. Apply to all levels (G/L1..L9) so L1 uses same math.
		mallLevels.forEach(function(levelEl, idx) {
			var svg = levelEl.querySelector('svg');
			var pinsWrap = levelEl.querySelector('.level__pins');
			if (!svg || !pinsWrap) return;
			pinsWrap.style.display = 'block';
			var vb = svg.viewBox && svg.viewBox.baseVal ? svg.viewBox.baseVal : {width:963.64,height:1169.09,x:0,y:0};
			var vw = vb.width || 963.64, vh = vb.height || 1169.09;
			var floor = LEVEL_TO_FLOOR[idx+1];
			if (!floor) return;
			function placePinsForLevel() {
				var svgCS = getComputedStyle(svg);
				var sw = parseFloat(svgCS.width), sh = parseFloat(svgCS.height);
				if (!sw || !sh) { requestAnimationFrame(placePinsForLevel); return; }
				var scale = sw / vw;
				var offX = 0, offY = 0;
				var deptGroups = svg.querySelectorAll('g[id^="_"]');
				deptGroups.forEach(function(g) {
					var id = g.getAttribute('id') || '';
					var m = id.match(/^_(\d+)\./);
					if (!m) return;
					var n = parseInt(m[1], 10);
					var gid = floor + '-' + (n < 10 ? '0' + n : n);
					var pin = pinsWrap.querySelector('.pin[data-space="' + gid + '"]');
					if (!pin) return;
					try {
						var shape = g.querySelector('path, rect, polygon');
						var cx, cy;
						if (shape) {
							var tag = shape.tagName.toLowerCase();
							if (tag === 'rect') {
								var x = parseFloat(shape.getAttribute('x'))||0, y = parseFloat(shape.getAttribute('y'))||0;
								var w = parseFloat(shape.getAttribute('width'))||0, h = parseFloat(shape.getAttribute('height'))||0;
								cx = x + w/2; cy = y + h/2;
							} else if (tag === 'polygon') {
								var ptsStr = shape.getAttribute('points')||'';
								var nums = ptsStr.trim().split(/[\s,]+/).map(parseFloat).filter(function(v){return !isNaN(v);});
								var pts = [];
								for (var i=0;i+1<nums.length;i+=2) pts.push([nums[i], nums[i+1]]);
								if (pts.length >= 3) {
									var area=0, cxs=0, cys=0;
									for (var i=0;i<pts.length;i++) {
										var p1=pts[i], p2=pts[(i+1)%pts.length];
										var cross = p1[0]*p2[1] - p2[0]*p1[1];
										area += cross;
										cxs += (p1[0]+p2[0])*cross;
										cys += (p1[1]+p2[1])*cross;
									}
									area *= 0.5;
									if (Math.abs(area) > 1e-6) { cx = cxs/(6*area); cy = cys/(6*area); }
									else { var bb=shape.getBBox(); cx=bb.x+bb.width/2; cy=bb.y+bb.height/2; }
								} else { var bb=shape.getBBox(); cx=bb.x+bb.width/2; cy=bb.y+bb.height/2; }
							} else { var bb=shape.getBBox(); cx=bb.x+bb.width/2; cy=bb.y+bb.height/2; }
						} else { var bb=g.getBBox(); cx=bb.x+bb.width/2; cy=bb.y+bb.height/2; }
						var px = offX + (cx - vb.x) * scale;
						var py = offY + (cy - vb.y) * scale;
						pin.style.left = px.toFixed(1) + 'px';
						pin.style.top = py.toFixed(1) + 'px';
						pin.style.transform = '';
						pin.setAttribute('data-layer', id);
					} catch (e) {}
				});
			}
			placePinsForLevel();
			var obs = new MutationObserver(function(){ if (levelEl.classList.contains('level--current')) requestAnimationFrame(placePinsForLevel); });
			obs.observe(levelEl, {attributes:true, attributeFilter:['class']});
			var ro = window.ResizeObserver ? new ResizeObserver(function(){ requestAnimationFrame(placePinsForLevel); }) : null;
			if (ro) ro.observe(pinsWrap);
			else window.addEventListener('resize', function(){ requestAnimationFrame(placePinsForLevel); });
			window.addEventListener('load', placePinsForLevel);
			setTimeout(placePinsForLevel, 400);
			setTimeout(placePinsForLevel, 1200);
		});
	}
	function initDeptExtrude() {
		var lgLevel = document.querySelector('.level--1');
		if (!lgLevel || lgLevel.querySelector('.dept-extrude')) return;
		var svg = lgLevel.querySelector('svg');
		var deptRoot = svg && svg.querySelector('#deparment_space');
		if (!svg || !deptRoot) return;
		var dcls = deptFillClass(svg);
		var fills = deptRoot.querySelectorAll('path.' + dcls + ', rect.' + dcls + ', polygon.' + dcls);
		if (!fills.length) return;
		var NS = 'http://www.w3.org/2000/svg';
		var vb = svg.getAttribute('viewBox') || '0 0 963.64 1169.09';
		var walls = 22, capH = 3.6, step = capH / (walls + 1);
		var pinsWrap = lgLevel.querySelector('.level__pins');
		var i, j, k;
		for (i = walls; i >= 1; i--) {
			var c = document.createElementNS(NS, 'svg');
			c.setAttribute('viewBox', vb);
			c.setAttribute('class', 'dept-extrude');
			c.setAttribute('aria-hidden', 'true');
			for (j = 0; j < fills.length; j++) {
				var tag = (fills[j].tagName || 'path').toLowerCase();
				var s = document.createElementNS(NS, tag);
				var at = fills[j].attributes;
				for (k = 0; k < at.length; k++) {
					if (at[k].name === 'class' || at[k].name === 'style') continue;
					s.setAttribute(at[k].name, at[k].value);
				}
				s.setAttribute('class', 'dept-side');
				c.appendChild(s);
			}
			var tz = 'translateZ(' + (i * step).toFixed(2) + 'vmin)';
			c.style.transform = tz;
			c.style.webkitTransform = tz;
			if (pinsWrap) lgLevel.insertBefore(c, pinsWrap);
			else lgLevel.appendChild(c);
		}
		var cap = document.createElementNS(NS, 'svg');
		cap.setAttribute('viewBox', vb);
		cap.setAttribute('class', 'dept-extrude dept-cap');
		cap.setAttribute('aria-hidden', 'true');
		var kids = deptRoot.children;
		for (i = 0; i < kids.length; i++) {
			var g = kids[i].cloneNode(true);
			g.removeAttribute('id');
			var gid = kids[i].getAttribute('id') || '';
			var m = gid.match(/^_(\d+)\./);
			if (m) g.setAttribute('data-n', m[1]);
			cap.appendChild(g);
		}
		var cz = 'translateZ(' + capH.toFixed(2) + 'vmin)';
		cap.style.transform = cz;
		cap.style.webkitTransform = cz;
		if (pinsWrap) lgLevel.insertBefore(cap, pinsWrap);
		else lgLevel.appendChild(cap);
		if (pinsWrap) {
			var pz = 'translateZ(' + capH.toFixed(2) + 'vmin)';
			pinsWrap.style.transform = pz;
			pinsWrap.style.webkitTransform = pz;
		}
		initDeptExtrudeReal(lgLevel, svg, deptRoot, vb, capH);
	}
	function initDeptExtrudeReal(lgLevel, svg, deptRoot, vbAttr, capH) {
		if (!lgLevel || lgLevel.querySelector('.dept-extrude-real-wrap')) return;
		try {
			var NS = 'http://www.w3.org/2000/svg';
			var vb = vbAttr || svg.getAttribute('viewBox') || '0 0 963.64 1169.09';
			var dcls = deptFillClass(svg);
		var fills = deptRoot.querySelectorAll('path.' + dcls + ', rect.' + dcls + ', polygon.' + dcls);
			if (!fills.length) return;
			var wrap = document.createElement('div');
			wrap.className = 'dept-extrude-real-wrap';
			wrap.setAttribute('aria-hidden', 'true');
			// dense stack — 60 desktop / 12 mobile (this phone's tiled GPU z-fights at 22)
			var isNarrow = false;
			try { isNarrow = window.matchMedia('(max-width: 65.625em)').matches || window.innerWidth < 900; } catch (e) {}
			var walls = isNarrow ? 12 : 60, step = capH / (walls + 1);
			var pinsWrap2 = lgLevel.querySelector('.level__pins');
			for (var i = walls; i >= 1; i--) {
				var c = document.createElementNS(NS, 'svg');
				c.setAttribute('viewBox', vb);
				c.setAttribute('class', 'dept-extrude dept-extrude-real');
				c.setAttribute('aria-hidden', 'true');
				for (var j = 0; j < fills.length; j++) {
					var tag = (fills[j].tagName || 'path').toLowerCase();
					var s = document.createElementNS(NS, tag);
					var at = fills[j].attributes;
					for (var k = 0; k < at.length; k++) {
						if (at[k].name === 'class' || at[k].name === 'style') continue;
						s.setAttribute(at[k].name, at[k].value);
					}
					s.setAttribute('class', 'dept-side');
					c.appendChild(s);
				}
				var tz = 'translateZ(' + (i * step).toFixed(3) + 'vmin)';
				c.style.transform = tz;
				c.style.webkitTransform = tz;
				wrap.appendChild(c);
			}
			// real cap — same height as fake, shared highlight logic
			var cap2 = lgLevel.querySelector('.dept-cap');
			if (cap2) {
				var capClone = cap2.cloneNode(true);
				capClone.classList.add('dept-cap-real');
				capClone.classList.add('dept-extrude-real');
				capClone.classList.remove('dept-cap');
				wrap.appendChild(capClone);
			}
			if (pinsWrap2) lgLevel.insertBefore(wrap, pinsWrap2);
			else lgLevel.appendChild(wrap);
		} catch (e) {}
	}

	function highlightDept(gid) {
		clearHighlight();
		var fl = gid ? floorOfSasmecId(gid) : null;
		if (window.__i3dSelect) window.__i3dSelect(fl && FLOOR_TO_LEVEL[fl] ? gid : null);
		if (!gid || !fl || !FLOOR_TO_LEVEL[fl]) return;
		var n = parseInt(gid.split('-')[1], 10);
		if (isNaN(n)) return;
		var lvl = FLOOR_TO_LEVEL[fl];
		var lev = document.querySelector('.level--' + lvl);
		var svg = lev && lev.querySelector('svg');
		if (!svg) return;
		var sel = svg.querySelector('g[id^="_' + n + '."]');
		if (sel) sel.classList.add('dept--selected');
		var capSel = lev.querySelector('.dept-cap [data-n="' + n + '"]');
		if (capSel) capSel.classList.add('dept--selected');
		var capSelR = lev.querySelector('.dept-cap-real [data-n="' + n + '"]');
		if (capSelR) capSelR.classList.add('dept--selected');
	}
	function clearHighlight() {
		if (window.__i3dSelect) window.__i3dSelect(null);
		document.querySelectorAll('.dept--selected').forEach(function(el){ el.classList.remove('dept--selected'); });
		// M9b: touch taps fire mouseenter without mouseleave — never leave a stale hover preview
		document.querySelectorAll('.dept--preview').forEach(function(el){ el.classList.remove('dept--preview'); });
	}
	function previewDept(gid, on) {
		var fl = gid ? floorOfSasmecId(gid) : null;
		if (!gid || !fl || !FLOOR_TO_LEVEL[fl]) return;
		var n = parseInt((gid||'').split('-')[1], 10);
		if (isNaN(n)) return;
		var lvl = FLOOR_TO_LEVEL[fl];
		var lev = document.querySelector('.level--' + lvl);
		var svg = lev && lev.querySelector('svg');
		var sel = svg && svg.querySelector('g[id^="_' + n + '."]');
		if (!sel) return;
		if (on) sel.classList.add('dept--preview');
		else sel.classList.remove('dept--preview');
		var capSel = lev && lev.querySelector('.dept-cap [data-n="' + n + '"]');
		if (capSel) {
			if (on) capSel.classList.add('dept--preview');
			else capSel.classList.remove('dept--preview');
		}
		var capSelR = lev && lev.querySelector('.dept-cap-real [data-n="' + n + '"]');
		if (capSelR) {
			if (on) capSelR.classList.add('dept--preview');
			else capSelR.classList.remove('dept--preview');
		}
	}
	function updateI3dPins() {
		var host = document.getElementById('i3d-pins');
		if (!host) return;
		var show = !!(isExpanded && selectedLevel);
		host.querySelectorAll('.i3d-pin').forEach(function(btn) {
			var gid = btn.getAttribute('data-space');
			var floor = floorOfSasmecId(gid);
			var lvl = floor ? FLOOR_TO_LEVEL[floor] : null;
			var vis = show && lvl === selectedLevel;
			btn.style.display = vis ? 'block' : 'none';
			btn.style.visibility = vis ? 'visible' : 'hidden';
		});
		if (window.__updateI3dFloors) try { window.__updateI3dFloors(); } catch (e) {}
	}

	/**
	 * Initialize/Bind events fn.
	 */
	function initEvents() {
		// click on a Mall´s level
		mallLevels.forEach(function(level, pos) {
			level.addEventListener('click', function() {
				// shows this level
				showLevel(pos+1);
			});
		});

		// click on the show mall´s levels ctrl
		allLevelsCtrl.addEventListener('click', function() {
			// indoor3d: all-levels = show all floors + reset 3D view
			if (document.body.classList.contains('indoor3d-depts')) {
				showAllLevels();
				var mainForReset = document.querySelector('.main');
				if (mainForReset) mainForReset.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
				try { if (isOpenContentArea) closeContentArea(); } catch (e) {}
				return;
			}
			// shows all levels
			showAllLevels();
		});

		// navigating through the levels
		levelUpCtrl.addEventListener('click', function() { navigate('Down'); });
		levelDownCtrl.addEventListener('click', function() { navigate('Up'); });

		// A-Z toggle: switch between floor-grouped order and a flat alphabetical list.
		sortByNameCtrl.addEventListener('click', function() {
			if( this.checked ) {
				classie.remove(spacesEl, 'grouped-by-floor');
				spacesList.sort('list__link', {
					sortFunction: function(a, b) {
						var aLink = a.elm && a.elm.querySelector('.list__link');
						var bLink = b.elm && b.elm.querySelector('.list__link');
						var aName = aLink ? aLink.textContent.trim().toLowerCase() : '';
						var bName = bLink ? bLink.textContent.trim().toLowerCase() : '';
						return aName < bName ? -1 : (aName > bName ? 1 : 0);
					}
				});
			}
			else {
				classie.add(spacesEl, 'grouped-by-floor');
				spacesList.sort('level', { order: 'asc' });
			}
		});

		// hovering a pin / clicking a pin
		pins.forEach(function(pin) {
			var contentItem = contentEl.querySelector('.content__item[data-space="' + pin.getAttribute('data-space') + '"]');

			pin.addEventListener('mouseenter', function() {
				if( !isOpenContentArea ) {
					classie.add(contentItem, 'content__item--hover');
				}
			});
			pin.addEventListener('mouseleave', function() {
				if( !isOpenContentArea ) {
					classie.remove(contentItem, 'content__item--hover');
				}
			});
			pin.addEventListener('click', function(ev) {
				ev.preventDefault();
				// open content for this pin
				openContent(pin.getAttribute('data-space'));
				// remove hover class (showing the title)
				classie.remove(contentItem, 'content__item--hover');
			});
		});

		// closing the content area
		contentCloseCtrl.addEventListener('click', function() {
			closeContentArea();
		});

		// M9c: minimize / expand via chevron button
		contentMinCtrl.addEventListener('click', function(ev) {
			ev.preventDefault();
			toggleMinimize();
		});
		// M9f: minibar retired — shared ▼/× above + title-tap below cover all paths

		// M9c: tapping the title strip toggles minimize (details text stays selectable)
		contentEl.addEventListener('click', function(ev) {
			if( !isOpenContentArea ) return;
			if( ev.target.closest && ev.target.closest('button') ) return;
			var title = contentEl.querySelector('.content__item--current .content__item-title');
			if( !title ) return;
			try {
				var r = title.getBoundingClientRect();
				if( ev.clientY >= r.top - 12 && ev.clientY <= r.bottom + 12 ) toggleMinimize();
			} catch (e) {}
		});

		// clicking on a listed space: open level - shows space
		spacesEl.addEventListener('click', function(ev) {
			var floorButton = ev.target.closest && ev.target.closest('.floor-jump');
			if (!floorButton) return;
			ev.preventDefault();
			ev.stopPropagation();
			var targetLevel = parseInt(floorButton.getAttribute('data-floor-level'), 10);
			if (!targetLevel || targetLevel < 1 || targetLevel > mallLevelsTotal) return;
			closeSearch();
			if (isExpanded && targetLevel === selectedLevel) return;
			if (!isExpanded) {
				showLevel(targetLevel);
				return;
			}
			if (document.body.classList.contains('indoor3d-depts')) {
				showAllLevels();
				showLevel(targetLevel);
				return;
			}
			var currentLevelEl = mallLevels[selectedLevel - 1];
			onEndTransition(currentLevelEl, function() { showLevel(targetLevel); }, 'transform');
			showAllLevels();
		});

		spaces.forEach(function(space) {
			var spaceItem = space.parentNode,
				level = spaceItem.getAttribute('data-level'),
				spacerefval = spaceItem.getAttribute('data-space');

			space.addEventListener('click', function(ev) {
				ev.preventDefault();
				// for smaller screens: close search bar
				closeSearch();
				// open level
				showLevel(level);
				// open content for this space
				openContent(spacerefval);
			});
			space.addEventListener('mouseenter', function() { previewDept(spacerefval, true); });
			space.addEventListener('mouseleave', function() { previewDept(spacerefval, false); });
		});

		// smaller screens: open the search bar
		openSearchCtrl.addEventListener('click', function() {
			openSearch();
		});

		// smaller screens: close the search bar
		closeSearchCtrl.addEventListener('click', function() {
			closeSearch();
		});

		// M9d: desktop sidebar collapse (hidden on small screens via CSS)
		try {
			var sbT = document.getElementById('sidebar-toggle');
			if( sbT ) sbT.addEventListener('click', function(ev) {
				ev.preventDefault();
				var hidden = document.body.classList.toggle('sidebar-hidden');
				sbT.setAttribute('aria-label', hidden ? 'Show location list' : 'Hide location list');
				sbT.setAttribute('aria-expanded', hidden ? 'false' : 'true');
			});
		} catch (e) {}
	}

	/**
	 * Opens a level. The current level moves to the center while the other ones move away.
	 */
	function showLevel(level) {
		if( isExpanded ) {
			return false;
		}
		
		// update selected level val
		selectedLevel = level;

		// control navigation controls state
		setNavigationState();

		classie.add(mallLevelsEl, 'levels--selected-' + selectedLevel);
		
		// the level element
		var levelEl = mallLevels[selectedLevel - 1];
		classie.add(levelEl, 'level--current');
		// indoor3d has no CSS transition (levels hidden) — expand immediately
		if (document.body.classList.contains('indoor3d-depts')) {
			classie.add(mallLevelsEl, 'levels--open');
			isExpanded = true;
			try { showPins(); } catch (e) {}
			try { updateI3dPins(); } catch (e3) {}
			try { if (window.__updateI3dFloors) window.__updateI3dFloors(); } catch (e4) {}
		} else {
			onEndTransition(levelEl, function() {
				classie.add(mallLevelsEl, 'levels--open');

				// show level pins
				showPins();

				isExpanded = true;
				try { updateI3dPins(); } catch (e3) {}
			}, 'transform');
		}
		
		// hide surroundings element
		hideSurroundings();
		
		// show mall nav ctrls
		showMallNav();

		// filter the spaces for this level
		showLevelSpaces();

		try { updateSasmecURL({ floor: LEVEL_TO_FLOOR[level] || null, id: null }); } catch (e) {}
		try { updateI3dPins(); } catch (e2) {}
	}

	/**
	 * Shows all Mall´s levels
	 */
	function showAllLevels() {
		if( isNavigating || !isExpanded ) {
			return false;
		}
		isExpanded = false;

		classie.remove(mallLevels[selectedLevel - 1], 'level--current');
		classie.remove(mallLevelsEl, 'levels--selected-' + selectedLevel);
		classie.remove(mallLevelsEl, 'levels--open');

		// hide level pins
		removePins();

		// shows surrounding element
		showSurroundings();
		
		// hide mall nav ctrls
		hideMallNav();

		// show back the complete list of spaces
		spacesList.filter();
		try { updateI3dPins(); } catch (e2) {}

		// close content area if it is open
		if( isOpenContentArea ) {
			closeContentArea();
		}

		try { updateSasmecURL({ floor: null, id: null }); } catch (e) {}
	}

	/**
	 * Shows all spaces for current level
	 */
	function showLevelSpaces() {
		spacesList.filter(function(item) { 
			return item.values().level === selectedLevel.toString(); 
		});
	}

	/**
	 * Shows the level´s pins
	 */
	function showPins(levelEl) {
		var levelEl = levelEl || mallLevels[selectedLevel - 1];
		classie.add(levelEl.querySelector('.level__pins'), 'level__pins--active');
	}

	/**
	 * Removes the level´s pins
	 */
	function removePins(levelEl) {
		var levelEl = levelEl || mallLevels[selectedLevel - 1];
		classie.remove(levelEl.querySelector('.level__pins'), 'level__pins--active');
	}

	/**
	 * Show the navigation ctrls
	 */
	function showMallNav() {
		classie.remove(mallNav, 'mallnav--hidden');
	}

	/**
	 * Hide the navigation ctrls
	 */
	function hideMallNav() {
		classie.add(mallNav, 'mallnav--hidden');
	}

	/**
	 * Show the surroundings level
	 */
	function showSurroundings() {
		mallSurroundings.forEach(function(el) {
			classie.remove(el, 'surroundings--hidden');
		});
	}

	/**
	 * Hide the surroundings level
	 */
	function hideSurroundings() {
		mallSurroundings.forEach(function(el) {
			classie.add(el, 'surroundings--hidden');
		});
	}

	/**
	 * Navigate through the mall´s levels
	 */
	function navigate(direction) {
		if( isNavigating || !isExpanded || isOpenContentArea ) {
			return false;
		}
		isNavigating = true;

		var prevSelectedLevel = selectedLevel;

		// current level
		var currentLevel = mallLevels[prevSelectedLevel-1];

		if( direction === 'Up' && prevSelectedLevel > 1 ) {
			--selectedLevel;
		}
		else if( direction === 'Down' && prevSelectedLevel < mallLevelsTotal ) {
			++selectedLevel;
		}
		else {
			isNavigating = false;	
			return false;
		}

		// control navigation controls state (enabled/disabled)
		setNavigationState();
		// transition direction class
		classie.add(currentLevel, 'level--moveOut' + direction);
		// next level element
		var nextLevel = mallLevels[selectedLevel-1]
		// ..becomes the current one
		classie.add(nextLevel, 'level--current');

		// when the transition ends..
		onEndTransition(currentLevel, function() {
			classie.remove(currentLevel, 'level--moveOut' + direction);
			// solves rendering bug for the SVG opacity-fill property
			setTimeout(function() {classie.remove(currentLevel, 'level--current');}, 60);

			classie.remove(mallLevelsEl, 'levels--selected-' + prevSelectedLevel);
			classie.add(mallLevelsEl, 'levels--selected-' + selectedLevel);

			// show the current level´s pins
			showPins();

			isNavigating = false;
		});

		// filter the spaces for this level
		showLevelSpaces();

		try { updateSasmecURL({ floor: LEVEL_TO_FLOOR[selectedLevel] || null, id: null }); } catch (e) {}

		// indoor3d: swap the single rendered floor plane
		try { if (window.__updateI3dFloors && document.body.classList.contains('indoor3d-depts')) window.__updateI3dFloors(); } catch (e) {}

		// hide the previous level´s pins
		removePins(currentLevel);
	}

	/**
	 * Control navigation ctrls state. Add disable class to the respective ctrl when the current level is either the first or the last.
	 */
	function setNavigationState() {
		if( selectedLevel == 1 ) {
			classie.add(levelDownCtrl, 'boxbutton--disabled');
		}
		else {
			classie.remove(levelDownCtrl, 'boxbutton--disabled');
		}

		if( selectedLevel == mallLevelsTotal ) {
			classie.add(levelUpCtrl, 'boxbutton--disabled');
		}
		else {
			classie.remove(levelUpCtrl, 'boxbutton--disabled');
		}
	}

	/**
	 * Opens/Reveals a content item.
	 */
	function openContent(spacerefval) {
		// M9f: a tap mid-close reopens from a clean state
		if( contentEl.classList.contains('content--closing') ) { finishClose(); }
		// M9c: new selection always expands the sheet
		if( contentEl.classList.contains('content--min') ) { toggleMinimize(false); }
		// if one already shown:
		if( isOpenContentArea ) {
			hideSpace();
			spaceref = spacerefval;
			showSpace();
		}
		else {
			spaceref = spacerefval;
			openContentArea();
		}
		
		// remove class active (if any) from current list item
		var activeItem = spacesEl.querySelector('li.list__item--active');
		if( activeItem ) {
			classie.remove(activeItem, 'list__item--active');
		}
		// list item gets class active (if the list item is currently shown in the list)
		var listItem = spacesEl.querySelector('li[data-space="' + spacerefval + '"]')
		if( listItem ) {
			classie.add(listItem, 'list__item--active');
		}

		// M9b: drop stuck pin hover titles (touch mouseenter without mouseleave)
		contentEl.querySelectorAll('.content__item--hover').forEach(function(el){ classie.remove(el, 'content__item--hover'); });

		// remove class selected (if any) from current space
		var selLvlEl = mallLevels[selectedLevel - 1];
		var activeSpaceArea = selLvlEl ? selLvlEl.querySelector('svg > .map__space--selected') : null;
		if( activeSpaceArea ) {
			classie.remove(activeSpaceArea, 'map__space--selected');
		}
		// svg area gets selected
		highlightDept(spaceref);
		var lvlEl = mallLevels[selectedLevel - 1];
		if( lvlEl ) {
			var legacySel = lvlEl.querySelector('svg > .map__space[data-space="' + spaceref + '"]');
			if( legacySel ) {
				classie.add(legacySel, 'map__space--selected');
			}
		}

		try {
			var cf = floorOfSasmecId(spaceref) || LEVEL_TO_FLOOR[selectedLevel] || null;
			updateSasmecURL({ floor: cf, id: spaceref });
		} catch (e) {}
	}

	/**
	 * M9f: clear measured-details inline styles (steady state lives in CSS).
	 */
	function resetDetailsInline() {
		try {
			var els = contentEl.querySelectorAll('.content__item--current .content__item-details, .content__item--current .content__meta, .content__item--current .content__desc');
			for( var i = 0; i < els.length; i++ ) { els[i].style.maxHeight = ''; els[i].style.overflow = ''; els[i].style.opacity = ''; els[i].style.transition = ''; }
		} catch (e) {}
	}

	/**
	 * M9f-flat: what collapses depends on the model — desktop animates the nested
	 * details box; narrow (details is display:contents) animates meta + desc rows.
	 */
	function minParts() {
		var parts = [];
		try {
			var det = contentEl.querySelector('.content__item--current .content__item-details');
			if( det && window.getComputedStyle(det).display !== 'contents' && det.scrollHeight > 0 ) {
				parts.push(det);
			} else {
				var m = contentEl.querySelector('.content__item--current .content__meta');
				var d = contentEl.querySelector('.content__item--current .content__desc');
				if( m ) parts.push(m);
				if( d ) parts.push(d);
			}
		} catch (e) {}
		return parts;
	}

	/**
	 * M9f: collapse / expand the unified bar in place. Selection, pin, highlight
	 * and URL untouched. Details height is measured (no magic numbers); rapid
	 * toggles collapse/expand from wherever the strip currently is.
	 */
	function toggleMinimize(force) {
		if( !isOpenContentArea ) {
			return false;
		}
		if( contentEl.classList.contains('content--closing') ) {
			return false;
		}
		var wantMin = (typeof force === 'boolean') ? force : !contentEl.classList.contains('content--min');
		try { if( contentEl._detT ) { clearTimeout(contentEl._detT); contentEl._detT = null; } } catch (e) {}
		var reduceM = false;
		try { reduceM = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e2) {}
		var parts = minParts();
		if( wantMin ) {
			classie.add(contentEl, 'content--min');
			classie.remove(mall, 'mall--content-open');
		} else {
			classie.remove(contentEl, 'content--min');
			classie.add(mall, 'mall--content-open');
		}
		try {
			for( var pi = 0; pi < parts.length; pi++ ) {
				(function(det){
					if( reduceM ) {
						det.style.transition = 'none';
						det.style.maxHeight = wantMin ? '0px' : '';
						det.style.overflow = wantMin ? 'hidden' : '';
						det.style.opacity = wantMin ? '0' : '';
					} else {
						det.style.transition = '';
						det.style.overflow = 'hidden';
						det.style.maxHeight = det.scrollHeight + 'px';
						void det.offsetHeight;
						det.style.maxHeight = wantMin ? '0px' : det.scrollHeight + 'px';
						det.style.opacity = wantMin ? '0' : '1';
					}
				})(parts[pi]);
			}
			if( !wantMin && !reduceM && parts.length ) {
				contentEl._detT = setTimeout(function() {
					try {
						for( var pj = 0; pj < parts.length; pj++ ) { parts[pj].style.maxHeight = ''; parts[pj].style.overflow = ''; parts[pj].style.opacity = ''; }
					} catch (e3) {}
					contentEl._detT = null;
				}, 380);
			}
		} catch (e) {}
		try {
			var use = contentMinCtrl.querySelector('use');
			var href = wantMin ? '#icon-angle-up' : '#icon-angle-down';
			if( use ) { use.setAttribute('xlink:href', href); use.setAttribute('href', href); }
			contentMinCtrl.setAttribute('aria-label', wantMin ? 'Expand details' : 'Minimize details');
		} catch (e) {}
		return wantMin;
	}

	/**
	 * Opens the content area.
	 */
	function openContentArea() {
		isOpenContentArea = true;
		// M9f: cancel a pending close fade so a tap mid-close reopens cleanly
		try { if( contentEl._closeT ) { clearTimeout(contentEl._closeT); contentEl._closeT = null; } } catch (e) {}
		classie.remove(contentEl, 'content--closing');
		classie.remove(contentEl, 'content--min');
		resetDetailsInline();
		// dock the unified bar (entrance animation runs on class add)
		classie.add(contentEl, 'content--open');
		// shows space
		showSpace(true);
		// show close ctrl
		classie.remove(contentCloseCtrl, 'content__button--hidden');
		classie.remove(contentMinCtrl, 'content__button--hidden');
		// resize mall area
		classie.add(mall, 'mall--content-open');
		// disable mall nav ctrls
		classie.add(levelDownCtrl, 'boxbutton--disabled');
		classie.add(levelUpCtrl, 'boxbutton--disabled');
	}

	/**
	 * Shows a space.
	 */
	function showSpace(sliding) {
		// the content item (M9: L floors have no panel yet — guard nulls)
		var contentItem = null, pinEl = null;
		try { contentItem = contentEl.querySelector('.content__item[data-space="' + spaceref + '"]'); } catch (e) {}
		try { pinEl = mallLevelsEl.querySelector('.pin[data-space="' + spaceref + '"]'); } catch (e) {}
		if( contentItem ) {
			// show content (M9f: bar visibility is owned by openContentArea)
			classie.add(contentItem, 'content__item--current');
		}
		// map pin gets selected
		if( pinEl ) {
			classie.add(pinEl, 'pin--active');
		}
	}

	/**
	 * Closes the content area.
	 */
	function finishClose() {
		try { if( contentEl._closeT ) { clearTimeout(contentEl._closeT); contentEl._closeT = null; } } catch (e) {}
		classie.remove(contentEl, 'content--open');
		classie.remove(contentEl, 'content--closing');
		resetDetailsInline();
		// close current space
		hideSpace();
		// hide close ctrl
		classie.add(contentCloseCtrl, 'content__button--hidden');
		classie.add(contentMinCtrl, 'content__button--hidden');
		// M9f: reset toggle state
		classie.remove(contentEl, 'content--min');
		try {
			var use0 = contentMinCtrl.querySelector('use');
			if( use0 ) { use0.setAttribute('xlink:href', '#icon-angle-down'); use0.setAttribute('href', '#icon-angle-down'); }
			contentMinCtrl.setAttribute('aria-label', 'Minimize details');
		} catch (e) {}
		// resize mall area
		classie.remove(mall, 'mall--content-open');
		// enable mall nav ctrls
		if( isExpanded ) {
			setNavigationState();
		}
		isOpenContentArea = false;
	}

	/**
	 * Closes the content area (fade, then cleanup via finishClose).
	 */
	function closeContentArea() {
		try { updateSasmecURL({ floor: LEVEL_TO_FLOOR[selectedLevel] || null, id: null }); } catch (e) {}
		if( !isOpenContentArea ) {
			return;
		}
		if( contentEl.classList.contains('content--closing') ) {
			return;
		}
		classie.add(contentEl, 'content--closing');
		try { if( contentEl._closeT ) { clearTimeout(contentEl._closeT); } } catch (e) {}
		contentEl._closeT = setTimeout(finishClose, 240);
	}

	/**
	 * Hides a space.
	 */
	function hideSpace() {
		// the content item (M9: guard nulls for L floors)
		var contentItem = null, pinEl = null;
		try { contentItem = contentEl.querySelector('.content__item[data-space="' + spaceref + '"]'); } catch (e) {}
		try { pinEl = mallLevelsEl.querySelector('.pin[data-space="' + spaceref + '"]'); } catch (e) {}
		// hide content
		if( contentItem ) {
			classie.remove(contentItem, 'content__item--current');
		}
		// map pin gets unselected
		if( pinEl ) {
			classie.remove(pinEl, 'pin--active');
		}
		// remove class active (if any) from current list item
		var activeItem = spacesEl.querySelector('li.list__item--active');
		if( activeItem ) {
			classie.remove(activeItem, 'list__item--active');
		}
		// remove class selected (if any) from current space
		var selLvlEl = mallLevels[selectedLevel - 1];
		var activeSpaceArea = selLvlEl ? selLvlEl.querySelector('svg > .map__space--selected') : null;
		if( activeSpaceArea ) {
			classie.remove(activeSpaceArea, 'map__space--selected');
		}
		clearHighlight();
	}

	/**
	 * for smaller screens: open search bar
	 */
	function openSearch() {
		// shows all levels - we want to show all the spaces for smaller screens 
		showAllLevels();

		classie.add(spacesListEl, 'spaces-list--open');
		classie.add(containerEl, 'container--overflow');
	}

	/**
	 * for smaller screens: close search bar
	 */
	function closeSearch() {
		classie.remove(spacesListEl, 'spaces-list--open');
		classie.remove(containerEl, 'container--overflow');
	}
	
	init();

})(window);
