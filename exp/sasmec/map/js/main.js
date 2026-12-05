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
		spacesList = new List('spaces-list', { valueNames: ['list__link', { data: ['level'] }, { data: ['category'] } ]} ),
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
				try { updateSasmecURL({ floor: LEVEL_TO_FLOOR[parsed.resolvedLevel] || null, id: parsed.resolvedId }); } catch (e) {}
			}
		}
		return parsed;
	}
	function init() {
		// init/bind events
		initEvents();
		initDragRotate();
		initFlatToggle();
		handleSasmecDeepLink();
	}
	function initFlatToggle() {
		var mode = 'fake', explicit = false, requested = null;
		try {
			var q = new URLSearchParams(window.location.search);
			var ex = (q.get('extrusion') || '').toLowerCase();
			if (ex === 'fake' || ex === 'flat' || ex === 'real') { requested = ex; mode = ex; explicit = true; }
			else if (q.get('flat') === '1') { requested = 'flat'; mode = 'flat'; explicit = true; }
			else if (q.get('flat') === '0') { requested = 'fake'; mode = 'fake'; explicit = true; }
			else if (window.localStorage.getItem('sasmec-flat') === '1') { requested = 'stored-flat'; mode = 'flat'; }
		} catch (e) {}
		if (mode === 'real') {
			try { console.warn('[sasmec] ?extrusion=real not built yet — falling back to fake.'); } catch (e) {}
			mode = 'fake';
		}
		try { window.__sasmecExtrusion = { requested: requested, effective: mode, explicit: explicit }; } catch (e) {}
		setFlat(mode === 'flat', !explicit);
		if (toggle3dCtrl) toggle3dCtrl.addEventListener('click', function() { setFlat(!toggle3dCtrl.checked, true); });
	}
	function setFlat(on, persist) {
		try { document.body.classList.toggle('flat-depts', !!on); } catch (e) {}
		var pinsWrap = document.querySelector('.level--1 .level__pins');
		if (pinsWrap) {
			var pz = on ? '' : 'translateZ(3.60vmin)';
			pinsWrap.style.transform = pz;
			pinsWrap.style.webkitTransform = pz;
		}
		if (toggle3dCtrl) toggle3dCtrl.checked = !on;
		if (persist === false) return;
		try { window.localStorage.setItem('sasmec-flat', on ? '1' : '0'); } catch (e) {}
	}

	// --- freestyle 3D orbit (rx/ry/rz) — flat SVG stack tumbles like a 3D object ---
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
			var baseTx = 'rotateX(var(--rx, 70deg)) rotateZ(var(--rz, -45deg)) rotateY(var(--ry, 0deg)) translateZ(-15vmin) translate(' + panX + 'px,' + panY + 'px) scale3d(' + scale + ',' + scale + ',1)';
			mallLevelsEl.style.transform = baseTx;
			mallLevelsEl.style.webkitTransform = baseTx;
			var rsv = document.querySelector('.surroundings');
			if (rsv) { rsv.style.transform = baseTx; rsv.style.webkitTransform = baseTx; }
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

		mainEl.addEventListener('pointerdown', function(ev) {
			if (ev.pointerType === 'mouse' && ev.button !== 0 && ev.button !== 1 && ev.button !== 2) return;
			if (ev.target.closest && ev.target.closest('.mallnav, .spaces-list, .search, .content, .content__button')) return;
			if (ev.target.closest && ev.target.closest('.pin')) return;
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
				baseRX = rx; baseRY = ry; baseRZ = rz; basePanX = panX; basePanY = panY; isPan = (ev.button === 1) || ev.ctrlKey || ev.metaKey;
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
			if (isPointerDown && activeButton === 2) ev.preventDefault();
		});

		mainEl.addEventListener('pointermove', function(ev) {
			if (!pointers.has(ev.pointerId)) return;
			pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
			if (pointers.size === 2) {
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
			}
			if (!hasMoved) return;
			if (isPan) {
				var lim1 = panLimit();
				pendingPanX = clamp(basePanX + dx, -lim1, lim1);
				pendingPanY = clamp(basePanY + dy, -lim1, lim1);
				scheduleApply();
			} else if (activeButton === 2 || ev.shiftKey) {
				pendingRY = clamp(baseRY - dx * 0.32, -60, 60);
				pendingRX = clamp(baseRX - dy * 0.28, 10, 85);
			} else {
				// M9i: free spin — rz unclamped so the floor can turn full 360.
				// Tilt stays fenced (rx 10..85) so the plate never goes flat/edge-on.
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
		mainEl.addEventListener('pointerleave', endPointer);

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
		var lgLevel = document.querySelector('.level--1');
		if (!lgLevel) return;
		var svg = lgLevel.querySelector('svg');
		var pinsWrap = lgLevel.querySelector('.level__pins');
		if (!svg || !pinsWrap) return;
		pinsWrap.style.display = 'block';
		var oldAnchor = svg.querySelector('#pin-anchors');
		if (oldAnchor) oldAnchor.remove();
		var vb = svg.viewBox && svg.viewBox.baseVal ? svg.viewBox.baseVal : {width:963.64,height:1169.09,x:0,y:0};
		var vw = vb.width || 963.64, vh = vb.height || 1169.09;
		function placePins() {
			// the SVG has no CSS size: it fills the level width and keeps its ratio (top-left aligned, may overflow the level height) - map viewBox units via its real laid-out width
			var svgCS = getComputedStyle(svg);
			var sw = parseFloat(svgCS.width), sh = parseFloat(svgCS.height);
			if (!sw || !sh) { requestAnimationFrame(placePins); return; }
			var scale = Math.min(sw / vw, sh / vh);
			var offX = 0, offY = 0;
			var deptGroups = svg.querySelectorAll('g[id^="_"]');
			deptGroups.forEach(function(g) {
				var id = g.getAttribute('id') || '';
				var m = id.match(/^_(\d+)\./);
				if (!m) return;
				var n = parseInt(m[1], 10);
				if (n < 1 || n > 13) return;
				var gid = 'G-' + (n < 10 ? '0' + n : n);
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
		placePins();
		var obs = new MutationObserver(function(){ if (lgLevel.classList.contains('level--current')) requestAnimationFrame(placePins); });
		obs.observe(lgLevel, {attributes:true, attributeFilter:['class']});
		var ro = window.ResizeObserver ? new ResizeObserver(function(){ requestAnimationFrame(placePins); }) : null;
		if (ro) ro.observe(pinsWrap);
		else window.addEventListener('resize', function(){ requestAnimationFrame(placePins); });
		window.addEventListener('load', placePins);
		setTimeout(placePins, 400);
		setTimeout(placePins, 1200);
	}
	function initDeptExtrude() {
		var lgLevel = document.querySelector('.level--1');
		if (!lgLevel || lgLevel.querySelector('.dept-extrude')) return;
		var svg = lgLevel.querySelector('svg');
		var deptRoot = svg && svg.querySelector('#deparment_space');
		if (!svg || !deptRoot) return;
		var fills = deptRoot.querySelectorAll('path.cls-7, rect.cls-7, polygon.cls-7');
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
	}

	function highlightDept(gid) {
		clearHighlight();
		if (!gid || gid.indexOf('G-') !== 0) return;
		var n = parseInt(gid.split('-')[1], 10);
		if (isNaN(n)) return;
		var lgLevel = document.querySelector('.level--1');
		var svg = lgLevel && lgLevel.querySelector('svg');
		if (!svg) return;
		var sel = svg.querySelector('g[id^="_' + n + '."]');
		if (sel) sel.classList.add('dept--selected');
		var capSel = lgLevel.querySelector('.dept-cap [data-n="' + n + '"]');
		if (capSel) capSel.classList.add('dept--selected');
	}
	function clearHighlight() {
		document.querySelectorAll('.dept--selected').forEach(function(el){ el.classList.remove('dept--selected'); });
		// M9b: touch taps fire mouseenter without mouseleave — never leave a stale hover preview
		document.querySelectorAll('.dept--preview').forEach(function(el){ el.classList.remove('dept--preview'); });
	}
	function previewDept(gid, on) {
		if (!gid || gid.indexOf('G-') !== 0) return;
		var n = parseInt((gid||'').split('-')[1], 10);
		if (isNaN(n)) return;
		var svg = document.querySelector('.level--1 svg');
		var sel = svg && svg.querySelector('g[id^="_' + n + '."]');
		if (!sel) return;
		if (on) sel.classList.add('dept--preview');
		else sel.classList.remove('dept--preview');
		var capSel = document.querySelector('.level--1 .dept-cap [data-n="' + n + '"]');
		if (capSel) {
			if (on) capSel.classList.add('dept--preview');
			else capSel.classList.remove('dept--preview');
		}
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
			// shows all levels
			showAllLevels();
		});

		// navigating through the levels
		levelUpCtrl.addEventListener('click', function() { navigate('Down'); });
		levelDownCtrl.addEventListener('click', function() { navigate('Up'); });

		// sort by name ctrl - add/remove category name (css pseudo element) from list and sorts the spaces by name 
		sortByNameCtrl.addEventListener('click', function() {
			if( this.checked ) {
				classie.remove(spacesEl, 'grouped-by-category');
				spacesList.sort('list__link');
			}
			else {
				classie.add(spacesEl, 'grouped-by-category'); 
				spacesList.sort('category');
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

		onEndTransition(levelEl, function() {
			classie.add(mallLevelsEl, 'levels--open');

			// show level pins
			showPins();

			isExpanded = true;
		}, 'transform');
		
		// hide surroundings element
		hideSurroundings();
		
		// show mall nav ctrls
		showMallNav();

		// filter the spaces for this level
		showLevelSpaces();

		try { updateSasmecURL({ floor: LEVEL_TO_FLOOR[level] || null, id: null }); } catch (e) {}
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