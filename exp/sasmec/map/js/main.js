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
		// listjs initiliazation (all mall´s spaces)
		spacesList = new List('spaces-list', { valueNames: ['list__link', { data: ['level'] }, { data: ['category'] } ]} ),

		// smaller screens:
		// open search ctrl
		openSearchCtrl = document.querySelector('button.open-search'),
		// main container
		containerEl = document.querySelector('.container'),
		// close search ctrl
		closeSearchCtrl = spacesListEl.querySelector('button.close-search');

	function init() {
		// init/bind events
		initEvents();
		initDragRotate();
	}

	// --- freestyle 3D orbit (rx/ry/rz) — flat SVG stack tumbles like a 3D object ---
	function initDragRotate() {
		var mainEl = document.querySelector('.main');
		if (!mainEl || !mallLevelsEl) return;

		var rx = 70, ry = 0, rz = -45;
		var scale = 1;
		var startX = 0, startY = 0, baseRX = rx, baseRY = ry, baseRZ = rz;
		var isPointerDown = false, hasMoved = false, activeButton = 0;
		var pendingRX = rx, pendingRY = ry, pendingRZ = rz, rafId = 0;
		var pointers = new Map();
		var pinchStartDist = 0, pinchStartScale = 1, pinchMidX = 0, pinchMidY = 0, basePinchRX = rx, basePinchRY = ry;
		var lastTapTime = 0;

		function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }

		function apply() {
			document.documentElement.style.setProperty('--rx', rx + 'deg');
			document.documentElement.style.setProperty('--ry', ry + 'deg');
			document.documentElement.style.setProperty('--rz', rz + 'deg');
			var tiltScale = 0.65 + 0.35 * Math.sin(rx * Math.PI / 180);
			document.documentElement.style.setProperty('--pin-scale', (tiltScale * scale).toFixed(3));
		}

		function applyScale(newScale) {
			scale = clamp(newScale, 0.5, 2.0);
			var baseTx = 'rotateX(var(--rx, 70deg)) rotateZ(var(--rz, -45deg)) rotateY(var(--ry, 0deg)) translateZ(-15vmin) scale3d(' + scale + ',' + scale + ',1)';
			mallLevelsEl.style.transform = baseTx;
			mallLevelsEl.style.webkitTransform = baseTx;
			var surv = document.querySelector('.surroundings');
			if (surv) { surv.style.transform = baseTx; surv.style.webkitTransform = baseTx; }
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
			});
		}

		function getDistance(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.hypot(dx, dy); }
		function getMid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }

		mainEl.addEventListener('pointerdown', function(ev) {
			if (ev.pointerType === 'mouse' && ev.button !== 0 && ev.button !== 2) return;
			if (ev.target.closest && ev.target.closest('.mallnav, .spaces-list, .search, .content, .content__button')) return;
			if (ev.target.closest && ev.target.closest('.pin')) return;
			// touch double-tap to reset (only tap-tap, not drag-then-tap)
			if (ev.pointerType !== 'mouse' && pointers.size === 0) {
				var now = Date.now();
				if (now - lastTapTime < 300) {
					pendingRX = 70; pendingRY = 0; pendingRZ = -45;
					rx = 70; ry = 0; rz = -45; apply();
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
				baseRX = rx; baseRY = ry; baseRZ = rz;
				pendingRX = rx; pendingRY = ry; pendingRZ = rz;
			} else if (pointers.size === 2) {
				hasMoved = true;
				mainEl.classList.add('is-dragging');
				var pts = Array.from(pointers.values());
				pinchStartDist = getDistance(pts[0], pts[1]) || 1;
				pinchStartScale = scale;
				var mid = getMid(pts[0], pts[1]);
				pinchMidX = mid.x; pinchMidY = mid.y;
				basePinchRX = rx; basePinchRY = ry;
				pendingRX = rx; pendingRY = ry;
			}
			if (activeButton === 2) ev.preventDefault();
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
				// pinch zoom
				applyScale(pinchStartScale * (dist / pinchStartDist));
				// two-finger drag: horizontal -> yaw, vertical -> pitch
				var mdx = mid.x - pinchMidX;
				var mdy = mid.y - pinchMidY;
				pendingRY = clamp(basePinchRY - mdx * 0.32, -60, 60);
				pendingRX = clamp(basePinchRX - mdy * 0.28, 10, 85);
				pendingRZ = rz;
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
			if (activeButton === 2 || ev.shiftKey) {
				pendingRY = clamp(baseRY - dx * 0.32, -60, 60);
				pendingRX = clamp(baseRX - dy * 0.28, 10, 85);
			} else {
				pendingRZ = clamp(baseRZ - dx * 0.30, -85, 25);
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
				baseRX = pendingRX; baseRY = pendingRY; baseRZ = pendingRZ;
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
			rx = 70; ry = 0; rz = -45; apply();
			applyScale(1);
		});

		document.documentElement.style.setProperty('--pin-scale', '1');
		mainEl.addEventListener('wheel', function(ev) {
			if (ev.target.closest && ev.target.closest('.spaces-list, .content')) return;
			ev.preventDefault();
			var delta = ev.deltaY > 0 ? -0.06 : 0.06;
			applyScale(scale + delta);
		}, { passive: false });

		apply();
		initSvgLayerPins();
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
	}
	function clearHighlight() {
		document.querySelectorAll('.dept--selected').forEach(function(el){ el.classList.remove('dept--selected'); });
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

		// remove class selected (if any) from current space
		var activeSpaceArea = mallLevels[selectedLevel - 1].querySelector('svg > .map__space--selected');
		if( activeSpaceArea ) {
			classie.remove(activeSpaceArea, 'map__space--selected');
		}
		// svg area gets selected
		highlightDept(spaceref);
		var legacySel = mallLevels[selectedLevel - 1].querySelector('svg > .map__space[data-space="' + spaceref + '"]');
		if( legacySel ) {
			classie.add(legacySel, 'map__space--selected');
		}
	}

	/**
	 * Opens the content area.
	 */
	function openContentArea() {
		isOpenContentArea = true;
		// shows space
		showSpace(true);
		// show close ctrl
		classie.remove(contentCloseCtrl, 'content__button--hidden');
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
		// the content item
		var contentItem = contentEl.querySelector('.content__item[data-space="' + spaceref + '"]');
		// show content
		classie.add(contentItem, 'content__item--current');
		if( sliding ) {
			onEndTransition(contentItem, function() {
				classie.add(contentEl, 'content--open');
			});
		}
		// map pin gets selected
		classie.add(mallLevelsEl.querySelector('.pin[data-space="' + spaceref + '"]'), 'pin--active');
	}

	/**
	 * Closes the content area.
	 */
	function closeContentArea() {
		classie.remove(contentEl, 'content--open');
		// close current space
		hideSpace();
		// hide close ctrl
		classie.add(contentCloseCtrl, 'content__button--hidden');
		// resize mall area
		classie.remove(mall, 'mall--content-open');
		// enable mall nav ctrls
		if( isExpanded ) {
			setNavigationState();
		}
		isOpenContentArea = false;
	}

	/**
	 * Hides a space.
	 */
	function hideSpace() {
		// the content item
		var contentItem = contentEl.querySelector('.content__item[data-space="' + spaceref + '"]');
		// hide content
		classie.remove(contentItem, 'content__item--current');
		// map pin gets unselected
		classie.remove(mallLevelsEl.querySelector('.pin[data-space="' + spaceref + '"]'), 'pin--active');
		// remove class active (if any) from current list item
		var activeItem = spacesEl.querySelector('li.list__item--active');
		if( activeItem ) {
			classie.remove(activeItem, 'list__item--active');
		}
		// remove class selected (if any) from current space
		var activeSpaceArea = mallLevels[selectedLevel - 1].querySelector('svg > .map__space--selected');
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