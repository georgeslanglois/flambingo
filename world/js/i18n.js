const T = {
  en: {
    title: 'Where in the world is Mr Flambingo?', panel: 'Admin Panel', soon: 'Soon', back: 'Back to the map', lang: 'Português', zin: 'Zoom in', zout: 'Zoom out', all: 'See everything', close: 'Close',
    now: 'Right now at', nextAt: 'Next festival', lastAt: 'Last seen at', off: 'Off the radar', offSub: 'Location unknown. Follow the wet people.', nothing: 'The journey starts soon',
    day: (a, b) => `Day ${a} of ${b}`, inDays: n => n === 1 ? 'Tomorrow' : `In ${n} days`, been: 'Been', planned: 'Planned', live: 'Now', stops: 'The journey, stop by stop',
    noPhotos: 'No photos yet.', photos: 'Photos', posts: 'On Instagram', open: 'Open on Instagram', site: 'Festival website', editions: 'Editions', spray: 'Spray some water', here: 'Mr Flambingo is here',
    err: 'The map data didn’t load. Check your connection and try again.', retry: 'Try again',
    oceans: ['Atlantic Ocean', 'Pacific Ocean', 'Indian Ocean', 'Southern Ocean', 'Arctic Ocean'],
  },
  pt: {
    title: 'Onde no mundo está Mr Flambingo?', panel: 'Painel Admin', soon: 'Em breve', back: 'Voltar ao mapa', lang: 'English', zin: 'Aproximar', zout: 'Afastar', all: 'Ver tudo', close: 'Fechar',
    now: 'Agora em', nextAt: 'Próximo festival', lastAt: 'Visto por último em', off: 'Fora do radar', offSub: 'Local desconhecido. Siga as pessoas molhadas.', nothing: 'A jornada começa em breve',
    day: (a, b) => `Dia ${a} de ${b}`, inDays: n => n === 1 ? 'Amanhã' : `Em ${n} dias`, been: 'Já foi', planned: 'Planejado', live: 'Agora', stops: 'A jornada, parada por parada',
    noPhotos: 'Ainda não há fotos.', photos: 'Fotos', posts: 'No Instagram', open: 'Abrir no Instagram', site: 'Site do festival', editions: 'Edições', spray: 'Borrifar água', here: 'Mr Flambingo está aqui',
    err: 'Os dados do mapa não carregaram. Confira sua conexão e tente de novo.', retry: 'Tentar de novo',
    oceans: ['Oceano Atlântico', 'Oceano Pacífico', 'Oceano Índico', 'Oceano Antártico', 'Oceano Ártico'],
  },
};
let lang = 'en';
try { lang = localStorage.getItem('flam-lang') || (navigator.language.startsWith('pt') ? 'pt' : 'en'); } catch {}
if (!T[lang]) lang = 'en';
export const L = () => lang;
export const t = k => T[lang][k];
export const setLang = l => { lang = l; document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en'; try { localStorage.setItem('flam-lang', l); } catch {} };
setLang(lang);
const loc = () => lang === 'pt' ? 'pt-BR' : 'en-GB';
export const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
export const daysBetween = (a, b) => Math.round((b - a) / 864e5);
export const range = v => { const f = new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'short', year: 'numeric' }); return v.end && v.end !== v.start ? f.formatRange(day(v.start), day(v.end)) : f.format(day(v.start)); };
export const monthYear = v => new Intl.DateTimeFormat(loc(), { month: 'short', year: 'numeric' }).format(day(v.start));
export const country = c => { try { return c ? new Intl.DisplayNames(loc(), { type: 'region' }).of(c) : ''; } catch { return c; } };
export const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
