import site from '../data/site.json';
import services from '../data/services.json';
import siteRu from '../data/site.ru.json';
import servicesRu from '../data/services.ru.json';
const mods = import.meta.glob('../content/projects/*.json', { eager: true });
const modsRu = import.meta.glob('../content/projects-ru/*.json', { eager: true });
const LISTS = ['tags', 'services', 'feed', 'stories', 'ads', 'scope', 'panelImages', 'extras', 'chapters', 'videos', 'stats', 'heroMeta'];
const norm = (d) => { const o = { ...d }; for (const k of LISTS) if (!Array.isArray(o[k])) o[k] = []; if (!o.wall?.length) delete o.wall; if (!o.stats.length) delete o.stats; if (!o.testimonial?.text || /goes here/i.test(o.testimonial.text)) delete o.testimonial; o.order = Number(o.order) || 99; return o; };

// Russian files hold only the texts; everything else (photos, order, colours) comes from the English file.
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const empty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
export const merge = (base, over) => {
  if (empty(over)) return base;
  if (Array.isArray(base) && Array.isArray(over)) {
    if (base.some(isObj) || over.some(isObj)) return base.map((b, i) => (isObj(b) ? merge(b, over[i]) : (empty(over[i]) ? b : over[i])));
    return over;
  }
  if (isObj(base) && isObj(over)) { const o = { ...base }; for (const k of Object.keys(over)) o[k] = merge(base[k], over[k]); return o; }
  return over;
};
const slugOf = (p) => p.split('/').pop().replace('.json', '');
const ruBySlug = Object.fromEntries(Object.entries(modsRu).map(([p, m]) => [slugOf(p), m.default || m]));
const build = (lang) => Object.entries(mods).map(([p, m]) => {
  const slug = slugOf(p); const en = { slug, ...(m.default || m) };
  return norm(lang === 'ru' ? merge(en, ruBySlug[slug]) : en);
}).sort((a, b) => a.order - b.order);

export const projects = build('en');
// AI content cases: same idea, the Russian file only overrides the texts
const aiMods = import.meta.glob('../content/ai/*.json', { eager: true });
const aiModsRu = import.meta.glob('../content/ai-ru/*.json', { eager: true });
const aiRu = Object.fromEntries(Object.entries(aiModsRu).map(([p, m]) => [slugOf(p), m.default || m]));
const buildAi = (lang) => Object.entries(aiMods).map(([p, m]) => {
  const slug = slugOf(p); const en = { slug, ...(m.default || m) };
  return lang === 'ru' ? merge(en, aiRu[slug]) : en;
}).sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
const DATA = {
  en: { site, services, projects, ai: buildAi('en') },
  ru: { site: merge(site, siteRu), services: merge(services, servicesRu), projects: build('ru'), ai: buildAi('ru') },
};
export const getData = (lang = 'en') => DATA[lang] || DATA.en;
export { site, services };
export const rel = (depth) => (p) => (depth ? '../'.repeat(depth) : './') + String(p).replace(/^\//, '');
// page links: inside the Russian version every page link points into /ru/
export const link = (depth, lang) => { const u = rel(depth); return (p) => u((lang === 'ru' ? 'ru/' : '') + String(p).replace(/^\//, '')); };
export const filters = ['All', 'SMM', 'Cars', 'Events', 'Ads', 'Videos', 'AI', 'Branding', 'Web'];
export const visuals = projects.flatMap((p) => [
  ...p.feed.map((src) => ({ src, p, kind: 'feed' })),
  ...p.stories.map((src) => ({ src, p, kind: 'stories' })),
  ...p.ads.map((src) => ({ src, p, kind: 'ads' })),
]);
export const pad = (n) => String(n).padStart(2, '0');
