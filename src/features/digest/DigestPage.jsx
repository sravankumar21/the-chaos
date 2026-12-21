import { useMemo, useState } from 'react';
import { ArrowUpRight, Sparkles, Zap } from 'lucide-react';
import { SearchBar } from '../../components/SearchBar';
import { FilterPills } from '../../components/FilterPills';
import { ArticleCard } from '../../components/ArticleCard';
import { EmptyState, LoadingState } from '../../components/States';
import { PageHeading } from '../../components/Navigation';
import { Badge } from '../../components/Badge';
import { DIGEST_CATEGORIES, STATUS_FILTERS } from '../../utils/constants';
import { matchesQuery, sortDigestItems, uniqueById } from '../../utils/content';
import { formatDisplayDate } from '../../utils/date';

export function DigestPage({ content, loading, user }) {
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');

  const allItems = useMemo(() => {
    const ai = content.digest?.categories?.ai || [];
    const dev = content.digest?.categories?.dev || [];
    return uniqueById([...ai, ...dev]);
  }, [content.digest]);

  const highlights = useMemo(() => {
    const ids = content.digest?.highlights || [];
    const byId = new Map(allItems.map((i) => [i.id, i]));
    return ids.map((id) => byId.get(id)).filter(Boolean).slice(0, 5);
  }, [allItems, content.digest]);

  const filtered = useMemo(() => {
    const highlightIds = new Set(highlights.map((i) => i.id));
    let items = allItems.filter((i) => !highlightIds.has(i.id));
    if (category === 'ai') items = items.filter((i) => /ai|artificial/i.test(i.category || ''));
    if (category === 'dev') items = items.filter((i) => /software|dev/i.test(i.category || ''));
    if (status === 'unread') items = items.filter((i) => !user.isRead(i.id));
    if (status === 'saved') items = items.filter((i) => user.isSaved(i.id));
    items = items.filter((i) => matchesQuery(i, query));
    return sortDigestItems(items);
  }, [allItems, highlights, category, status, query, user]);

  if (loading) return <LoadingState label="Loading today's digest..." />;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Daily Tech Digest"
        title="The Chaos"
        description="A calm daily read on AI, software engineering, and technology — what happened and why it matters to you."
        icon={Zap}
      />

      {highlights.length > 0 ? (
        <section aria-labelledby="highlights-heading">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles size={15} className="text-accent" />
            <h3 id="highlights-heading" className="text-sm font-semibold text-slate-100">Today's highlights</h3>
            <Badge tone="accent">{highlights.length} stories</Badge>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {highlights.map((item, idx) => (
              <a
                key={item.id}
                href={item.source_url}
                target="_blank"
                rel="noreferrer"
                className="group relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-surface to-surface2 p-4 transition hover:border-accent/25"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={item.importance === 'High' ? 'high' : 'medium'}>{item.category}</Badge>
                  <ArrowUpRight size={15} className="text-muted transition group-hover:text-accent" />
                </div>
                <p className="mt-3 line-clamp-2 text-sm font-semibold leading-snug text-slate-100">{item.title}</p>
                <p className="mt-2 line-clamp-3 whitespace-pre-line text-xs leading-5 text-slate-300">{item.summary || item.simple_takeaway}</p>
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-accent/90">{item.simple_takeaway}</p>
                <p className="mt-3 text-[11px] text-muted">{item.source} · {formatDisplayDate(item.published_at)}</p>
                <span className="pointer-events-none absolute -right-3 -top-3 text-5xl font-bold text-white/[0.035]">{idx + 1}</span>
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <div className="space-y-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search AI and dev stories, tags, publishers..." />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <FilterPills items={DIGEST_CATEGORIES} value={category} onChange={setCategory} />
          <FilterPills items={STATUS_FILTERS} value={status} onChange={setStatus} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No stories match these filters" message="Try clearing the search or switching between AI News and Software & Dev." />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((item) => (
            <ArticleCard
              key={item.id}
              item={item}
              read={user.isRead(item.id)}
              saved={user.isSaved(item.id)}
              onToggleRead={() => user.toggleRead(item, { category: item.category })}
              onToggleSave={() => user.toggleSaved(item)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
