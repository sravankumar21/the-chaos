export function normalizeText(value) {
  return String(value || '').toLowerCase().trim();
}

export function matchesQuery(item, query) {
  const q = normalizeText(query);
  if (!q) return true;
  const haystack = [
    item.title,
    item.summary,
    item.simple_takeaway,
    item.description,
    item.scenario,
    item.source,
    item.publisher,
    item.host,
    item.category,
    ...(Array.isArray(item.tags) ? item.tags : []),
  ]
    .filter(Boolean)
    .map(normalizeText)
    .join(' ');
  return haystack.includes(q);
}

export function importanceRank(value) {
  const v = normalizeText(value);
  if (v === 'high') return 3;
  if (v === 'medium') return 2;
  return 1;
}

export function sortByDateDesc(items) {
  return [...items].sort((a, b) => {
    const da = new Date(a.published_at || a.fetched_at || 0).getTime() || 0;
    const db = new Date(b.published_at || b.fetched_at || 0).getTime() || 0;
    return db - da;
  });
}

export function sortDigestItems(items) {
  return [...items].sort((a, b) => {
    const imp = importanceRank(b.importance) - importanceRank(a.importance);
    if (imp !== 0) return imp;
    const da = new Date(a.published_at || 0).getTime() || 0;
    const db = new Date(b.published_at || 0).getTime() || 0;
    return db - da;
  });
}

export function uniqueById(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const id = item.id || item.source_url || item.title;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(item);
  }
  return out;
}

export function estimateReadingTime(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 220));
  return `${mins} min read`;
}

export function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export { formatDisplayDate } from './date';
