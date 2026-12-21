import fallbackDigest from '../data/fallback-digest.json';
import fallbackPodcasts from '../data/fallback-podcasts.json';
import fallbackLife from '../data/fallback-life-cases.json';
import fallbackMeta from '../data/fallback-metadata.json';

function withBase(path) {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

async function fetchJSON(path, fallback) {
  try {
    const res = await fetch(withBase(path), { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { data, source: 'remote', error: null };
  } catch (error) {
    return { data: fallback, source: 'fallback', error: error.message || 'Failed to load' };
  }
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeDigest(raw, fallback) {
  const base = raw && typeof raw === 'object' ? raw : fallback;
  return {
    generated_at: base.generated_at || null,
    highlights: safeArray(base.highlights),
    categories: {
      ai: safeArray(base.categories?.ai),
      dev: safeArray(base.categories?.dev),
    },
  };
}

function normalizePodcasts(raw, fallback) {
  const base = raw && typeof raw === 'object' ? raw : fallback;
  return {
    generated_at: base.generated_at || null,
    items: safeArray(base.items),
  };
}

function normalizeLife(raw, fallback) {
  const base = raw && typeof raw === 'object' ? raw : fallback;
  return {
    generated_at: base.generated_at || null,
    items: safeArray(base.items),
  };
}

function normalizeMeta(raw, fallback) {
  const base = raw && typeof raw === 'object' ? raw : fallback;
  return {
    ...fallback,
    ...base,
    feed_stats: {
      ...fallback.feed_stats,
      ...base.feed_stats,
    },
  };
}

export async function loadAllContent() {
  const [digestRes, podcastRes, lifeRes, metaRes] = await Promise.all([
    fetchJSON('data/digest.json', fallbackDigest),
    fetchJSON('data/podcasts.json', fallbackPodcasts),
    fetchJSON('data/life-cases.json', fallbackLife),
    fetchJSON('data/metadata.json', fallbackMeta),
  ]);

  const digest = normalizeDigest(digestRes.data, fallbackDigest);
  const podcasts = normalizePodcasts(podcastRes.data, fallbackPodcasts);
  const life = normalizeLife(lifeRes.data, fallbackLife);
  const metadata = normalizeMeta(metaRes.data, fallbackMeta);

  const usedFallback = [digestRes, podcastRes, lifeRes, metaRes].some((r) => r.source === 'fallback');

  return {
    digest,
    podcasts,
    life,
    metadata,
    status: {
      usedFallback,
      details: {
        digest: digestRes.source,
        podcasts: podcastRes.source,
        life: lifeRes.source,
        metadata: metaRes.source,
      },
    },
  };
}
