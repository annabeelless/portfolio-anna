import Lenis from 'lenis';
import { ribbon } from './ribbon.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = () => matchMedia('(max-width: 860px)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);

// always open a new page at the top (or at its #anchor)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
addEventListener('pageshow', () => { if (!location.hash) window.scrollTo(0, 0); });

// page load sequence
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('is-loaded')));

// smooth scroll
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  lenis.scrollTo(0, { immediate: true });
}
const toTop = () => { if (location.hash || window.__abUser?.()) return; lenis?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); };
toTop();
addEventListener('pageshow', toTop);
addEventListener('load', () => {
  const t = location.hash && document.getElementById(location.hash.slice(1));
  if (t) setTimeout(() => (lenis ? lenis.scrollTo(t, { offset: -90, immediate: true, force: true }) : t.scrollIntoView()), 60);
  else [0, 120, 400, 900].forEach((d) => setTimeout(toTop, d));
});
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href').slice(1);
  const el = id === 'top' ? document.body : document.getElementById(id);
  if (!el) return; e.preventDefault();
  const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const go = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: typeof y === 'number' ? y : el.getBoundingClientRect().top + scrollY, behavior: 'smooth' }));
  if (id === 'contacts') {
    // land with the contacts heading near the top; if the page can't scroll that far, just settle at the bottom
    const target = Math.min(el.getBoundingClientRect().top + scrollY - 70, document.documentElement.scrollHeight - innerHeight);
    if (!atBottom) go(target);
    const cards = el.querySelector('.contacts');
    if (cards) {
      cards.classList.remove('is-flash'); void cards.offsetWidth; cards.classList.add('is-flash');
      setTimeout(() => cards.classList.remove('is-flash'), 1800);
    }
    return;
  }
  go(el);
}));

// mobile menu
const menu = document.querySelector('[data-menu]');
if (menu) {
  const set = (open) => {
    document.documentElement.classList.toggle('menu-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    document.querySelectorAll('[data-menu-toggle]').forEach((b) => b.setAttribute('aria-expanded', String(open)));
    open ? lenis?.stop() : lenis?.start();
  };
  document.querySelectorAll('[data-menu-toggle]').forEach((b) => b.addEventListener('click', () => set(!document.documentElement.classList.contains('menu-open'))));
  menu.querySelectorAll('[data-menu-link]').forEach((a) => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}

// back-to-top button
const totop = document.querySelector('[data-totop]');
if (totop) {
  const t = () => totop.classList.toggle('is-on', scrollY > innerHeight * 0.6);
  addEventListener('scroll', t, { passive: true }); t();
  totop.addEventListener('click', () => (lenis ? lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0, behavior: 'smooth' })));
}

// images fade in softly once loaded
document.querySelectorAll('main img').forEach((img) => {
  img.classList.add('img-fade');
  const ok = () => img.classList.add('is-ready');
  img.complete && img.naturalWidth ? ok() : img.addEventListener('load', ok, { once: true });
});

// fit hero wordmark to the full width
const mark = document.querySelector('[data-fit]');
function fit() {
  if (!mark) return;
  mark.style.setProperty('--fit', '100px'); mark.style.justifyContent = 'flex-start';
  const w = [...mark.children].reduce((s, c) => s + c.getBoundingClientRect().width, 0);
  const avail = mark.clientWidth;
  mark.style.setProperty('--fit', `${(100 * avail / w) * 0.985}px`); mark.style.justifyContent = '';
}
if (mark) { fit(); document.fonts?.ready.then(fit); addEventListener('resize', fit); }

// horizontal projects + filters
const hs = document.querySelector('[data-hscroll]');
const track = hs?.querySelector('[data-track]');
function sizeH() {
  if (!hs || !track) return;
  if (mobile()) { hs.style.removeProperty('--h'); return; }
  hs.style.setProperty('--h', `${innerHeight + Math.max(0, track.scrollWidth - innerWidth)}px`);
}
sizeH(); addEventListener('resize', sizeH); addEventListener('load', sizeH);
// project index: filters dim the rows that do not match
const ix = document.querySelector('[data-ix]');
document.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach((x) => x.classList.toggle('is-on', x === b));
  const f = b.dataset.filter;
  let shown = 0;
  const items = ix ? [...ix.querySelectorAll('.ix__item')] : [];
  const before = new Map(items.map((it) => [it, it.getBoundingClientRect().top]));
  items.forEach((it, i) => {
    const hit = f === 'All' || it.dataset.tags.split(',').includes(f);
    const soon = it.classList.contains('is-soon');
    it.classList.toggle('is-off', !hit);
    // matching cases rise to the top, then matching "soon", then the rest, each in original order
    it.style.order = String(f === 'All' ? i : (hit ? (soon ? 100 : 0) : 200) + i);
    if (hit && !soon) shown++;
  });
  // FLIP: glide every row from its old place to the new one
  items.forEach((it) => {
    const d = before.get(it) - it.getBoundingClientRect().top;
    if (!d) return;
    it.style.transition = 'none';
    it.style.transform = `translateY(${d}px)`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      it.style.transition = 'transform .8s cubic-bezier(.2,.8,.2,1), opacity .5s';
      it.style.transform = '';
    }));
  });
  const empty = document.querySelector('[data-empty]');
  if (empty) { empty.hidden = shown > 0; empty.querySelector('[data-empty-cat]').textContent = f; }
  onScroll();
}));

// project index: a creative floats after the cursor and flips while hovering
const fl = document.querySelector('.ix__float');
if (fl && matchMedia('(hover: hover)').matches) {
  const im = fl.querySelector('img');
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, t = null, set = [], k = 0, live = false;
  addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
  const loop = () => { cx += (x - cx) * 0.14; cy += (y - cy) * 0.14; fl.style.transform = `translate3d(${cx}px,${cy}px,0)`; if (live || fl.classList.contains('is-on')) requestAnimationFrame(loop); else loopOn = false; };
  let loopOn = false;
  const start = () => { if (!loopOn) { loopOn = true; requestAnimationFrame(loop); } };
  document.querySelectorAll('.ix__row[data-imgs]').forEach((r) => {
    r.addEventListener('mouseenter', () => {
      set = JSON.parse(r.dataset.imgs); k = 0; im.src = set[0];
      set.forEach((src) => { const i = new Image(); i.src = src; });
      live = true; fl.classList.add('is-on'); start();
      clearInterval(t); t = setInterval(() => { k = (k + 1) % set.length; im.src = set[k]; }, 650);
    });
    r.addEventListener('mouseleave', () => { live = false; fl.classList.remove('is-on'); clearInterval(t); });
  });
}

// visuals page filter
document.querySelectorAll('[data-vfilter]').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('[data-vfilter]').forEach((x) => x.classList.toggle('is-on', x === b));
  const f = b.dataset.vfilter;
  document.querySelectorAll('.vis').forEach((v) => v.classList.toggle('is-hidden', f !== 'all' && v.dataset.project !== f));
}));

// ribbon light field behind the hero and the glass stack
const rcv = document.querySelector('[data-ribbon]');
const rib = rcv ? ribbon(rcv) : null;
let ribOn = true;
function ribFade() {
  if (!rcv) return;
  const st = document.querySelector('[data-stack]');
  const b = st ? st.getBoundingClientRect().bottom : innerHeight;
  const past = clamp(scrollY / (innerHeight * 0.9));
  const op = clamp((b - innerHeight * 0.35) / (innerHeight * 0.65)) * (1 - past * 0.65);
  rcv.style.opacity = op.toFixed(3);
  if (op <= 0.001 && ribOn) { ribOn = false; rib?.pause(); }
  else if (op > 0.001 && !ribOn) { ribOn = true; rib?.play(); }
}

// glass sheen follows the pointer across a panel
document.querySelectorAll('.panel__card').forEach((c) => c.addEventListener('pointermove', (e) => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--gx', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
  c.style.setProperty('--gy', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
}, { passive: true }));

// scroll-driven
const echo = document.querySelector('[data-echo]');
const panels = [...document.querySelectorAll('[data-panel]')];
const stack = document.querySelector('[data-stack]');
const par = document.querySelector('[data-parallax] .case__wallrow');
const herobg = document.querySelector('[data-herobg]');
function onScroll() {
  const sy = scrollY, vh = innerHeight;
  if (herobg) herobg.style.setProperty('--hy', `${Math.min(sy, vh) * 0.25}px`);
  ribFade();
  if (echo) {
    const p = clamp(sy / (vh * 0.45));
    echo.style.setProperty('--echo', p.toFixed(3));
    echo.style.setProperty('--echo-o', p > 0.02 ? '1' : '0');
  }
  if (mark) mark.style.transform = mobile() ? '' : `translateY(${sy * -0.18}px)`;
  if (stack) {
    const m = mobile();
    const navh = m ? 58 : 0;
    panels.forEach((pn, i) => {
      const stickyTop = navh + i * (m ? 10 : 16);
      const r = pn.getBoundingClientRect();
      const p = i === 0 && !m ? ease(clamp(sy / (vh * 0.9))) : ease(clamp(1 - (r.top - stickyTop) / (vh * 0.8)));
      const card = pn.firstElementChild;
      if (m) {
        card.style.setProperty('--inx', `${10 + (1 - p) * innerWidth * (i === 0 ? 0 : 0.08)}px`);
      } else {
        const inx = i === 0 ? (1 - p) * innerWidth * 0.09 : (1 - p) * innerWidth * 0.025;
        card.style.setProperty('--inx', `${inx}px`);
        card.style.setProperty('--prr', `${8 + (1 - p) * 6}px`);
        card.style.setProperty('--ps', (1.06 - p * 0.06).toFixed(3));
      }
    });
  }
  if (hs && track && !mobile()) {
    const r = hs.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - vh));
    track.style.transform = `translate3d(${-p * Math.max(0, track.scrollWidth - innerWidth)}px,0,0)`;
  }
  if (mobile()) {
    document.querySelectorAll('.card__frame img').forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const k = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
      img.style.setProperty('--par', `${(k * -14).toFixed(1)}px`);
    });
  }
  if (par) { const r = par.parentElement.getBoundingClientRect(); par.style.setProperty('--py', `${(r.top / vh) * -40}px`); }
}
lenis?.on('scroll', onScroll);
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// reveal on view
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// drag-to-scroll stories
document.querySelectorAll('[data-drag]').forEach((el) => {
  let down = false, sx = 0, sl = 0, moved = false;
  el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; el.classList.add('is-drag'); });
  addEventListener('pointermove', (e) => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 4) moved = true; el.scrollLeft = sl - d; });
  addEventListener('pointerup', () => { down = false; el.classList.remove('is-drag'); });
  el.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);
  el.addEventListener('pointerdown', () => { window.__dragMoved = false; });
  addEventListener('pointermove', () => { if (down && moved) window.__dragMoved = true; });
});

// lightbox gallery: swipe / arrows through one block, zoom in for detail
const lb = document.querySelector('[data-lightbox]');
if (lb) {
  const img = lb.querySelector('img');
  const vid = lb.querySelector('.lightbox__video');
  const count = lb.querySelector('[data-lb-count]');
  let set = [], at = 0;
  // zoom state
  let z = 1, ox = 0, oy = 0;
  const applyZ = () => { img.style.transform = z > 1 ? `translate(${ox}px,${oy}px) scale(${z})` : ''; lb.classList.toggle('is-zoom', z > 1); };
  const clampPan = () => {
    const r = img.getBoundingClientRect(); const bw = r.width / z, bh = r.height / z;
    const mx = Math.max(0, (bw * z - innerWidth) / 2), my = Math.max(0, (bh * z - innerHeight) / 2);
    ox = Math.max(-mx, Math.min(mx, ox)); oy = Math.max(-my, Math.min(my, oy));
  };
  // never zoom past the photo's real pixels, so it stays sharp
  const zmax = () => Math.max(1.4, Math.min(4, (img.naturalWidth || 1) / Math.max(1, img.clientWidth)));
  const resetZ = () => { z = 1; ox = 0; oy = 0; img.style.transition = ''; applyZ(); };
  const zoomAt = (cx, cy, k) => {
    const r = img.getBoundingClientRect(); const icx = r.left + r.width / 2, icy = r.top + r.height / 2;
    const nz = Math.max(1, Math.min(zmax(), k));
    ox = (ox - (cx - icx)) * (nz / z) + (cx - icx) * (nz > z ? 1 : 1) - (cx - icx) * (nz / z) + (icx - innerWidth / 2) * 0;
    ox = (cx - innerWidth / 2) * (1 - nz) / 1;  oy = (cy - innerHeight / 2) * (1 - nz) / 1;
    z = nz; if (z === 1) { ox = 0; oy = 0; } clampPan(); applyZ();
  };
  const show = (n) => {
    resetZ();
    at = (n + set.length) % set.length;
    const el = set[at];
    const isV = !!el.dataset.video;
    if (vid) { vid.pause(); vid.hidden = !isV; }
    img.hidden = isV;
    if (isV) { img.getAnimations().forEach((a) => a.cancel()); img.removeAttribute('src'); const pv = el.querySelector('video'); vid.poster = pv?.poster || ''; vid.style.aspectRatio = el.style.aspectRatio || ''; vid.src = el.dataset.video; vid.currentTime = 0; vid.muted = false; vid.play().catch(() => {}); }
    else {
      // show the already-loaded preview at once, then swap in the full-size original
      const thumb = el.currentSrc || el.src, full = el.dataset.full || thumb;
      if (!opening) { img.classList.remove('is-in'); void img.offsetWidth; img.classList.add('is-in'); }
      img.src = thumb;
      if (full !== thumb) { const pre = new Image(); pre.onload = () => { if (set[at] === el) img.src = full; }; pre.src = full; }
    }
    count.textContent = `${at + 1} / ${set.length}`;
    lb.classList.toggle('is-single', set.length < 2);
  };
  // zoom in from the photo on the page, zoom back out to it on close
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.22,.8,.12,1)';
  let opening = false, closing = false;
  const fromRect = (el) => {
    const a = el.getBoundingClientRect(), b = img.getBoundingClientRect();
    if (!a.width || !b.width) return null;
    const k = a.width / b.width;
    return `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${k})`;
  };
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const open = (el) => {
    const scope = el.closest('.block, .case__wall, .ch__it') || document;
    set = [...scope.querySelectorAll('[data-zoom], [data-video]')];
    lb.hidden = false; lenis?.stop();
    opening = true; show(set.indexOf(el)); opening = false;
    requestAnimationFrame(() => lb.classList.add('is-open'));
    if (calm || el.dataset.video) return;
    const go = () => { const t = fromRect(el); if (t) img.animate([{ transform: t, borderRadius: '10px' }, { transform: 'none' }], { duration: 620, easing: EASE }); };
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
  };
  const close = (quick) => {
    if (closing || lb.hidden) return;
    vid?.pause(); resetZ();
    const el = set[at];
    lb.classList.remove('is-open');
    const done = () => { closing = false; lb.hidden = true; lenis?.start(); resetSwipe(); };
    if (quick === true || calm || img.hidden || !el || !inView(el)) { setTimeout(done, calm ? 0 : 300); return; }
    closing = true;
    const t = fromRect(el);
    if (!t) { done(); return; }
    img.animate([{ transform: 'none' }, { transform: t, borderRadius: '10px' }], { duration: 480, easing: EASE, fill: 'forwards' }).finished.then(() => { done(); img.getAnimations().forEach((a) => a.cancel()); });
  };
  let dragMoved = false;
  document.querySelectorAll('[data-zoom], [data-video]').forEach((el) => el.addEventListener('click', () => { if (!window.__dragMoved) open(el); }));
  lb.querySelector('[data-lb-prev]').addEventListener('click', (e) => { e.stopPropagation(); show(at - 1); });
  lb.querySelector('[data-lb-next]').addEventListener('click', (e) => { e.stopPropagation(); show(at + 1); });
  lb.querySelector('[data-lb-close]').addEventListener('click', (e) => { e.stopPropagation(); close(); });
  // desktop: click toggles 2.5x zoom at the cursor, moving the mouse pans
  // when zoomed in: grab the photo with the hand and drag it around
  let grab = null, dragged = false;
  img.addEventListener('dragstart', (e) => e.preventDefault());
  img.addEventListener('mousedown', (e) => {
    if (z <= 1 || e.button !== 0) return;
    e.preventDefault(); dragged = false;
    grab = { x: e.clientX, y: e.clientY, ox, oy };
    img.style.transition = 'none'; lb.classList.add('is-grabbing');
  });
  addEventListener('mousemove', (e) => {
    if (!grab) return;
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) dragged = true;
    ox = grab.ox + dx; oy = grab.oy + dy; clampPan(); applyZ();
  });
  addEventListener('mouseup', () => {
    if (!grab) return;
    grab = null; lb.classList.remove('is-grabbing');
    img.style.transition = 'transform .45s cubic-bezier(.2,.8,.2,1)';
  });
  img.addEventListener('click', (e) => {
    e.stopPropagation();
    if (matchMedia('(hover: none)').matches) return;
    if (dragged) { dragged = false; return; }
    if (z > 1) resetZ(); else { img.style.transition = 'transform .45s cubic-bezier(.2,.8,.2,1)'; zoomAt(e.clientX, e.clientY, Math.min(2.5, zmax())); }
  });
  lb.addEventListener('wheel', (e) => { if (lb.hidden) return; e.preventDefault(); img.style.transition = 'transform .15s'; zoomAt(e.clientX, e.clientY, z * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }, { passive: false });
  vid?.addEventListener('click', (e) => e.stopPropagation());
  let tapT = 0, dblAt = 0;
  lb.addEventListener('click', (e) => {
    if (dragged) { dragged = false; return; }
    if (matchMedia('(hover: none)').matches) {
      // on phones wait a moment: a second tap means zoom, not close
      if (e.target === img) return;
      clearTimeout(tapT); if (z > 1) return;
      tapT = setTimeout(() => { if (z <= 1 && Date.now() - dblAt > 450) close(); }, 340);
      return;
    }
    if (z > 1) resetZ(); else close();
  });
  addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') (z > 1 ? resetZ() : close());
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
  // touch: gallery-style swipe (the photo follows the finger, neighbours slide in), pull down to close,
  // double tap to zoom, pinch to zoom, drag to pan when zoomed
  const ghosts = [0, 1].map(() => { const g = document.createElement('img'); g.className = 'lb-ghost'; g.alt = ''; g.hidden = true; g.draggable = false; lb.appendChild(g); return g; });
  const cur = () => (img.hidden ? vid : img);
  const srcOf = (el) => (el.dataset.video ? el.querySelector('video')?.poster || '' : el.currentSrc || el.src);
  const prepGhost = (g, el) => {
    const src = el ? srcOf(el) : '';
    if (!src) { g.hidden = true; return; }
    g.src = src; g.hidden = false;
    g.classList.toggle('is-vid', !!el.dataset.video);
    g.style.aspectRatio = el.dataset.video ? el.style.aspectRatio || '9 / 16' : '';
  };
  const GAP = 24, SNAP = 'transform .36s cubic-bezier(.2,.85,.25,1)';
  const setX = (dx, anim) => {
    const W = innerWidth + GAP, tr = anim ? SNAP : 'none', c = cur();
    c.style.transition = tr; c.style.transform = dx ? `translate3d(${dx}px,0,0)` : '';
    ghosts.forEach((g, i) => { g.style.transition = tr; g.style.transform = `translate(-50%,-50%) translate3d(${dx + (i ? W : -W)}px,0,0)`; });
  };
  const setY = (dy, anim) => {
    const c = cur(), k = Math.max(0, Math.min(1, dy / 520));
    c.style.transition = anim ? SNAP : 'none';
    c.style.transform = dy ? `translate3d(0,${dy}px,0) scale(${1 - k * 0.3})` : '';
    lb.style.transition = anim ? 'background-color .36s' : 'none';
    lb.style.backgroundColor = dy ? `rgba(8,8,8,${(0.97 * (1 - k * 0.9)).toFixed(3)})` : '';
    lb.classList.toggle('is-pull', dy > 6);
  };
  const resetSwipe = () => {
    [img, vid].forEach((m) => { if (m) { m.style.transition = ''; m.style.transform = ''; m.style.opacity = ''; } });
    ghosts.forEach((g) => { g.hidden = true; g.style.transform = ''; g.style.transition = ''; });
    lb.style.transition = ''; lb.style.backgroundColor = ''; lb.classList.remove('is-pull');
  };
  let busy = false;
  const commit = (dir) => {
    busy = true; setX(dir > 0 ? -(innerWidth + GAP) : innerWidth + GAP, true);
    setTimeout(() => {
      // the incoming neighbour now sits in the centre: keep it there until the real slide has painted, then swap
      const keep = ghosts[dir > 0 ? 1 : 0]; ghosts[dir > 0 ? 0 : 1].hidden = true;
      opening = true; show(at + dir); opening = false;
      const c = cur(); c.style.transition = 'none'; c.style.transform = ''; c.style.opacity = '0';
      const ready = img.hidden ? new Promise((r) => setTimeout(r, 120)) : (img.decode ? img.decode().catch(() => {}) : Promise.resolve());
      Promise.race([ready, new Promise((r) => setTimeout(r, 700))]).then(() => requestAnimationFrame(() => {
        c.style.opacity = '';
        requestAnimationFrame(() => { keep.hidden = true; resetSwipe(); busy = false; });
      }));
    }, 360);
  };
  let tx = 0, ty = 0, sox = 0, soy = 0, pinch = 0, pz = 1, lastTap = 0, moved = false;
  let mode = null, dx = 0, dy = 0, lx = 0, ly = 0, lt = 0, vx = 0, vy = 0;
  const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  lb.addEventListener('touchstart', (e) => {
    moved = false; mode = null; dx = dy = vx = vy = 0;
    if (busy) return;
    if (e.touches.length === 2) { pinch = dist(e.touches); pz = z; return; }
    tx = lx = e.touches[0].clientX; ty = ly = e.touches[0].clientY; lt = e.timeStamp; sox = ox; soy = oy;
    if (z <= 1 && set.length > 1) { prepGhost(ghosts[0], set[(at - 1 + set.length) % set.length]); prepGhost(ghosts[1], set[(at + 1) % set.length]); setX(0, false); }
  }, { passive: true });
  lb.addEventListener('touchmove', (e) => {
    if (busy) { e.preventDefault(); return; }
    if (e.touches.length === 2 && pinch && !img.hidden) { e.preventDefault(); img.style.transition = 'none'; z = Math.max(1, Math.min(zmax(), pz * dist(e.touches) / pinch)); if (z === 1) { ox = oy = 0; } clampPan(); applyZ(); moved = true; return; }
    if (e.touches.length !== 1) return;
    const x = e.touches[0].clientX, y = e.touches[0].clientY;
    if (z > 1 && !img.hidden) { e.preventDefault(); img.style.transition = 'none'; ox = sox + (x - tx); oy = soy + (y - ty); clampPan(); applyZ(); moved = true; return; }
    dx = x - tx; dy = y - ty;
    const dt = Math.max(1, e.timeStamp - lt); vx = (x - lx) / dt; vy = (y - ly) / dt; lx = x; ly = y; lt = e.timeStamp;
    if (!mode && Math.hypot(dx, dy) > 8) mode = Math.abs(dx) > Math.abs(dy) ? 'x' : dy > 0 ? 'y' : 'none';
    if (!mode || mode === 'none') return;
    e.preventDefault(); moved = true;
    if (mode === 'x') setX(set.length > 1 ? dx : dx * 0.25, false);
    else setY(Math.max(0, dy), false);
  }, { passive: false });
  lb.addEventListener('touchend', (e) => {
    if (busy) return;
    if (pinch && e.touches.length < 2) { pinch = 0; return; }
    if (mode === 'x') {
      mode = null;
      const W = innerWidth;
      if (set.length > 1 && (dx < -W * 0.2 || (vx < -0.35 && dx < -20))) commit(1);
      else if (set.length > 1 && (dx > W * 0.2 || (vx > 0.35 && dx > 20))) commit(-1);
      else { setX(0, true); setTimeout(() => { if (!busy) resetSwipe(); }, 380); }
      return;
    }
    if (mode === 'y') {
      mode = null;
      if (dy > 120 || (vy > 0.5 && dy > 30)) { lb.style.transition = ''; close(true); }
      else { setY(0, true); setTimeout(resetSwipe, 380); }
      return;
    }
    const ex = e.changedTouches[0].clientX - tx, ey = e.changedTouches[0].clientY - ty;
    const tap = !moved && Math.abs(ex) < 12 && Math.abs(ey) < 12;
    const now = Date.now();
    // double tap: zoom in where you tapped, double tap again: back to normal size
    if (tap && !img.hidden && now - lastTap < 320) {
      lastTap = 0; dblAt = now;
      img.style.transition = 'transform .4s cubic-bezier(.22,.8,.12,1)';
      if (z > 1) { z = 1; ox = 0; oy = 0; applyZ(); }
      else zoomAt(e.changedTouches[0].clientX, e.changedTouches[0].clientY, Math.min(2.5, zmax()));
      return;
    }
    if (tap) lastTap = now;
  }, { passive: true });
}

// horizontal rows: plain swipe/drag (no scroll-jacking) + a rail that shows there is more
const ru = document.documentElement.lang === 'ru';
document.querySelectorAll('[data-drag]').forEach((row) => {
  const items = () => [...row.children];
  const rail = document.createElement('div'); rail.className = 'rail mono';
  rail.innerHTML = `<span class="rail__n"><b>01</b> / <i>00</i></span><span class="rail__bar"><span class="rail__thumb"></span></span><span class="rail__btns"><button type="button" class="rail__btn" data-dir="-1" aria-label="${ru ? 'Назад' : 'Previous'}">←</button><button type="button" class="rail__btn" data-dir="1" aria-label="${ru ? 'Вперёд' : 'Next'}">→</button></span>`;
  row.after(rail);
  const nEl = rail.querySelector('b'), tEl = rail.querySelector('i'), thumb = rail.querySelector('.rail__thumb');
  const [prev, next] = rail.querySelectorAll('.rail__btn');
  function upd() {
    const max = row.scrollWidth - row.clientWidth, its = items();
    const over = max > 8;
    rail.hidden = !over; row.classList.toggle('has-more', over && row.scrollLeft < max - 8); row.classList.toggle('has-less', over && row.scrollLeft > 8);
    if (!over) return;
    const x = row.scrollLeft, rl = row.getBoundingClientRect().left;
    let i = its.findIndex((it) => it.getBoundingClientRect().right - rl > 40);
    if (x >= max - 8) i = its.length - 1;
    nEl.textContent = String(Math.max(1, i + 1)).padStart(2, '0'); tEl.textContent = String(its.length).padStart(2, '0');
    const f = row.clientWidth / row.scrollWidth;
    thumb.style.width = `${f * 100}%`; thumb.style.transform = `translateX(${(x / max) * (1 / f - 1) * 100}%)`;
    prev.disabled = x < 8; next.disabled = x > max - 8;
    rail.classList.toggle('is-moved', x > 8);
  }
  function go(dir) {
    const rl = row.getBoundingClientRect().left, its = items();
    let target;
    if (dir > 0) target = its.find((it) => it.getBoundingClientRect().left - rl > 24) || its[its.length - 1];
    else target = [...its].reverse().find((it) => it.getBoundingClientRect().left - rl < -24) || its[0];
    const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
    row.scrollTo({ left: Math.max(0, row.scrollLeft + target.getBoundingClientRect().left - rl - pad), behavior: 'smooth' });
  }
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  // the progress bar is a scrubber: drag the thumb (or tap the track) to move the row
  const bar = rail.querySelector('.rail__bar');
  let sd = null;
  const scrub = (cx) => {
    const r = bar.getBoundingClientRect(), max = row.scrollWidth - row.clientWidth;
    const f = row.clientWidth / row.scrollWidth, tw = r.width * f;
    const p = Math.min(1, Math.max(0, (cx - r.left - sd.off) / (r.width - tw)));
    row.scrollLeft = p * max;
  };
  bar.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const tr = thumb.getBoundingClientRect();
    const on = e.clientX >= tr.left && e.clientX <= tr.right;
    sd = { off: on ? e.clientX - tr.left : tr.width / 2 };
    bar.setPointerCapture(e.pointerId); rail.classList.add('is-scrub');
    row.style.scrollBehavior = 'auto'; scrub(e.clientX);
  });
  bar.addEventListener('pointermove', (e) => { if (sd) scrub(e.clientX); });
  const end = () => { sd = null; rail.classList.remove('is-scrub'); row.style.scrollBehavior = ''; };
  bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
  row.addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd); addEventListener('load', upd);
  row.querySelectorAll('img,video').forEach((m) => { m.addEventListener('load', upd); m.addEventListener('loadedmetadata', upd); });
  upd();
  // once, when the row first comes into view: a small nudge sideways and back
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; io.disconnect();
      if (row.scrollWidth - row.clientWidth < 40 || row.scrollLeft > 0) return;
      setTimeout(() => { if (row.scrollLeft > 0) return; row.classList.add('is-nudge'); setTimeout(() => row.classList.remove('is-nudge'), 1300); }, 700);
    }), { threshold: 0.6 });
    io.observe(row);
  }
});

// video cards: silent preview on hover (desktop)
if (matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('[data-video] video').forEach((v) => {
    const f = v.parentElement;
    f.addEventListener('mouseenter', () => v.play().catch(() => {}));
    // back to the cover frame, not the paused moment
    f.addEventListener('mouseleave', () => { v.pause(); v.currentTime = 0; v.load(); });
    f.addEventListener('click', () => { v.pause(); v.currentTime = 0; v.load(); });
  });
}
