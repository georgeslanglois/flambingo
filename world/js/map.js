// The cartoon world: countries painted on a canvas, pins and route as HTML/SVG on top.
import { zoom, zoomIdentity, select } from './d3-zoom.js';
import { W, H, TOP, COUNTRIES } from './world.js';
import { country, t } from './i18n.js';
const K = W / (2 * Math.PI), INK = '#17130f', FILL = ['#8ed04f', '#c4e05f', '#fbd04c', '#f9a94a', '#5fbd6a'];
export const project = (lng, lat) => [W / 2 + lng * Math.PI / 180 * K, TOP - 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * lat * Math.PI / 180)) * K];
export const unproject = (x, y) => [(x - W / 2) / K * 180 / Math.PI, 2.5 * (Math.atan(Math.exp(.8 * (TOP - y) / K)) - Math.PI / 4) * 180 / Math.PI];
let shapes; const prep = () => shapes ||= COUNTRIES.map(c => ({ ...c, p: new Path2D(c.d) }));
const LAND = () => prep.land ||= (() => { const p = new Path2D(); for (const c of prep()) p.addPath(c.p); return p; })();

// Quiet scenery in tones of the ground, so the festival symbols stay the loud thing. [kind, lng, lat]
const DECOR = [['m', -118, 45], ['m', -110, 40], ['t', -80, 47], ['t', -100, 54], ['t', -72, 51], ['m', -128, 58], ['c', -104, 27], ['t', -88, 35], ['p', -90, 17], ['m', -72, -14], ['m', -70, -31], ['t', -62, -5], ['t', -66, -1], ['t', -56, -9], ['t', -58, 3], ['c', -66, -42], ['t', 16, 63], ['t', 27, 63], ['m', 10, 46.5], ['t', 24, 53], ['t', 45, 58], ['t', 58, 62], ['t', 78, 60], ['t', 95, 63], ['t', 115, 62], ['t', 132, 66], ['m', 148, 65], ['m', 86, 30], ['m', 78, 35], ['m', 95, 37], ['m', 60, 58], ['c', 6, 25], ['c', 24, 24], ['p', -5, 20], ['p', 47, 22], ['t', 22, 0], ['t', 17, -4], ['t', 27, 5], ['m', 37, -3], ['t', 30, -13], ['c', 20, -24], ['t', 105, 29], ['t', 102, 17], ['t', 114, 1], ['p', 142, -5], ['c', 126, -25], ['c', 134, -22], ['t', 146, -33], ['c', 121, -30], ['m', 170, -44], ['m', -42, 72], ['p', 80, 14], ['t', 125, 47]];
const SEA = [['w', -30, 28], ['w', -40, 50], ['w', -20, -5], ['w', -15, -30], ['w', -28, -44], ['w', 72, -12], ['w', 85, -32], ['w', 60, -45], ['w', -140, 20], ['w', -120, -10], ['w', -150, -30], ['w', -105, -40], ['w', 165, 25], ['w', 170, 5], ['w', 155, 45], ['w', -165, 45], ['w', 100, -48], ['w', -55, 32], ['w', 5, -50], ['whale', -33, 12], ['whale', 92, -20], ['whale', -135, -22], ['whale', 160, 34], ['ship', -45, 40], ['ship', 3, -22], ['ship', -145, 38]];
const D = {
  m: ['M-11 6L-3-8L2-1L6-6L12 6z', 'M-3-8l-3 5l3-1l3 2z'], t: ['M0-10l5 7h-2l4 6h-14l4-6h-2zM-1 3h2v3h-2z'], c: ['M-2 7V-7q0-2 2-2t2 2v5h3v-4q0-1.500 1.500-1.500t1.500 1.500v5q0 2-2 2h-4v6zM-2 2h-3q-2 0-2-2v-3q0-1.500 1.500-1.500t1.500 1.500v2h2'],
  p: ['M-1 8q0-8 2-13l2 1q-2 5-1 12zM2-5q-6-6-11 0q6-1 11 0zM2-5q-4-6-9-6q6 3 9 6zM2-5q2-7 8-5q-5 1-8 5zM2-5q6-2 8 4q-4-4-8-4z'],
};
function decor(g, z, f) {
  const s = Math.min(1.5, .72 + .2 * Math.log2(Math.max(1, z)));
  for (const [k, lng, lat] of DECOR) { const [x, y] = f(...project(lng, lat)); if (x < -30 || y < -30 || x > g.vw + 30 || y > g.vh + 30) continue; g.save(); g.translate(x, y); g.scale(s, s); const p = D[k].map(d => new Path2D(d)); g.fillStyle = 'rgba(40,95,35,.42)'; g.fill(p[0]); if (p[1]) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(p[1]); } g.restore(); }
  g.lineCap = g.lineJoin = 'round';
  for (const [k, lng, lat] of SEA) { const [x, y] = f(...project(lng, lat)); if (x < -40 || y < -40 || x > g.vw + 40 || y > g.vh + 40) continue; g.save(); g.translate(x, y); g.scale(s * 1.150, s * 1.150); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2;
    if (k === 'w') g.stroke(new Path2D('M-14 0q3.500-5 7 0t7 0t7 0M-5 7q3.500-5 7 0t7 0'));
    else { const b = new Path2D(k === 'whale' ? 'M-17 2q1-11 14-11q11 0 15 9q4-1 4-7q-6 0-6-5q5 0 7 3q2-3 7-3q0 6-6 6q0 14-17 14q-16 0-18-6z' : 'M-15 4h30l-5 9h-20zM-1 1v-19q12 6 13 17zM-4 1v-14q-8 5-9 13z'); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(b); g.lineWidth = 1.600; g.strokeStyle = 'rgba(20,70,110,.5)'; g.stroke(b); if (k === 'whale') { g.fillStyle = 'rgba(20,70,110,.6)'; g.beginPath(); g.arc(-10, -1, 1.300, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(new Path2D('M-6-12q0-6-5-6M-6-12q0-6 5-6')); } }
    g.restore(); }
}

export function createMap(root, { onTap } = {}) {
  root.innerHTML = '<canvas></canvas><svg class="route" aria-hidden="true"></svg><div class="pins"></div>';
  const [cv, svg, pins] = root.children, g = cv.getContext('2d');
  let T = zoomIdentity, w = 0, h = 0, raf = 0, items = [], route = [], him = null, ready = false;
  const f = (x, y) => [T.applyX(x), T.applyY(y)];
  function base() {
    const dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.vw = w; g.vh = h; g.fillStyle = '#7cc8ea'; g.fillRect(0, 0, w, h);
    const k = T.k, land = LAND(), at = (dx, dy) => g.setTransform(dpr * k, 0, 0, dpr * k, dpr * (T.x + dx), dpr * (T.y + dy));
    g.lineJoin = 'round';
    at(0, 0); g.strokeStyle = '#a5dcf3'; g.lineWidth = 18 / k; g.stroke(land);          // shallow water
    const deep = Math.min(9, 3 + k * 1.200); at(0, deep); g.fillStyle = '#2f7fae'; g.fill(land); g.strokeStyle = '#2f7fae'; g.lineWidth = 2 / k; g.stroke(land); // cut-out shadow
    at(0, 0); g.strokeStyle = INK; g.lineWidth = Math.min(4.500, 2.400 + k * .3) / k; g.stroke(land);
    for (const c of prep()) { g.fillStyle = c.a === 'GL' ? '#f4f7ee' : FILL[c.c]; g.fill(c.p); }
    g.strokeStyle = 'rgba(23,19,15,.42)'; g.lineWidth = Math.min(1.600, .5 + k * .2) / k; for (const c of prep()) g.stroke(c.p);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); decor(g, k / (Math.max(w, 700) / W), f); labels(k);
  }
  function labels(k) {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const o = [[-38, 22], [-150, 8], [78, -24], [-60, -55], [0, 76]], fs = Math.min(26, 11 + k * 5); g.font = `${fs}px "Lilita One", sans-serif`; g.fillStyle = 'rgba(16,72,112,.5)';
    if (k < 6) t('oceans').forEach((n, i) => { const [x, y] = f(...project(...o[i])); n.split(' ').forEach((l, j) => g.fillText(l, x, y + j * fs * 1.050)); });
    for (const c of prep()) { const px = c.w * k; if (!c.a || px < 90) continue; const n = country(c.a), s = Math.min(24, 11 + px / 70); g.font = `${s}px "Lilita One", sans-serif`; if (g.measureText(n).width > px * .8) continue; const [x, y] = f(c.x, c.y); if (x < -99 || y < -20 || x > w + 99 || y > h + 20) continue; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3.500; g.strokeText(n, x, y); g.fillStyle = '#3c3a22'; g.fillText(n, x, y); }
  }
  // Pins keep their point on the true spot; the round symbols push each other apart.
  function place() {
    const z = Math.log2(Math.max(1, T.k / (Math.max(w, 700) / W))), R = Math.min(48, (w < 600 ? 25 : 28) + z * 5.5);
    root.style.setProperty('--r', R + 'px');
    g.font = `${Math.max(13, Math.min(18, R * .42))}px "Lilita One", sans-serif`;
    // Each symbol sits on its place; crowded ones are nudged apart, with a stem back to the true spot.
    const n = items.map((it, i) => { const [ax, ay] = f(...it.xy), bw = Math.max(2 * R, (it.name ? g.measureText(it.name).width : 0) + 22) + 6; return { it, ax, ay, bw, x: ax + Math.cos(i * 2.4) * .5, y: ay + Math.sin(i * 2.4) * .5 }; });
    const bh = 2 * R + 28;
    if (n.length < 250) for (let s = 0; s < 70; s++) {
      if (s < 50) for (const a of n) { a.x += (a.ax - a.x) * .06; a.y += (a.ay - a.y) * .06; }
      for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) { const a = n[i], b = n[j], dx = b.x - a.x, dy = b.y - a.y, ox = (a.bw + b.bw) / 2 - Math.abs(dx), oy = bh - Math.abs(dy); if (ox > 0 && oy > 0) { if (ox * (Math.hypot(a.ax - b.ax, a.ay - b.ay) < 4 ? .4 : 1.6) < oy) { const m = ox / 2 * (dx < 0 ? -1 : 1); a.x -= m; b.x += m; } else { const m = oy / 2 * (dy < 0 ? -1 : 1); a.y -= m; b.y += m; } } }
    }
    let stems = '';
    for (const a of n) { a.it.el.style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px)`; a.it.pos = a; if (Math.hypot(a.x - a.ax, a.y - a.ay) > R * .5) stems += `<path class="stem" d="M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${a.ax.toFixed(1)} ${a.ay.toFixed(1)}"/><circle class="tip" cx="${a.ax.toFixed(1)}" cy="${a.ay.toFixed(1)}" r="5"/>`; }
    let r = '';
    route.forEach(([a, b, planned], i) => { const [x1, y1] = f(...a), [x2, y2] = f(...b), dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy); if (d < 14) return; const c = .2 + (i % 3) * .07, mx = (x1 + x2) / 2 - dy * c, my = (y1 + y2) / 2 + dx * c, p = `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`; r += `<path class="leg-b" d="${p}"/><path class="leg ${planned ? 'plan' : ''}" d="${p}"/>`; });
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = r + stems;
    if (him) { const a = items.find(i => i.id === him.id)?.pos; him.el.hidden = !a; if (a) him.el.style.transform = `translate(${(a.x + R * .95).toFixed(1)}px,${(a.y - R * .95).toFixed(1)}px)`; }
  }
  const draw = () => { raf = 0; if (w && h) { base(); place(); } };
  const ask = () => raf ||= requestAnimationFrame(draw);
  const zm = zoom().on('zoom', e => { T = e.transform; ask(); }).clickDistance(6);
  const sel = select(root).call(zm).on('dblclick.zoom', null);
  if (onTap) root.addEventListener('click', e => { const b = root.getBoundingClientRect(); onTap(unproject(...T.invert([e.clientX - b.left, e.clientY - b.top]))); });
  let pending = null;
  const go = (tr, ms) => { if (ms && !matchMedia('(prefers-reduced-motion:reduce)').matches) sel.transition().duration(ms).call(zm.transform, tr); else sel.call(zm.transform, tr); };
  const pad = () => root.pad?.() || { l: 0, r: 0, t: 0, b: 0 };
  const api = {
    redraw: ask,
    pins(list) { items = list.map(i => ({ ...i, xy: project(i.lng, i.lat) })); pins.replaceChildren(...items.map(i => i.el)); if (him) pins.append(him.el); ask(); },
    route(legs) { route = legs.map(([a, b, p]) => [project(a.lng, a.lat), project(b.lng, b.lat), p]); ask(); },
    him(o) { him?.el.remove(); him = o; if (o) pins.append(o.el); ask(); },
    world(ms = 0) { if (!ready) return pending = () => api.world(); const k = w < 700 ? null : Math.max(w / W, h / H); if (k) return go(zoomIdentity.translate((w - W * k) / 2, (h - H * k) / 2).scale(k), ms); api.all(ms); },
    all(ms = 0) { if (!ready) return pending = () => api.all(); if (!items.length) return w && go(zoomIdentity.translate((w - W * w / W) / 2, (h - H * w / W) / 2).scale(w / W), 0); const X = items.map(i => i.xy[0]), Y = items.map(i => i.xy[1]), p = pad(), x0 = Math.min(...X) - 60, x1 = Math.max(...X) + 60, y0 = Math.min(...Y) - 70, y1 = Math.max(...Y) + 40, vw = w - p.l - p.r, vh = h - p.t - p.b, k = Math.min(14, vw / (x1 - x0), vh / (y1 - y0)); go(zoomIdentity.translate(p.l + vw / 2 - k * (x0 + x1) / 2, p.t + vh / 2 - k * (y0 + y1) / 2).scale(k), ms); },
    fly(lng, lat, k, ms = 900) { if (!ready) return pending = () => api.fly(lng, lat, k, 0); const [x, y] = project(lng, lat), p = pad(); k = Math.max(k, T.k); go(zoomIdentity.translate(p.l + (w - p.l - p.r) / 2 - x * k, p.t + (h - p.t - p.b) * .5 - y * k).scale(k), ms); },
    by(n) { sel.transition().duration(220).call(zm.scaleBy, n); },
    destroy() { ro.disconnect(); cancelAnimationFrame(raf); root.innerHTML = ''; },
  };
  const ro = new ResizeObserver(() => { const nw = root.clientWidth, nh = root.clientHeight; if (!nw || !nh || (nw === w && nh === h)) return; w = nw; h = nh; zm.extent([[0, 0], [w, h]]).scaleExtent([Math.min(w / W, h / H) * .95, 60]).translateExtent([[-120, -260], [W + 120, H + 260]]); if (!ready) { ready = true; (pending || api.world)(); } ask(); });
  ro.observe(root); document.fonts?.load('20px "Lilita One"').then(ask); 
  return api;
}
