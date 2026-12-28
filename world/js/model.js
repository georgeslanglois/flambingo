// What the map shows: one symbol per festival at a location (its editions together), or one for a simple location.
export function spotsOf(locations) {
  return locations.flatMap(l => {
    const fill = v => ({ about: '', start: '', end: '', photos: [], posts: [], ...v }); l = { ...l, events: (l.events || []).map(fill), stop: fill(l) }; l.stop.icon ||= 'pin';
    const base = { loc: l.id, lat: l.lat, lng: l.lng, country: l.country };
    if (!l.events.length) return [{ ...base, id: l.id, place: true, name: l.name, where: '', icon: l.stop.icon, about: l.stop.about, visits: [l.stop] }];
    const g = new Map();
    for (const e of [...l.events].sort((a, b) => a.start < b.start ? 1 : -1)) { const k = e.name.trim().toLowerCase(); g.has(k) ? g.get(k).push(e) : g.set(k, [e]); }
    return [...g].map(([k, es]) => { const pick = x => es.find(e => e[x])?.[x] || ''; return { ...base, id: `${l.id}~${k}`, name: es[0].name, where: l.name, icon: es[0].icon, logo: pick('logo'), url: pick('url'), about: pick('about'), visits: es }; });
  });
}
