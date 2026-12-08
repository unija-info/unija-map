// SASMEC 3D prototype — isolated, single floor (G). No main-code changes.
// Adapted from the parked Indoor3D renderer (exp/sasmec/map/js/main.js initIndoor3D).
import * as THREE from 'three';

const SVG_URL = '../sasmec/map/img/floors/SVG/LG.svg';

const status = document.getElementById('status');
const mainEl = document.querySelector('.main');
const canvas = document.getElementById('c3d');
const pinsHost = document.getElementById('pins');

let svg, deptRoot, vb, vbW, vbH;
let renderer, scene, camera, root, outer, content;
let meshes = [], anchors = {}, pinEls = [];
let floorPlanes = [];
let selGid = null;
let W = 1, H = 1;

// view state (mirrors CSS freestyle)
const view = { rx: 70, ry: 0, rz: -45, scale: 1, panX: 0, panY: 0 };

function vminPx() { return Math.min(window.innerWidth, window.innerHeight) / 100; }
function pxPerUnit() { return 96 * vminPx() / vbW; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

function shapePoints(el) {
  const tag = (el.tagName || 'path').toLowerCase();
  const pts = [];
  if (tag === 'rect') {
    const x = parseFloat(el.getAttribute('x')) || 0, y = parseFloat(el.getAttribute('y')) || 0;
    const w = parseFloat(el.getAttribute('width')) || 0, h = parseFloat(el.getAttribute('height')) || 0;
    return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  }
  if (tag === 'polygon') {
    const nums = (el.getAttribute('points') || '').trim().split(/[\s,]+/).map(parseFloat).filter(v => !isNaN(v));
    for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
    return pts;
  }
  try {
    const len = el.getTotalLength();
    if (!len) return pts;
    const samples = Math.max(16, Math.ceil(len / 6));
    for (let i = 0; i < samples; i++) {
      const p = el.getPointAtLength(i / samples * len);
      pts.push([p.x, p.y]);
    }
  } catch (e) {}
  return pts;
}

function applyView() {
  const D = Math.PI / 180;
  // rotation pivots around floor center (origin) — pan is applied in screen space by root
  outer.rotation.set(-view.rx * D, view.ry * D, -view.rz * D, 'XZY');
  content.position.set(0, 0, -15 * vminPx());
  content.scale.setScalar(pxPerUnit() * view.scale);
  root.position.set(view.panX, -view.panY, 0);
}

function layout() {
  const r = mainEl.getBoundingClientRect();
  W = r.width || window.innerWidth; H = r.height || window.innerHeight;
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  camera.fov = 2 * Math.atan((H / 2) / 3500) * 180 / Math.PI;
  camera.updateProjectionMatrix();
  camera.position.set(0, 0, 3500);
  camera.lookAt(0, 0, 0);
  applyView();
}

function selectGid(gid) {
  selGid = gid || null;
  meshes.forEach(m => {
    const on = !!selGid && m.userData.gid === selGid;
    m.material[0].color.set(on ? 0xffeb3b : 0x9ddce0);
    m.material[1].color.set(on ? 0xfbc02d : 0x1e5c61);
  });
  pinEls.forEach(p => p.el.classList.toggle('active', !!selGid && p.gid === selGid));
  status.textContent = selGid ? 'Selected ' + selGid + ' — tap another or drag' : 'Tap a department to highlight';
}

async function init() {
  // fetch + inline SVG
  const res = await fetch(SVG_URL);
  if (!res.ok) throw new Error('SVG fetch failed: ' + res.status);
  const text = await res.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, 'image/svg+xml');
  const svgEl = doc.querySelector('svg');
  if (!svgEl) throw new Error('no svg in file');
  // append into .level--1 so getComputedStyle works
  const levelDiv = document.querySelector('.level.level--1');
  levelDiv.appendChild(svgEl);
  svg = levelDiv.querySelector('svg');
  deptRoot = svg.querySelector('#deparment_space');
  if (!svg || !deptRoot) throw new Error('no deparment_space in svg');

  vb = svg.viewBox && svg.viewBox.baseVal ? svg.viewBox.baseVal : { x: 0, y: 0, width: 964.39, height: 1168.69 };
  vbW = vb.width || 964.39; vbH = vb.height || 1168.69;

  // renderer
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 1, 10000);
  camera.position.set(0, 0, 3500);
  camera.lookAt(0, 0, 0);
  // root = screen-space pan wrapper; outer = rotation pivot (floor center); content = lift+scale+geometry
  root = new THREE.Group();
  outer = new THREE.Group();
  outer.rotation.order = 'XZY';
  content = new THREE.Group();
  outer.add(content);
  root.add(outer);
  scene.add(root);
  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const sun = new THREE.DirectionalLight(0xffffff, 0.6);
  sun.position.set(300, -400, 900);
  scene.add(sun);

  const depthU = 3.6 * vbW / 96;

  // floor plane (G only): SVG minus depts, as texture
  {
    const clone = svg.cloneNode(true);
    const dr = clone.querySelector('#deparment_space');
    if (dr) dr.parentNode.removeChild(dr);
    // copy computed fills
    const o = svg.querySelectorAll('*'), c = clone.querySelectorAll('*');
    for (let k = 0; k < o.length && k < c.length; k++) {
      const cs = getComputedStyle(o[k]);
      c[k].setAttribute('style', 'fill:' + cs.fill + ';fill-opacity:' + cs.fillOpacity + ';stroke:' + cs.stroke + ';stroke-width:' + cs.strokeWidth + ';stroke-opacity:' + cs.strokeOpacity);
    }
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = vbW * 2; cv.height = vbH * 2;
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 1, depthWrite: false });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(vbW, vbH), mat);
      pl.position.set(0, 0, -0.5);
      content.add(pl);
      floorPlanes.push(pl);
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  }

  // depts: one extruded mesh per shape
  const deptGroups = deptRoot.querySelectorAll('g[id^="_"]');
  for (let gi = 0; gi < deptGroups.length; gi++) {
    const mm = (deptGroups[gi].getAttribute('id') || '').match(/^_(\d+)\./);
    if (!mm) continue;
    const n = parseInt(mm[1], 10);
    const gid = 'G-' + (n < 10 ? '0' + n : n);
    const shapes = deptGroups[gi].querySelectorAll('path.cls-6, rect.cls-6, polygon.cls-6');
    for (let si = 0; si < shapes.length; si++) {
      const pts = shapePoints(shapes[si]);
      if (pts.length < 3) continue;
      const sh = new THREE.Shape();
      for (let pi = 0; pi < pts.length; pi++) {
        const sx = pts[pi][0] - vbW / 2, sy = -(pts[pi][1] - vbH / 2);
        if (pi === 0) sh.moveTo(sx, sy); else sh.lineTo(sx, sy);
      }
      const mesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(sh, { depth: depthU, bevelEnabled: false }),
        [new THREE.MeshLambertMaterial({ color: 0x9ddce0 }), new THREE.MeshLambertMaterial({ color: 0x1e5c61 })]
      );
      mesh.userData.gid = gid;
      content.add(mesh);
      meshes.push(mesh);
    }
  }
  meshes.forEach(m => {
    m.geometry.computeBoundingBox();
    const g = m.userData.gid;
    if (!anchors[g]) anchors[g] = new THREE.Box3();
    anchors[g].union(m.geometry.boundingBox);
  });

  // pins: HTML buttons at dept centers, projected each frame
  Object.keys(anchors).forEach(gid => {
    const bx = anchors[gid];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'i3d-pin';
    btn.textContent = gid;
    btn.addEventListener('click', () => selectGid(gid));
    pinsHost.appendChild(btn);
    pinEls.push({ el: btn, gid, local: new THREE.Vector3((bx.min.x + bx.max.x) / 2, (bx.min.y + bx.max.y) / 2, bx.max.z) });
  });

  // camera click (tap room) highlight
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  canvas.addEventListener('click', ev => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(mouse, camera);
    const hits = ray.intersectObjects(meshes, false);
    if (hits.length) selectGid(hits[0].object.userData.gid);
  });

  layout();
  if (window.ResizeObserver) new ResizeObserver(layout).observe(mainEl);
  else window.addEventListener('resize', layout);

  window.__protoView = view;
  window.__protoMeshes = meshes;
  window.__protoAnchors = anchors;
  status.textContent = 'Ready — ' + meshes.length + ' meshes, ' + Object.keys(anchors).length + ' depts.';

  // ---- gestures (v110 feel: left pan, right orbit) ----
  let isDown = false, hasMoved = false, activeButton = 0;
  let startX = 0, startY = 0;
  let baseRX = view.rx, baseRY = view.ry, baseRZ = view.rz;
  let basePanX = 0, basePanY = 0;
  let pendingRX = view.rx, pendingRY = view.ry, pendingRZ = view.rz;
  let pendingPanX = 0, pendingPanY = 0, pendingScale = view.scale;
  let rafId = 0;
  const pointers = new Map();
  let pinchStartDist = 0, pinchStartScale = 1;

  function clampPan(v) { const lim = Math.min(window.innerWidth, window.innerHeight) * 0.4; return clamp(v, -lim, lim); }
  function scheduleApply() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      view.rx = pendingRX; view.ry = pendingRY; view.rz = pendingRZ;
      view.panX = clampPan(pendingPanX); view.panY = clampPan(pendingPanY);
      view.scale = clamp(pendingScale, 0.5, 2.0);
      applyView();
    });
  }

  function onPointerDown(e) {
    if (e.pointerType === 'touch') {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        isDown = true; hasMoved = false; activeButton = 0;
        startX = e.clientX; startY = e.clientY;
        baseRX = view.rx; baseRY = view.ry; baseRZ = view.rz;
        basePanX = view.panX; basePanY = view.panY;
        pendingRX = view.rx; pendingRY = view.ry; pendingRZ = view.rz;
        pendingPanX = view.panX; pendingPanY = view.panY; pendingScale = view.scale;
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchStartDist = Math.hypot(a.x - b.x, a.y - b.y);
        pinchStartScale = view.scale;
        isDown = false;
      }
      return;
    }
    isDown = true; hasMoved = false; activeButton = e.button;
    startX = e.clientX; startY = e.clientY;
    baseRX = view.rx; baseRY = view.ry; baseRZ = view.rz;
    basePanX = view.panX; basePanY = view.panY;
    pendingRX = view.rx; pendingRY = view.ry; pendingRZ = view.rz;
    pendingPanX = view.panX; pendingPanY = view.panY; pendingScale = view.scale;
  }

  function onPointerMove(e) {
    if (e.pointerType === 'touch') {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1 && isDown) {
        const dx = e.clientX - startX, dy = e.clientY - startY;
        if (!hasMoved && Math.hypot(dx, dy) > 2) { hasMoved = true; }
        if (!hasMoved) return;
        // mobile: one-finger orbit (free spin RZ + tilt)
        pendingRZ = baseRZ - dx * 0.30;
        pendingRX = clamp(baseRX - dy * 0.30, 10, 85);
        scheduleApply();
        e.preventDefault();
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        pendingScale = clamp(pinchStartScale * (dist / (pinchStartDist || 1)), 0.5, 2.0);
        // pan by midpoint delta (approx)
        pendingPanX = view.panX + (mx - startX);
        pendingPanY = view.panY + (my - startY);
        scheduleApply();
        e.preventDefault();
      }
      return;
    }
    if (!isDown) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (!hasMoved && Math.hypot(dx, dy) > 2) {
      hasMoved = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
    if (!hasMoved) return;
    if (activeButton === 0 && !e.shiftKey) {
      // pan
      pendingPanX = basePanX + dx;
      pendingPanY = basePanY + dy;
    } else {
      // orbit: RZ free spin + RX tilt (v110)
      pendingRZ = baseRZ - dx * 0.30;
      pendingRX = clamp(baseRX - dy * 0.30, 10, 85);
    }
    scheduleApply();
    e.preventDefault();
  }

  function onPointerUp(e) {
    if (e.pointerType === 'touch') {
      pointers.delete(e.pointerId);
      if (pointers.size === 0) { isDown = false; hasMoved = false; }
      return;
    }
    if (!isDown) return;
    isDown = false;
    if (hasMoved) {
      // commit
      view.rx = pendingRX; view.ry = pendingRY; view.rz = pendingRZ;
      view.panX = clampPan(pendingPanX); view.panY = clampPan(pendingPanY);
      view.scale = clamp(pendingScale, 0.5, 2.0);
      applyView();
    }
    hasMoved = false;
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    pendingScale = clamp(view.scale * factor, 0.5, 2.0);
    view.scale = pendingScale;
    applyView();
  }, { passive: false });

  // render loop
  function frame() {
    requestAnimationFrame(frame);
    scene.updateMatrixWorld(true);
    renderer.render(scene, camera);
    pinEls.forEach(p => {
      const v = p.local.clone().applyMatrix4(content.matrixWorld).project(camera);
      p.el.style.left = ((v.x + 1) / 2 * W).toFixed(1) + 'px';
      p.el.style.top = ((1 - v.y) / 2 * H).toFixed(1) + 'px';
      p.el.style.display = (v.z > 1 || v.z < -1) ? 'none' : '';
    });
  }
  frame();
}

init().catch(err => {
  console.error(err);
  status.textContent = 'Init failed: ' + err.message;
});