import { createMap } from './map.js';
import { icon } from './icons.js';
import { SETTINGS, LOCATIONS } from '../locations.js';
import { spotsOf } from './model.js';
import { t, L, setLang, day, today, daysBetween, range, monthYear, country, esc } from './i18n.js';
const $ = s => document.querySelector(s);
let data, map, open = null;

const state = v => { const n = today(); return day(v.start) > n ? 'planned' : day(v.end || v.start) >= n ? 'live' : 'been'; };
const stopsOf = d => d.spots.flatMap(f => f.visits.filter(v => v.start).map(v => ({ f, v, s: state(v) }))).sort((a, b) => a.v.start < b.v.start ? -1 : 1);
// Current position: the setting in locations.js first, then the dates, then the last stop that ended.
function where(stops) {
  const w = data.settings.where, live = stops.filter(s => s.s === 'live').pop(), last = stops.filter(s => s.s === 'been').pop(), next = stops.find(s => s.s === 'planned' && !s.f.place);
  if (w === 'hidden') return { kind: 'off', next };
  const here = w && w !== 'auto' ? data.spots.filter(x => x.loc === w) : [];
  if (here.length) { const at = k => stops.filter(s => s.f.loc === w && s.s === k).pop(), on = at('live'); return { kind: 'live', f: (on || at('been'))?.f || here[0], v: on?.v, next }; }
  if (live) return { kind: 'live', f: live.f, v: live.v, next };
  return { kind: 'last', f: last?.f, next };
}
const topState = (f, w) => { const s = f.visits.filter(v => v.start).map(state); return w.kind === 'live' && w.f === f ? 'live' : s.includes('live') && w.kind !== 'off' ? 'live' : s.includes('been') || !s.length ? 'been' : 'planned'; };

function render() {
  document.title = t('title'); $('#h1').textContent = t('title');
  $('#lang').textContent = t('lang'); if ($('#admin')) { $('#admin span').textContent = t('panel'); $('#admin b').textContent = t('soon') || ''; }
  for (const [id, k] of [['zin', 'zin'], ['zout', 'zout'], ['zall', 'all']]) { $('#' + id).ariaLabel = t(k); $('#' + id).title = t(k); }
  if (!data) return;
  const stops = stopsOf(data), w = where(stops);
  map.pins(data.spots.map(f => {
    const el = document.createElement('button'), n = f.visits.length; el.className = `pin${f.place ? ' place' : ''} s-${topState(f, w)}${open === f.id ? ' on' : ''}`;
    el.innerHTML = `<i>${icon(f.icon)}</i>${n > 1 ? `<em>×${n}</em>` : ''}<b>${esc(f.name)}</b>`; el.onclick = () => show(f.id); el.dataset.id = f.id;
    return { id: f.id, name: f.name, lng: f.lng, lat: f.lat, el };
  }));
  // One line only: from the last stop to the next festival, and none while a stop is under way.
  map.route(w.f && w.next && !w.v ? [[w.f, w.next.f, true]] : []);
  if (w.f) { const el = document.createElement('button'); el.className = 'him'; el.ariaLabel = w.kind === 'live' ? t('here') : `${t('lastAt')} ${w.f.name}`; el.title = t('spray'); el.innerHTML = '<img src="img/him.webp" alt="">'; el.onclick = () => spray(el); map.him({ id: w.f.id, el }); } else map.him(null);
  // Status ribbon
  const nx = w.next && `${t('nextAt')}: ${w.next.f.name}, ${t('inDays')(daysBetween(today(), day(w.next.v.start))).toLowerCase()}`;
  let a = '', b = '', c = '';
  if (w.kind === 'live') { a = t('now'); b = w.f.name; c = w.v ? `${t('day')(daysBetween(day(w.v.start), today()) + 1, daysBetween(day(w.v.start), day(w.v.end || w.v.start)) + 1)}${w.f.country ? ', ' + country(w.f.country) : ''}` : w.f.where || country(w.f.country); }
  else if (w.kind === 'off') { b = t('off'); c = t('offSub'); }
  else if (w.f) { a = t('lastAt'); b = w.f.name; c = nx || w.f.where; }
  else { b = w.next ? w.next.f.name : t('nothing'); a = w.next ? t('nextAt') : ''; c = w.next ? t('inDays')(daysBetween(today(), day(w.next.v.start))) : ''; }
  $('#status').innerHTML = `<img src="img/him.webp" alt=""><div>${a ? `<span>${esc(a)}</span>` : ''}<strong>${esc(b)}</strong><span>${esc(c)}</span></div>`;
  $('#status').onclick = () => { const f = w.f || w.next?.f; if (f && w.kind !== 'off') show(f.id); };
  $('#stops').ariaLabel = t('stops');
  $('#stops').innerHTML = stops.map(s => `<button class="stop s-${s.s}${open === s.f.id ? ' on' : ''}" data-id="${esc(s.f.id)}"><i>${icon(s.f.icon)}</i><div><b>${esc(s.f.name)}</b><span>${esc(monthYear(s.v))}</span></div></button>`).join('');
  const cue = $('#stops .s-live') || $('#stops .s-planned'); if (cue) $('#stops').scrollLeft = cue.offsetLeft - 90;
  if (open) card();
}
const igCode = u => { const m = /instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/.exec(u); return m && `https://www.instagram.com/${m[1]}/${m[2]}/`; };
const link = u => /^https?:\/\//i.test(u) ? esc(u) : '';
function card() {
  const f = data.spots.find(x => x.id === open), el = $('#card'); if (!f) return hide();
  const vs = [...f.visits].filter(v => v.start || f.place).sort((a, b) => a.start < b.start ? 1 : -1);
  el.ariaLabel = f.name;
  el.innerHTML = `<div class="top">${icon(f.icon)}${f.logo ? `<img class="flogo" src="${esc(f.logo)}" alt="${esc(f.name)}">` : ''}<button class="btn sq x" aria-label="${t('close')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class="in"><h2>${esc(f.name)}</h2><p class="loc">${esc([f.where, country(f.country)].filter(Boolean).join(', '))}</p>${f.about ? `<p>${esc(f.about)}</p>` : ''}
  ${link(f.url || '') ? `<a class="btn" href="${link(f.url)}" target="_blank" rel="noopener">${t('site')}</a>` : ''}
  ${vs.map(v => { const s = v.start ? state(v) : '', note = v.note, posts = (v.posts || []).map(igCode).filter(Boolean);
    if (!s && !v.photos.length && !posts.length) return ''; return `<section class="ed">${s ? `<h3>${esc(range(v))}<span class="tag s-${s}">${t(s)}</span></h3>` : ''}${note ? `<p>${esc(note)}</p>` : ''}${v.photos?.length ? `<div class="pics">${v.photos.map(p => `<img src="${esc(p)}" alt="${esc(f.name)}" loading="lazy">`).join('')}</div>` : s === 'been' && !posts.length ? `<p class="none">${t('noPhotos')}</p>` : ''}${posts.map(u => `<iframe class="ig" src="${u}embed/" loading="lazy" title="Instagram"></iframe>`).join('')}</section>`; }).join('')}</div>`;
  el.querySelector('.x').onclick = hide;
}
function mark() { document.querySelectorAll('[data-id]').forEach(e => e.classList.toggle('on', e.dataset.id === open)); }
function show(id) { const f = data.spots.find(x => x.id === id); if (!f) return; open = id; card(); $('#card').hidden = false; $('#site').classList.add('reading'); $('#card').scrollTop = 0; $('#card').focus({ preventScroll: true }); mark(); map.fly(f.lng, f.lat, innerWidth < 760 ? 2.6 : 3.4); }
function hide() { const id = open; open = null; $('#card').hidden = true; $('#site').classList.remove('reading'); mark(); [...document.querySelectorAll('.pin')].find(p => p.dataset.id === id)?.focus({ preventScroll: true }); }
function spray(el) {
  const b = el.querySelector('img').getBoundingClientRect(), x = b.left + b.width * .8, y = b.top + b.height * .25;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 34; i++) { const d = document.createElement('i'), a = -1.9 + Math.random() * 2.2, r = 90 + Math.random() * 210; d.style.cssText = `left:${x}px;top:${y}px;--d:${6 + Math.random() * 12}px;--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r + 70}px;--t:${.6 + Math.random() * .7}s`; d.onanimationend = () => d.remove(); frag.append(d); }
  $('#mist').append(frag);
}

$('#map').pad = () => {
  const m = $('#map').getBoundingClientRect(), c = open && $('#card').getBoundingClientRect();
  if (innerWidth <= 760) return { l: 40, r: 40, t: c ? 30 : 110, b: c ? m.bottom - c.top + 40 : 112 };
  return { l: 40, r: c ? m.right - c.left : 70, t: 60, b: 40 };
};
map = createMap($('#map'));
$('#logo').onclick = () => map.world(700);
$('#zin').onclick = () => map.by(1.7); $('#zout').onclick = () => map.by(1 / 1.7); $('#zall').onclick = () => map.all(700);
$('#lang').onclick = () => { setLang(L() === 'en' ? 'pt' : 'en'); render(); };
$('#stops').onclick = e => { const b = e.target.closest('.stop'); if (b) show(b.dataset.id); };
addEventListener('keydown', e => { if (e.key === 'Escape' && open) hide(); });
data = { settings: SETTINGS, locations: LOCATIONS }; data.spots = spotsOf(LOCATIONS);
render(); map.world();
