/* =====================================================================
   VORTI-SOL · script.js
   Sin dependencias obligatorias. anime.js (CDN) solo mejora contadores y anillos.
   Todo el contenido es visible por defecto; las animaciones solo lo mejoran.
   ===================================================================== */
(function () {
  'use strict';
  window.__vsReady = true;

  /* ---------- Configuración (único lugar con el número de WhatsApp) ---------- */
  const WHATSAPP_NUMBER = "524732834066";

  /* Fichas técnicas: si algún producto trae `fichaPdf`, el enlace descarga el PDF. */
  const PRODUCTOS = {
    "integral-7": { nombre: "Integral 7", fichaPdf: null },
    "xtra-diesel": { nombre: "Xtra Diesel 1-1000", fichaPdf: null },
    "multi-1": { nombre: "Multi-1 (M1)", fichaPdf: null },
    "ccl": { nombre: "CCL Chain & Cable Lube", fichaPdf: null },
    "ultra-g": { nombre: "Ultra G", fichaPdf: null },
    "detona": { nombre: "Detona", fichaPdf: null }
  };
  /* Casos reales (nunca inventar). Si se llenan, se muestra #casos. */
  const TESTIMONIOS = []; // { texto, autor, empresa }
  const VIDEOS = [];      // { titulo, url }

  /* ---------- Utilidades ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const rAF = window.requestAnimationFrame.bind(window);
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const safe = fn => { try { fn(); } catch (e) { if (window.console) console.warn('[vorti-sol]', e); } };
  const buildWA = msg => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

  function tween(el, to, dur, fmt) {
    fmt = fmt || (v => String(Math.round(v)));
    const from = parseFloat(el.dataset.cur || '0') || 0;
    el.dataset.cur = to;
    if (reduce) { el.textContent = fmt(to); return; }
    if (window.anime) {
      const o = { v: from };
      window.anime({ targets: o, v: to, duration: dur, easing: 'easeOutExpo', update: () => { el.textContent = fmt(o.v); } });
      return;
    }
    const t0 = performance.now();
    (function step(now) {
      const t = clamp((now - t0) / dur);
      el.textContent = fmt(from + (to - from) * easeOut(t));
      if (t < 1) rAF(step);
    })(t0);
  }

  /* ---------- Engranes (generados) ---------- */
  function gearPath(cx, cy, rOut, rIn, n) {
    n = n || 12;
    const pitch = Math.PI * 2 / n;
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = i * pitch;
      [[rIn, a], [rOut, a + pitch * .14], [rOut, a + pitch * .4], [rIn, a + pitch * .54]].forEach((p, j) => {
        d += (i === 0 && j === 0 ? 'M' : 'L') + (cx + Math.cos(p[1]) * p[0]).toFixed(2) + ' ' + (cy + Math.sin(p[1]) * p[0]).toFixed(2) + ' ';
      });
    }
    return d + 'Z';
  }
  $$('[data-gear]').forEach(p => {
    const [cx, cy, ro, ri, n] = p.dataset.gear.split(',').map(Number);
    p.setAttribute('d', gearPath(cx, cy, ro, ri, n || 12));
  });

  /* ---------- Fichas técnicas y WhatsApp ---------- */
  $$('[data-ficha]').forEach(a => {
    const p = PRODUCTOS[a.dataset.ficha];
    if (p && p.fichaPdf) { a.href = p.fichaPdf; a.setAttribute('download', ''); a.removeAttribute('data-wa'); }
  });
  const hasWA = String(WHATSAPP_NUMBER || '').replace(/\D/g, '').length >= 10;
  function wireWA() {
    $$('[data-wa]').forEach(a => {
      if (!hasWA) { a.hidden = true; return; }
      a.href = buildWA(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }
  wireWA();
  const waFloat = $('#waFloat');
  if (!hasWA) {
    if (waFloat) waFloat.hidden = true;
    const send = $('#formSend'), no = $('#formNoWa');
    if (send) send.hidden = true;
    if (no) no.hidden = false;
  } else {
    const tip = $('#waTip');
    if (tip) {
      setTimeout(() => tip.classList.add('show'), 3500);
      setTimeout(() => tip.classList.remove('show'), 9500);
    }
  }

  /* ---------- Modo pinneado (solo con movimiento permitido) ---------- */
  const pinOn = !reduce;
  if (pinOn) root.classList.add('pin');

  /* ---------- Cargador ---------- */
  (function loader() {
    const el = $('#loader');
    if (!el) { document.body.classList.add('loaded'); root.classList.remove('loading'); return; }
    const fill = $('#loaderFill'), pct = $('#loaderPct');
    const t0 = performance.now();
    let loaded = document.readyState === 'complete';
    window.addEventListener('load', () => { loaded = true; });
    let exited = false;
    function exit() {
      if (exited) return; exited = true;
      el.classList.add('out');
      root.classList.remove('loading');
      document.body.classList.add('loaded');
      setTimeout(() => el.classList.add('done'), 700);
    }
    function waitExit() {
      const el2 = performance.now() - t0;
      if (loaded || el2 >= 1900) exit(); else setTimeout(waitExit, 40);
    }
    if (reduce) { setTimeout(exit, 250); return; }
    (function tick(now) {
      const t = clamp((now - t0) / 1700);
      const e = easeOut(t);
      if (fill) fill.style.transform = 'scaleX(' + e + ')';
      if (pct) pct.textContent = Math.round(e * 100);
      if (t < 1) rAF(tick); else waitExit();
    })(t0);
    setTimeout(exit, 2300); // tope duro
  })();

  /* ---------- Revelado con respaldo por geometría ---------- */
  const revealItems = $$('[data-reveal],[data-split]');
  function splitTitles() {
    $$('[data-split]').forEach(h => {
      if (h.dataset.done) return;
      const words = h.textContent.trim().split(/\s+/);
      h.setAttribute('aria-label', h.textContent.trim());
      h.innerHTML = words.map((w, i) => '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span>').join(' ');
      h.dataset.done = '1';
    });
  }
  splitTitles();

  function onShow(el) {
    if (el.classList.contains('ring')) animateRing(el);
    if (el.classList.contains('step')) { const o = $('.odo__col', el); if (o) o.style.transform = 'translateY(-' + o.dataset.n + 'em)'; }
  }
  function show(el) {
    if (el.classList.contains('in')) return;
    const d = el.dataset.delay;
    if (d) { el.style.setProperty('--d', d + 'ms'); setTimeout(() => el.style.removeProperty('--d'), 1800); }
    el.classList.add('in');
    if (io) io.unobserve(el);
    safe(() => onShow(el));
  }
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) show(e.target); }), { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach(el => io.observe(el));
  }
  function revealByGeometry() {
    const vh = window.innerHeight;
    revealItems.forEach(el => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) show(el);
    });
  }

  /* Anillos y contadores de evidencia */
  const ringFracs = [.95, .75, .4, .9];
  $$('.ring').forEach((ring, i) => {
    ring.dataset.frac = ring.dataset.ring || ringFracs[i];
    if (!reduce) {
      const fg = $('.ring__fg', ring), c = $('[data-count]', ring);
      if (fg) fg.style.strokeDashoffset = '1';
      if (c) c.textContent = '0';
    }
  });
  function animateRing(ring) {
    const fg = $('.ring__fg', ring), c = $('[data-count]', ring);
    const frac = parseFloat(ring.dataset.frac) || .9;
    if (fg) {
      if (window.anime && !reduce) window.anime({ targets: fg, strokeDashoffset: [1, 1 - frac], duration: 1900, easing: 'easeOutExpo' });
      else { fg.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)'; fg.style.strokeDashoffset = String(1 - frac); }
    }
    if (c) tween(c, parseFloat(c.getAttribute('data-count')), 1900);
  }

  /* Odómetro de pasos */
  $$('.odo').forEach(o => {
    if (reduce) return;
    const n = parseInt(o.dataset.n, 10) || 1;
    let col = '';
    for (let i = 0; i <= n; i++) col += '<span>' + i + '</span>';
    o.setAttribute('aria-label', '0' + n);
    o.innerHTML = '<span aria-hidden="true" style="display:inline-block">0</span><span aria-hidden="true" style="display:inline-block;height:1em;overflow:hidden;vertical-align:top"><span class="odo__col" data-n="' + n + '">' + col + '</span></span>';
  });

  /* ---------- Rotador del H1 ---------- */
  (function rotator() {
    const words = $$('.rot b');
    if (words.length < 2 || reduce) return;
    let i = 0;
    setInterval(() => {
      const cur = words[i]; i = (i + 1) % words.length; const nxt = words[i];
      cur.classList.remove('on'); cur.classList.add('out');
      nxt.classList.remove('out'); nxt.style.transition = 'none'; nxt.style.transform = 'translateY(105%)';
      void nxt.offsetWidth; nxt.style.transition = ''; nxt.style.transform = '';
      nxt.classList.add('on');
      setTimeout(() => cur.classList.remove('out'), 700);
    }, 2400);
  })();

  /* ---------- Header, menú y botones ---------- */
  const header = $('#header');
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    root.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    window.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  }

  if (hoverFine && !reduce) {
    $$('.btn--magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - .5) * 16;
        const dy = ((e.clientY - r.top) / r.height - .5) * 16;
        b.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Tilt 3D en tarjetas de producto ---------- */
  if (hoverFine && !reduce) {
    $$('.pcard').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty('--ry', (nx * 14).toFixed(2) + 'deg');
        c.style.setProperty('--rx', (-ny * 14).toFixed(2) + 'deg');
        c.style.setProperty('--mx', ((nx + .5) * 100).toFixed(1) + '%');
        c.style.setProperty('--my', ((ny + .5) * 100).toFixed(1) + '%');
        c.style.setProperty('--px', (-nx * 12).toFixed(1) + 'px');
        c.style.setProperty('--py', (-ny * 12).toFixed(1) + 'px');
      });
      c.addEventListener('pointerleave', () => {
        ['--ry', '--rx', '--px', '--py'].forEach(v => c.style.setProperty(v, '0'));
        c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* =====================================================================
     HERO · molécula 3D en canvas
     ===================================================================== */
  const hero = $('#inicio');
  let heroSetVisible = () => {};
  safe(function initHero() {
    const cv = $('#heroCanvas');
    if (!cv || !hero) return;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 0, nodes = [], links = [], dust = [];
    let visible = true, raf = 0, last = 0, rotY = 0, t = 0;
    const ptr = { x: 0, y: 0, sx: 0, sy: 0, px: -9999, py: -9999 };

    function build() {
      const N = W < 700 ? 36 : 70;
      nodes = []; links = [];
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963, j = .78 + Math.random() * .34;
        nodes.push({ x: Math.cos(th) * r * j, y: y * j, z: Math.sin(th) * r * j, s: 2 + Math.random() * 2.4 });
      }
      const thr = Math.sqrt(4 * Math.PI / N) * 1.5, cnt = new Array(N).fill(0);
      for (let i = 0; i < N; i++) for (let k = i + 1; k < N; k++) {
        const a = nodes[i], b = nodes[k];
        const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
        if (d < thr && cnt[i] < 4 && cnt[k] < 4) { links.push([i, k]); cnt[i]++; cnt[k]++; }
      }
      dust = [];
      for (let i = 0; i < 40; i++) dust.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * 12, vy: -4 - Math.random() * 10, r: .6 + Math.random() * 1.8, a: .25 + Math.random() * .5 });
    }
    function resize() {
      W = hero.clientWidth; H = hero.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const desk = W >= 1024;
      cx = desk ? W * .72 : W * .5;
      cy = desk ? H * .5 : H * .33;
      R = .34 * Math.min(W, H) * (desk ? 1.05 : 1);
      build();
      if (reduce || !raf) draw(performance.now(), true);
    }
    function draw(ts, once) {
      if (!once && (!visible || document.hidden)) { raf = 0; return; }
      const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts;
      if (!reduce) t += dt;
      ptr.sx += (ptr.x - ptr.sx) * .06; ptr.sy += (ptr.y - ptr.sy) * .06;
      if (!reduce) rotY += dt * .12;
      const ry = rotY + ptr.sx * .6, rx = Math.sin(t * .25) * .25 + ptr.sy * .45;
      ctx.clearRect(0, 0, W, H);

      ctx.fillStyle = '#FFB020';
      for (const p of dust) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        const dx = p.x - ptr.px, dy = p.y - ptr.py, d2 = dx * dx + dy * dy;
        if (d2 < 14400) { const d = Math.sqrt(d2) || 1, f = (120 - d) * .6; p.x += dx / d * f * dt; p.y += dy / d * f * dt; }
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        ctx.globalAlpha = p.a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;

      const cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);
      const pr = nodes.map(n => {
        const x1 = n.x * cY + n.z * sY, z1 = -n.x * sY + n.z * cY;
        const y2 = n.y * cX - z1 * sX, z2 = n.y * sX + z1 * cX, s = 1 / (1 - z2 * .28);
        return { x: cx + x1 * R * s, y: cy + y2 * R * s, z: z2, s, r: n.s };
      });
      ctx.lineWidth = 1;
      for (const l of links) {
        const a = pr[l[0]], b = pr[l[1]], za = (a.z + b.z) / 2, al = .1 + .32 * ((za + 1) / 2);
        ctx.strokeStyle = za > 0 ? 'rgba(242,106,31,' + al + ')' : 'rgba(95,127,176,' + al + ')';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      const order = pr.slice().sort((a, b) => a.z - b.z);
      for (const p of order) {
        const dep = (p.z + 1) / 2, r = p.r * p.s * (1 + dep * .6);
        if (p.z > 0) {
          ctx.fillStyle = 'rgba(242,106,31,' + (.1 + dep * .12) + ')';
          ctx.beginPath(); ctx.arc(p.x, p.y, r * 3.2, 0, 6.2832); ctx.fill();
          ctx.fillStyle = 'rgba(255,131,64,' + (.65 + dep * .35) + ')';
        } else {
          ctx.fillStyle = 'rgba(95,127,176,' + (.35 + dep * .4) + ')';
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.fill();
      }
      if (!once) raf = rAF(draw);
    }
    function start() { if (!raf && !reduce && visible && !document.hidden) { last = performance.now(); raf = rAF(draw); } }
    heroSetVisible = v => { visible = v; if (v) start(); };
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      ptr.x = (e.clientX - r.left) / r.width - .5; ptr.y = (e.clientY - r.top) / r.height - .5;
      ptr.px = e.clientX - r.left; ptr.py = e.clientY - r.top;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { ptr.x = 0; ptr.y = 0; ptr.px = ptr.py = -9999; });
    hero.addEventListener('touchmove', e => {
      const tt = e.touches[0]; if (!tt) return; const r = hero.getBoundingClientRect();
      ptr.x = (tt.clientX - r.left) / r.width - .5; ptr.y = (tt.clientY - r.top) / r.height - .5;
    }, { passive: true });
    document.addEventListener('visibilitychange', start);
    window.addEventListener('resize', () => { resize(); });
    resize(); start();
  });
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => heroSetVisible(e.isIntersecting))).observe(hero);
  }

  /* =====================================================================
     ESCENA MOLECULAR · micro-escena en canvas
     ===================================================================== */
  const micro = (function () {
    const cv = $('#microCanvas');
    const api = { setProgress() {}, resize() {} };
    if (!cv) return api;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, prog = 0, on = false, raf = 0, t = 0, last = 0;
    const NMAX = 120;
    let mols = [], fall = [], sparks = [];
    const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const amp = () => H * .09;
    const asp = (x, seed) => (Math.abs(Math.sin(x * .045 + seed)) * .6 + Math.abs(Math.sin(x * .11 + seed * 2.1)) * .4);
    const yTop = u => H * .40 + asp(u, 1) * amp();
    const yBot = x => H * .60 - asp(x, 2.7) * amp();
    const off = () => Math.sin(t * .9) * 40;

    function build() {
      mols = [];
      for (let i = 0; i < NMAX; i++) {
        const side = i % 2;
        let best = 0, bx = 0, bv = -1;
        for (let k = 0; k < 4; k++) { const x = rnd() * W; const v = asp(x, side ? 2.7 : 1); if (v > bv) { bv = v; bx = x; } }
        mols.push({ side, u: bx, r: 3 + rnd() * 2.2, ph: rnd() * 6.28, ang: (rnd() - .5) * .8 });
      }
      fall = [];
      for (let i = 0; i < 16; i++) fall.push({ x: rnd() * W, y: rnd() * H * .5, v: 40 + rnd() * 60, r: 3 + rnd() * 2 });
    }
    function resize() {
      W = cv.clientWidth; H = cv.clientHeight;
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }
    function mol(x, y, r, ang, color) {
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ang) * r * 2.4, y - Math.cos(ang) * r * 2.4 * (ctx.__dir || 1)); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    }
    function metal(top) {
      const o = off();
      const g = ctx.createLinearGradient(0, top ? 0 : H * .5, 0, top ? H * .5 : H);
      g.addColorStop(0, top ? '#1A2A44' : '#2D456B'); g.addColorStop(1, top ? '#2D456B' : '#1A2A44');
      ctx.fillStyle = g; ctx.strokeStyle = '#7C93B8'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (top) {
        ctx.moveTo(0, -4);
        ctx.lineTo(W, -4);
        for (let x = W; x >= 0; x -= 5) ctx.lineTo(x, yTop(x - o));
      } else {
        ctx.moveTo(0, H + 4); ctx.lineTo(W, H + 4);
        for (let x = W; x >= 0; x -= 5) ctx.lineTo(x, yBot(x));
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    function frame(ts) {
      if (!on) { raf = 0; return; }
      const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts; t += dt;
      ctx.clearRect(0, 0, W, H);
      const o = off();

      ctx.globalAlpha = .75;
      for (const f of fall) {
        f.y += f.v * dt; f.x += Math.sin(t + f.v) * .3;
        if (f.y > H * .62) { f.y = -10; f.x = rnd() * W; }
        ctx.__dir = 1; mol(f.x, f.y, f.r, Math.sin(t * 2 + f.v) * .4, '#FFB020');
      }
      ctx.globalAlpha = 1;
      metal(true); metal(false);

      const count = Math.floor(prog * NMAX);
      for (let i = 0; i < count; i++) {
        const m = mols[i]; const wob = Math.sin(t * 2 + m.ph) * .6;
        if (m.side === 0) {
          const x = m.u + o, y = yTop(m.u) + m.r + 1;
          ctx.__dir = -1; mol(x, y + wob, m.r, m.ang, '#F26A1F');
        } else {
          const y = yBot(m.u) - m.r - 1;
          ctx.__dir = 1; mol(m.u, y + wob, m.r, m.ang, '#FF8340');
        }
      }
      ctx.__dir = 1;

      const thr = H * (.04 - .02 * prog);
      const hot = [255, 90, 40], cool = [200, 228, 255];
      const col = hot.map((h, k) => Math.round(h + (cool[k] - h) * prog));
      for (let x = 6; x < W; x += 9) {
        const gap = yBot(x) - yTop(x - o);
        if (gap < thr) {
          const y = (yBot(x) + yTop(x - o)) / 2;
          const rr = 5 * (1 - prog * .5);
          const g = ctx.createRadialGradient(x, y, 0, x, y, rr * 3);
          g.addColorStop(0, 'rgba(' + col + ',.95)'); g.addColorStop(1, 'rgba(' + col + ',0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr * 3, 0, 6.2832); ctx.fill();
          if (prog < .6 && sparks.length < 60 && rnd() < (1 - prog) * .22) {
            sparks.push({ x, y, vx: (rnd() - .5) * 90, vy: -20 - rnd() * 70, l: 1 });
          }
        }
      }
      ctx.fillStyle = '#FFB020';
      sparks = sparks.filter(s => s.l > 0);
      for (const s of sparks) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 160 * dt; s.l -= dt * 1.6;
        ctx.globalAlpha = Math.max(0, s.l); ctx.fillRect(s.x, s.y, 2, 2);
      }
      ctx.globalAlpha = 1;
      raf = rAF(frame);
    }
    api.resize = resize;
    api.setProgress = (p, active) => {
      prog = p; on = active;
      if (on && !raf) { if (!W) resize(); last = performance.now(); raf = rAF(frame); }
    };
    return api;
  })();

  /* =====================================================================
     Motor de escenas pinneadas (progreso suavizado)
     ===================================================================== */
  const pins = [];
  function addPin(el, fn, enabled) { if (el) pins.push({ el, fn, enabled, cur: 0, init: false }); }
  const pinProg = el => { const r = el.getBoundingClientRect(); const tot = r.height - window.innerHeight; return tot > 0 ? clamp(-r.top / tot) : 0; };

  /* --- Escena molecular --- */
  safe(function sceneInit() {
    const track = $('[data-pin="scene"]');
    if (!track || !pinOn) return;
    const A = $('.scene__a'), Aimg = $('.scene__a img'), B = $('.scene__b'), Bimg = $('.scene__b img'), C = $('.scene__c');
    const meter = $('.meter'), mFill = $('#meterFill'), mVal = $('#meterVal'), cota = $('#cotaScale'), cta = $('#sceneCta');
    const texts = $$('.stxt');
    const ranges = [[-1, .33], [.33, .66], [.66, 2]], f = .05;
    addPin(track, p => {
      Aimg.style.transform = 'scale(' + (1 + .9 * smooth(clamp(p / .45))) + ')';
      Aimg.style.filter = 'blur(' + (clamp((p - .4) / .2) * 6).toFixed(1) + 'px)';
      A.style.opacity = String(1 - clamp((p - .5) / .15));
      B.style.opacity = String(smooth(clamp((p - .30) / .20)));
      Bimg.style.transform = 'scale(' + (1.3 - .3 * smooth(clamp((p - .30) / .25))) + ')';
      const cp = clamp((p - .55) / .20);
      C.style.opacity = String(smooth(cp));
      micro.setProgress(clamp((p - .55) / .45), cp > 0.01 && track.getBoundingClientRect().bottom > 0);
      const mv = p < .5 ? 100 : 100 - 95 * smooth(clamp((p - .5) / .5));
      mFill.parentNode.style.setProperty('--mv', mv.toFixed(1) + '%');
      if (meter) meter.style.setProperty('--mv', mv.toFixed(1) + '%');
      mVal.textContent = Math.round(mv);
      meter.classList.toggle('done', p > .92);
      cota.textContent = p < .33 ? '1×' : p < .66 ? '100×' : '10 000×';
      texts.forEach((tx, i) => {
        const a = ranges[i][0], b = ranges[i][1];
        const enter = smooth(clamp((p - a) / f)), leave = smooth(clamp((p - b + f) / f));
        const o = enter * (1 - leave);
        tx.style.opacity = o.toFixed(3);
        tx.style.setProperty('--ty', ((1 - enter) * 24 - leave * 24).toFixed(1) + 'px');
        tx.classList.toggle('act', o > .5);
      });
      if (cta) { const on = p > .9; cta.style.opacity = on ? '1' : '0'; cta.style.pointerEvents = on ? 'auto' : 'none'; cta.tabIndex = on ? 0 : -1; cta.style.transition = 'opacity .5s'; }
    });
  });

  /* --- Carril horizontal de productos --- */
  const rail = $('#rail'), railView = $('#railView'), railTrack = $('#railTrack'), railWord = $('#railWord');
  const railFill = $('#railFill'), railCount = $('#railCount'), railDots = $('#railDots');
  const cards = $$('.pcard', railTrack);
  const mqRail = window.matchMedia('(min-width: 900px)');
  let railDist = 0, railActive = false;
  function railUI(p) {
    const n = cards.length, idx = clamp(Math.round(p * (n - 1)), 0, n - 1);
    if (railFill) railFill.style.transform = 'scaleX(' + (.16 + .84 * p) + ')';
    if (railCount) railCount.textContent = String(Math.min(idx + 1, 6)).padStart(2, '0') + ' — 06';
    $$('i', railDots).forEach((d, i) => d.classList.toggle('on', i === idx));
  }
  if (railDots) cards.forEach(() => railDots.appendChild(document.createElement('i')));
  function railLayout() {
    if (!rail || !railTrack) return;
    railActive = pinOn && mqRail.matches;
    if (!railActive) { rail.style.height = ''; railTrack.style.transform = ''; if (railWord) railWord.style.transform = ''; return; }
    const padL = parseFloat(getComputedStyle(railView).paddingLeft) || 0;
    railDist = Math.max(0, railTrack.scrollWidth + padL * 2 - railView.clientWidth);
    rail.style.height = (railDist + window.innerHeight) + 'px';
  }
  if (rail) {
    addPin(rail, p => {
      railTrack.style.transform = 'translate3d(' + (-p * railDist).toFixed(1) + 'px,0,0)';
      if (railWord) railWord.style.transform = 'translate3d(' + (p * railDist * .45).toFixed(1) + 'px,0,0)';
      railUI(p);
    }, () => railActive);
    railView.addEventListener('scroll', () => {
      if (railActive) return;
      const m = railView.scrollWidth - railView.clientWidth;
      railUI(m > 0 ? railView.scrollLeft / m : 0);
    }, { passive: true });
    railUI(0);
  }

  /* --- Ingeniería en campo --- */
  safe(function campoInit() {
    const track = $('[data-pin="campo"]');
    if (!track || !pinOn) return;
    const frame = $('#frame'), content = $('#frameContent'), giant = $('.campo__giant');
    addPin(track, p => {
      const ct = smooth(clamp(p / .6));
      frame.style.setProperty('--ct', ct.toFixed(4));
      const cc = smooth(clamp((p - .6) / .2));
      frame.style.setProperty('--cc', cc.toFixed(3));
      content.style.visibility = cc > .02 ? 'visible' : 'hidden';
      giant.style.setProperty('--gx', (p * 30).toFixed(2) + 'vw');
    });
  });

  /* =====================================================================
     Marquesina (velocidad y skew según scroll)
     ===================================================================== */
  safe(function marquee() {
    const wrap = $('.marq');
    if (!wrap || reduce) return;
    const rows = $$('.marq__row', wrap).map(r => ({ el: r, tr: $('.marq__track', r), dir: parseFloat(r.dataset.dir) || 1, x: 0, w: 0 }));
    wrap.classList.add('marq-js');
    const measure = () => rows.forEach(r => { r.w = r.tr.scrollWidth / 2; });
    measure(); window.addEventListener('resize', measure); window.addEventListener('load', measure);
    let vis = true, raf = 0, last = performance.now(), lastY = window.scrollY, vel = 0, sk = 0;
    function loop(now) {
      if (!vis || document.hidden) { raf = 0; return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const y = window.scrollY, v = dt > 0 ? (y - lastY) / dt : 0; lastY = y;
      vel += (v - vel) * .12;
      const speed = 70 + Math.min(700, Math.abs(vel) * .4);
      const targetSk = -Math.min(6, Math.abs(vel) * .004);
      sk += (targetSk - sk) * .1;
      rows.forEach(r => {
        if (!r.w) return;
        r.x = (r.x + speed * dt) % r.w;
        const tx = r.dir > 0 ? r.x - r.w : -r.x;
        r.tr.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0)';
        r.el.style.setProperty('--sk', sk.toFixed(2) + 'deg');
      });
      raf = rAF(loop);
    }
    const go = () => { if (!raf && vis && !document.hidden) { last = performance.now(); raf = rAF(loop); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; go(); }).observe(wrap);
    document.addEventListener('visibilitychange', go);
    go();
  });

  /* =====================================================================
     Sectores · acordeón con rotación automática
     ===================================================================== */
  safe(function sectors() {
    const acc = $('#acc'); if (!acc) return;
    const panels = $$('.sec', acc);
    let cur = 0, touched = false, timer = 0, vis = false;
    const set = i => { cur = i; panels.forEach((p, k) => p.classList.toggle('is-active', k === i)); };
    panels.forEach((p, i) => {
      p.addEventListener('mouseenter', () => { if (hoverFine) { touched = true; set(i); } });
      p.addEventListener('focusin', () => { touched = true; set(i); });
      p.addEventListener('click', () => { touched = true; set(i); });
    });
    const tick = () => { if (!touched && vis && !document.hidden && !reduce) set((cur + 1) % panels.length); };
    timer = setInterval(tick, 4500);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { threshold: .3 }).observe(acc);
    else vis = true;
  });

  /* =====================================================================
     Calculadoras
     ===================================================================== */
  safe(function calculators() {
    const tabs = $$('[role="tab"]');
    tabs.forEach((tb, i) => {
      tb.addEventListener('click', () => selectTab(i));
      tb.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; selectTab(n); tabs[n].focus();
        }
      });
    });
    function selectTab(i) {
      tabs.forEach((tb, k) => {
        const on = k === i; tb.setAttribute('aria-selected', String(on)); tb.tabIndex = on ? 0 : -1;
        const pn = document.getElementById(tb.getAttribute('aria-controls')); if (pn) pn.hidden = !on;
      });
      if (i === 1) renderFuel(true); else renderGrease();
    }

    /* Grasa: G = 0.005 × D × B */
    const gD = $('#gD'), gDr = $('#gDr'), gB = $('#gB'), gBr = $('#gBr'), gOut = $('#gOut');
    const brOut = $('#brOut'), brIn = $('#brIn'), brG = $('#brGrease'), brBalls = $('#brBalls'), gCta = $('#gCta');
    const NB = 9, balls = [];
    for (let i = 0; i < NB; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', '3.4'); brBalls.appendChild(c); balls.push(c); }
    function renderGrease() {
      const D = Math.max(0, parseFloat(gD.value) || 0), B = Math.max(0, parseFloat(gB.value) || 0);
      const G = .005 * D * B;
      tween(gOut, G, 600, v => v.toFixed(1));
      const rOut = 24 + clamp(D / 300) * 64, rIn = rOut * .6, mid = (rOut + rIn) / 2;
      const sw = clamp(3 + B * .22, 3, Math.max(4, rOut - rIn - 3));
      brOut.style.r = rOut + 'px'; brIn.style.r = rIn + 'px'; brG.style.r = mid + 'px'; brG.style.strokeWidth = sw;
      brG.style.strokeDashoffset = String(1 - (.15 + .85 * clamp(G / 60)));
      balls.forEach((c, i) => { const a = i / NB * 6.2832; c.setAttribute('cx', (100 + Math.cos(a) * mid).toFixed(1)); c.setAttribute('cy', (100 + Math.sin(a) * mid).toFixed(1)); });
      if (hasWA && gCta) { gCta.dataset.wa = 'Hola Vorti-Sol, calculé ' + G.toFixed(1) + ' g de grasa para un rodamiento de D = ' + D + ' mm y B = ' + B + ' mm. Quiero que un técnico valide mi cálculo.'; gCta.href = buildWA(gCta.dataset.wa); }
    }
    const sync = (num, rng) => {
      num.addEventListener('input', () => { if (num.value !== '') rng.value = num.value; renderGrease(); });
      rng.addEventListener('input', () => { num.value = rng.value; renderGrease(); });
    };
    sync(gD, gDr); sync(gB, gBr);

    /* Combustible */
    const fL = $('#fL'), fP = $('#fP'), fS = $('#fS'), fSv = $('#fSv'), fBars = $('#fBars');
    const fLit = $('#fLit'), fMes = $('#fMes'), fAnio = $('#fAnio'), fCta = $('#fCta');
    const bars = [];
    for (let k = 0; k < 12; k++) { const b = document.createElement('i'); b.style.setProperty('--k', k); fBars.appendChild(b); bars.push(b); }
    const fmt = v => Math.round(v).toLocaleString('es-MX');
    function renderFuel(replay) {
      const L = Math.max(0, parseFloat(fL.value) || 0), P = Math.max(0, parseFloat(fP.value) || 0);
      const pct = clamp(parseFloat(fS.value) || 4, .5, 8);
      fSv.textContent = String(pct);
      const lit = L * pct / 100, mes = lit * P, anio = mes * 12;
      tween(fLit, lit, 600, fmt); tween(fMes, mes, 700, fmt); tween(fAnio, anio, 800, fmt);
      if (replay !== false) {
        bars.forEach(b => b.style.setProperty('--h', '6%'));
        rAF(() => rAF(() => bars.forEach((b, k) => b.style.setProperty('--h', ((k + 1) / 12 * 100).toFixed(0) + '%'))));
      }
      if (hasWA && fCta) { fCta.dataset.wa = 'Hola Vorti-Sol, con ' + fmt(L) + ' L de diésel al mes a $' + P + ' por litro y un ahorro estimado de ' + pct + ' %, saldrían ' + fmt(lit) + ' L y $' + fmt(mes) + ' al mes. Quiero que un técnico valide mi cálculo.'; fCta.href = buildWA(fCta.dataset.wa); }
    }
    [fL, fP, fS].forEach(i => i.addEventListener('input', () => renderFuel(false)));
    renderGrease();
    // los contadores parten del valor inicial del HTML
    gOut.dataset.cur = '3.9'; fLit.dataset.cur = '200'; fMes.dataset.cur = '4800'; fAnio.dataset.cur = '57600';
    renderFuel(true);
  });

  /* =====================================================================
     Proceso, especialidades, índice, progreso (en el bucle de scroll)
     ===================================================================== */
  const bar = $('#scrollBar');
  const dotLinks = $$('#dots a');
  const dotSecs = dotLinks.map(a => document.getElementById(a.dataset.sec));
  const procWrap = $('#procWrap'), plV = $('#plV'), plH = $('#plH');
  const procNodes = $$('.node', procWrap || document);
  const mqProc = window.matchMedia('(min-width: 900px)');
  const scards = $$('.scard');
  if (procWrap && !reduce) { [plV, plH].forEach(p => { p.style.strokeDasharray = '1'; p.style.strokeDashoffset = '1'; }); }

  function updateProcess(vh) {
    if (!procWrap || reduce) return;
    const r = procWrap.getBoundingClientRect();
    const p = clamp((vh * .7 - r.top) / Math.max(1, r.height));
    const desk = mqProc.matches;
    plV.style.strokeDashoffset = String(1 - p);
    plH.style.strokeDashoffset = String(1 - clamp(p * 1.15));
    const th = [.125, .375, .625, .875];
    procNodes.forEach((n, i) => {
      let lit;
      if (desk) lit = p * 1.15 >= th[i];
      else lit = n.getBoundingClientRect().top < vh * .72;
      n.classList.toggle('lit', lit);
    });
  }
  function updateSpec() {
    if (reduce) return;
    scards.forEach((c, i) => {
      const inner = $('.scard__in', c); if (!inner) return;
      const nx = scards[i + 1];
      if (!nx) return;
      const cr = c.getBoundingClientRect(), nr = nx.getBoundingClientRect();
      const t = clamp(1 - (nr.top - cr.top) / (cr.height + 20));
      inner.style.setProperty('--sc', (1 - .06 * t).toFixed(4));
      inner.style.setProperty('--br', (1 - .4 * t).toFixed(3));
    });
  }

  /* =====================================================================
     Bucle de scroll unificado
     ===================================================================== */
  let rafId = 0;
  const request = () => { if (!rafId) rafId = rAF(frame); };
  function frame() {
    rafId = 0;
    const y = window.scrollY, vh = window.innerHeight;
    let more = false;

    const maxS = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.transform = 'scaleX(' + (maxS > 0 ? clamp(y / maxS) : 0) + ')';

    const heroH = hero ? hero.offsetHeight : vh;
    if (header) {
      header.classList.toggle('scrolled', y > 60);
      header.classList.toggle('on-dark', y < heroH - 80);
    }
    if (hero && !reduce && y < heroH * 1.2) {
      const hp = clamp(y / heroH);
      const photo = $('.hero__photo'), cv = $('#heroCanvas'), wrap = $('.hero__wrap');
      if (photo) photo.style.transform = 'translate3d(0,' + (-8 * hp).toFixed(2) + '%,0)';
      if (cv) { cv.style.transform = 'scale(' + (1 + .25 * hp).toFixed(3) + ')'; cv.style.opacity = String(clamp(1 - hp * 1.2)); }
      if (wrap) { wrap.style.transform = 'translate3d(0,' + (-40 * hp).toFixed(1) + 'px,0)'; wrap.style.opacity = String(clamp(1 - hp * 1.4)); }
    }

    for (const p of pins) {
      if (p.enabled && !p.enabled()) continue;
      const r = p.el.getBoundingClientRect();
      if (!(r.bottom > -vh * .5 && r.top < vh * 1.5)) continue;
      const target = pinProg(p.el);
      if (!p.init) { p.cur = target; p.init = true; }
      else {
        p.cur += (target - p.cur) * .08;
        if (Math.abs(target - p.cur) < .0008) p.cur = target; else more = true;
      }
      p.fn(p.cur);
    }

    updateSpec();
    updateProcess(vh);

    let active = 0;
    dotSecs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= vh * .4) active = i; });
    dotLinks.forEach((a, i) => a.classList.toggle('active', i === active));

    revealByGeometry();
    if (more) request();
  }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', () => { railLayout(); micro.resize(); request(); });
  railLayout();
  window.addEventListener('load', () => { railLayout(); request(); setTimeout(() => { railLayout(); request(); }, 600); });
  if (mqRail.addEventListener) mqRail.addEventListener('change', () => { railLayout(); request(); });
  setTimeout(() => { revealByGeometry(); }, 2000); // respaldo: nada queda oculto
  setTimeout(() => { revealByGeometry(); }, 4000);
  request();

  /* =====================================================================
     Canvas de moléculas a la deriva (Evidencia y Contacto)
     ===================================================================== */
  function drift(cv, count) {
    if (!cv) return;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, ps = [], raf = 0, vis = false, last = 0;
    function resize() {
      W = cv.clientWidth; H = cv.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 700 ? Math.round(count * .5) : count;
      ps = []; for (let i = 0; i < n; i++) ps.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * 14, vy: (Math.random() - .5) * 14, r: 1.4 + Math.random() * 2 });
      if (reduce) draw(performance.now(), true);
    }
    function draw(ts, once) {
      if (!once && (!vis || document.hidden)) { raf = 0; return; }
      const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts;
      ctx.clearRect(0, 0, W, H);
      for (const p of ps) {
        if (!once) { p.x += p.vx * dt; p.y += p.vy * dt; }
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < ps.length; i++) for (let k = i + 1; k < ps.length; k++) {
        const a = ps[i], b = ps[k], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) { ctx.strokeStyle = 'rgba(95,127,176,' + (.35 * (1 - d / 130)) + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      ctx.fillStyle = 'rgba(242,106,31,.8)';
      for (const p of ps) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill(); }
      if (!once) raf = rAF(draw);
    }
    const go = () => { if (!raf && vis && !reduce && !document.hidden) { last = performance.now(); raf = rAF(draw); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; go(); }).observe(cv);
    document.addEventListener('visibilitychange', go);
    window.addEventListener('resize', resize);
    resize();
  }
  safe(() => drift($('#evidCanvas'), 34));
  safe(() => drift($('#contCanvas'), 30));

  /* =====================================================================
     FAQ con altura animada
     ===================================================================== */
  safe(function faq() {
    $$('.faq details').forEach(d => {
      const sum = $('summary', d), ans = $('.ans', d);
      sum.addEventListener('click', e => {
        if (reduce || !ans.animate) return;
        e.preventDefault();
        if (d.dataset.busy) return;
        d.dataset.busy = '1';
        const done = () => { delete d.dataset.busy; ans.style.height = ''; };
        if (d.open) {
          const h = ans.offsetHeight;
          ans.animate({ height: [h + 'px', '0px'] }, { duration: 350, easing: 'ease' }).onfinish = () => { d.open = false; done(); };
        } else {
          d.open = true;
          const h = ans.offsetHeight;
          ans.animate({ height: ['0px', h + 'px'] }, { duration: 400, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = done;
        }
      });
    });
  });

  /* =====================================================================
     Formulario → WhatsApp
     ===================================================================== */
  safe(function form() {
    const f = $('#waForm'); if (!f) return;
    const err = $('#formErr');
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!hasWA) return;
      const nombre = $('#fNombre').value.trim(), empresa = $('#fEmpresa').value.trim();
      const equipo = $('#fEquipo').value, msg = $('#fMsg').value.trim();
      const faltan = [];
      if (!nombre) faltan.push('tu nombre');
      if (!equipo) faltan.push('el tipo de equipo');
      if (faltan.length) {
        err.hidden = false; err.textContent = 'Para continuar, indícanos ' + faltan.join(' y ') + '.';
        (nombre ? $('#fEquipo') : $('#fNombre')).focus();
        return;
      }
      err.hidden = true;
      let text = 'Hola Vorti-Sol, soy ' + nombre + (empresa ? ' de ' + empresa : '') + '. Quiero cotizar un tratamiento para: ' + equipo + '.';
      if (msg) text += ' ' + msg;
      window.open(buildWA(text), '_blank', 'noopener');
    });
  });

  /* =====================================================================
     Casos (solo con datos reales)
     ===================================================================== */
  safe(function casos() {
    const sec = $('#casos'); if (!sec || !(TESTIMONIOS.length || VIDEOS.length)) return;
    const list = $('#casosList');
    TESTIMONIOS.forEach(t => {
      const q = document.createElement('blockquote');
      q.textContent = '«' + t.texto + '» — ' + t.autor + (t.empresa ? ', ' + t.empresa : '');
      list.appendChild(q);
    });
    VIDEOS.forEach(v => {
      const fr = document.createElement('iframe');
      fr.src = v.url; fr.title = v.titulo || 'Video de Vorti-Sol'; fr.loading = 'lazy'; fr.allowFullscreen = true;
      fr.style.cssText = 'width:100%;aspect-ratio:16/9;border:0;border-radius:16px';
      list.appendChild(fr);
    });
    sec.hidden = false;
  });
})();
