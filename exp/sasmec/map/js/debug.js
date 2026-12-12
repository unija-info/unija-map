/* SASMEC @IIUM debug — ?debug chip + ?debugpage full overlay (ported from kgb/map) */
(function () {
  var DEBUG = (function () { try { return new URLSearchParams(window.location.search).has('debug'); } catch (e) { return false; } })();
  var DEBUG_PAGE = (function () { try { return new URLSearchParams(window.location.search).has('debugpage'); } catch (e) { return false; } })();
  var DEBUG_PIVOT = (function () { try { return new URLSearchParams(window.location.search).get('debug') === 'pivot'; } catch (e) { return false; } })();
  if (!DEBUG && !DEBUG_PAGE && !DEBUG_PIVOT) return;
  var APP_VERSION = 'v111';
  var chip = null, page = null, pageTimer = null, paused = false;

  function getVar(name) {
    try { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '—'; } catch (e) { return '—'; }
  }
  function q(sel) { try { return document.querySelector(sel); } catch (e) { return null; } }
  function qa(sel) { try { return document.querySelectorAll(sel); } catch (e) { return []; } }

  function snapshot() {
    var snap = { version: APP_VERSION, freestyle: null, levels: null, pins: null, highlight: null, pointers: null, viewport: null };
    try {
      var rx = getVar('--rx'), ry = getVar('--ry'), rz = getVar('--rz'), pinScale = getVar('--pin-scale');
      var ml = q('.mall') || q('.levels') || q('.surroundings');
      var tr = ml ? (ml.style.transform || getComputedStyle(ml).transform) : '—';
      // scale is embedded in transform scale3d() — parse
      var scale = '—';
      try {
        var m = tr.match(/scale3d\(([^,]+),/);
        if (m) scale = m[1];
        else if (q('.levels') && q('.levels').style.getPropertyValue('--scale')) scale = q('.levels').style.getPropertyValue('--scale');
      } catch (e) {}
      snap.freestyle = { rx: rx, ry: ry, rz: rz, scale: scale, pinScale: pinScale, transform: tr.slice(0, 160) };
    } catch (e) { snap.freestyle = '(error)'; }
    try {
      var lvls = qa('.level'); var cur = q('.level--current');
      var sel = null; try { var el = q('.levels'); if (el) for (var i=1;i<=10;i++) if (el.classList.contains('levels--selected-'+i)) sel=i; } catch(e){}
      snap.levels = {
        total: lvls.length,
        selected: sel,
        isExpanded: !!(q('.levels') && q('.levels').classList.contains('levels--selected-1')) || !!(q('.levels') && document.querySelector('[class*="levels--selected-"]')),
        currentId: cur ? cur.className : null,
        contentOpen: !!(q('.content--open')),
        spaceref: (function(){ try { var c=q('.content__item--current'); return c?c.getAttribute('data-space'):null; } catch(e){ return null; } })(),
        isMoving: !!(q('.levels--open') || q('.level--moveOutUp') || q('.level--moveOutDown'))
      };
    } catch (e) { snap.levels = '(error)'; }
    try {
      var pins = qa('.level--1 .pin');
      var placed = 0; pins.forEach(function(p){ if(p.style.left) placed++; });
      snap.pins = {
        lgMounted: pins.length,
        lgPlaced: placed,
        l1_9Mounted: qa('.level:not(.level--1) .pin').length,
        samplePos: (function(){ var p=q('.level--1 .pin[data-space="G-04"]'); return p? (p.style.left+' '+p.style.top):'—'; })(),
        visible: (function(){ var c=0; qa('.pin').forEach(function(p){ if(getComputedStyle(p).display!=='none') c++; }); return c;})()
      };
    } catch (e) { snap.pins = '(error)'; }
    try {
      var selEl = q('.dept--selected'), preEl = q('.dept--preview');
      snap.highlight = {
        selected: selEl ? selEl.getAttribute('id') : null,
        preview: preEl ? preEl.getAttribute('id') : null,
        countSel: qa('.dept--selected').length,
        countPre: qa('.dept--preview').length
      };
    } catch (e) { snap.highlight = '(error)'; }
    try {
      snap.pointers = {
        // pointers Map is closure-local — show via window if exposed, else infer
        mainClass: q('.main') ? q('.main').className : null,
        viewport: window.innerWidth + 'x' + window.innerHeight,
        searchOpen: !!(q('.search') && getComputedStyle(q('.search')).display !== 'none'),
        list: (function(){ try { return (q('.spaces-list') ? q('.spaces-list').className : null); } catch(e){ return null; } })()
      };
    } catch (e) {}
    snap.url = location.href;
    try { snap.deepLink = window.__sasmecDeepLink || null; } catch (e) { snap.deepLink = null; }
    try { snap.extrusion = window.__sasmecExtrusion || null; } catch (e) { snap.extrusion = null; }
    // M9c diagnostics: prove which CSS the phone really runs + why the min strip clips
    try {
      var cssHref = '—';
      try {
        for (var i = 0; i < document.styleSheets.length; i++) {
          var href = document.styleSheets[i].href || '';
          if (href.indexOf('style.css') >= 0) { cssHref = href.slice(-24); break; }
        }
      } catch (e) {}
      var mqSmall = false;
      try { mqSmall = window.matchMedia('screen and (max-width: 65.625em)').matches; } catch (e) {}
      var minTitle = null;
      try {
        var t = q('.content__item--current .content__item-title');
        if (t) {
          var cs = getComputedStyle(t);
          minTitle = {
            whiteSpace: cs.whiteSpace, display: cs.display, textAlign: cs.textAlign,
            h: Math.round(t.getBoundingClientRect().height),
            clipX: t.scrollWidth > t.clientWidth + 1, clipY: t.scrollHeight > t.clientHeight + 1
          };
        }
      } catch (e) { minTitle = '(error)'; }
      var minStrip = null;
      try {
        var ct = q('.content');
        if (ct) { var ccs = getComputedStyle(ct); minStrip = { h: ccs.height, minH: ccs.minHeight, open: ct.classList.contains('content--open'), min: ct.classList.contains('content--min') }; }
      } catch (e) { minStrip = '(error)'; }
      snap.minSheet = { css: cssHref, narrowMQ: mqSmall, vw: window.innerWidth, title: minTitle, strip: minStrip };
    } catch (e) { snap.minSheet = '(error)'; }
    snap.time = new Date().toISOString().slice(11,19);
    return snap;
  }

  function updateChip() {
    if (!chip) return;
    var s = snapshot();
    var f = s.freestyle || {}; var lvl = s.levels || {};
    chip.textContent = 'rx ' + (f.rx||'—') + ' · ry ' + (f.ry||'—') + ' · rz ' + (f.rz||'—') + ' · scale ' + (f.scale||'—') + ' · pin ' + (f.pinScale||'—') + ' · lvl ' + (lvl.selected||'—') + (lvl.contentOpen ? ' · open' : '');
  }
  function renderPage() {
    if (!page || paused) return;
    try {
      var sel = window.getSelection();
      if (sel && !sel.isCollapsed && page.contains(sel.anchorNode)) return;
    } catch (e) {}
    var s = snapshot();
    var pre = page.querySelector('#debug-page-body');
    if (pre) pre.textContent = JSON.stringify(s, null, 1);
  }

  function init() {
    if (DEBUG_PIVOT) {
      var pivot = document.createElement('div');
      pivot.id = 'debug-pivot';
      pivot.style.cssText = 'position:fixed;left:0;top:0;width:40px;height:40px;margin:-20px 0 0 -20px;pointer-events:none;z-index:3001;';
      pivot.innerHTML = '<div style="position:absolute;left:50%;top:0;bottom:0;width:2px;background:rgba(255,0,0,0.9);transform:translateX(-50%)"></div><div style="position:absolute;top:50%;left:0;right:0;height:2px;background:rgba(255,0,0,0.9);transform:translateY(-50%)"></div><div style="position:absolute;left:50%;top:50%;width:8px;height:8px;background:#f00;border:2px solid #fff;border-radius:50%;transform:translate(-50%,-50%)"></div>';
      document.body.appendChild(pivot);
      var pivotLevel = document.createElement('div');
      pivotLevel.id = 'debug-pivot-level';
      pivotLevel.style.cssText = 'position:fixed;width:36px;height:36px;margin:-18px 0 0 -18px;pointer-events:none;z-index:3002;border:2px solid #00f;border-radius:4px;';
      pivotLevel.innerHTML = '<div style="position:absolute;left:50%;top:0;bottom:0;width:2px;background:rgba(0,0,255,0.9);transform:translateX(-50%)"></div><div style="position:absolute;top:50%;left:0;right:0;height:2px;background:rgba(0,0,255,0.9);transform:translateY(-50%)"></div>';
      document.body.appendChild(pivotLevel);
      var label = document.createElement('div');
      label.id = 'debug-pivot-label';
      label.style.cssText = 'position:fixed;left:50%;top:calc(50% + 24px);transform:translateX(-50%);background:rgba(0,0,0,0.75);color:#fff;font:12px monospace;padding:4px 8px;border-radius:4px;pointer-events:none;z-index:3001;white-space:nowrap;';
      label.textContent = 'pivot 50% 50%';
      document.body.appendChild(label);
      setInterval(function(){
        try {
          var rx = getVar('--rx'), ry = getVar('--ry'), rz = getVar('--rz');
          var mall = document.querySelector('.mall');
          var levels = document.querySelector('.levels');
          if (mall) {
            var m = mall.getBoundingClientRect();
            var cx = m.left + m.width/2, cy = m.top + m.height/2;
            pivot.style.left = cx + 'px';
            pivot.style.top = cy + 'px';
          }
          if (levels) {
            var r = levels.getBoundingClientRect();
            pivotLevel.style.left = (r.left + r.width/2) + 'px';
            pivotLevel.style.top = (r.top + r.height/2) + 'px';
          }
          label.textContent = 'red=.mall center (true pivot) · blue=levels bbox center (not pivot) · rx ' + rx + ' · ry ' + ry + ' · rz ' + rz;
        } catch(e){}
      }, 100);
    }
    if (DEBUG) {
      chip = document.createElement('div');
      chip.id = 'debug-chip';
      chip.textContent = 'debug…';
      document.body.appendChild(chip);
      setInterval(updateChip, 250);
      updateChip();
    }
    if (DEBUG_PAGE) {
      page = document.createElement('div');
      page.id = 'debug-page';
      page.innerHTML = '<div class="debug-page-head"><strong>Debug (?debugpage) — SASMEC</strong><span class="debug-page-actions"><button id="debug-copy">Copy JSON</button><button id="debug-pause">⏸ Pause</button><button id="debug-hide">« Hide</button><button id="debug-close">× Close</button></span></div><pre id="debug-page-body">{loading…}</pre><div class="debug-flags"><div class="debug-flags-title">Flags — tap to open:</div><div class="debug-flag"><code>?debug=1</code> <span>chip only</span> <a href="?debug=1" target="_blank">open</a></div><div class="debug-flag"><code>?debugpage</code> <span>full overlay</span> <a href="?debugpage" target="_blank">open</a></div><div class="debug-flag"><code>?debug=1&debugpage</code> <span>both</span> <a href="?debug=1&debugpage" target="_blank">open</a></div><div class="debug-flag"><code>?extrusion=fake</code> <span>stacked walls</span> <a href="?extrusion=fake" target="_blank">open</a></div><div class="debug-flag"><code>?extrusion=flat</code> <span>flat plate</span> <a href="?extrusion=flat" target="_blank">open</a></div></div>';
      document.body.appendChild(page);
      var expandBtn = document.createElement('button');
      expandBtn.id = 'debug-expand-btn';
      expandBtn.textContent = 'Debug »';
      document.body.appendChild(expandBtn);
      var collapse = function(){ page.classList.add('collapsed'); expandBtn.classList.add('visible'); };
      var expand = function(){ page.classList.remove('collapsed'); expandBtn.classList.remove('visible'); renderPage(); };
      page.querySelector('#debug-copy').addEventListener('click', function(){
        var txt = page.querySelector('#debug-page-body').textContent;
        try { navigator.clipboard.writeText(txt); } catch(e){ try{ var ta=document.createElement('textarea'); ta.value=txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }catch(e2){} }
      });
      page.querySelector('#debug-pause').addEventListener('click', function(){
        paused = !paused; this.textContent = paused ? '▶ Resume' : '⏸ Pause';
      });
      page.querySelector('#debug-hide').addEventListener('click', collapse);
      page.querySelector('#debug-close').addEventListener('click', function(){ page.remove(); expandBtn.remove(); if(chip) chip.remove(); clearInterval(pageTimer); });
      expandBtn.addEventListener('click', expand);
      pageTimer = setInterval(renderPage, 750);
      renderPage();
      if (chip) chip.style.bottom = '10px';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.__sasmecDebug = { snapshot: snapshot, version: APP_VERSION };
})();
