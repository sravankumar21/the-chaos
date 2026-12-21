import { useMemo, useState } from 'react';
import { BarChart3, Bookmark, ExternalLink, Trash2 } from 'lucide-react';
import { SearchBar } from '../../components/SearchBar';
import { FilterPills } from '../../components/FilterPills';
import { EmptyState } from '../../components/States';
import { PageHeading } from '../../components/Navigation';
import { Badge } from '../../components/Badge';
import { matchesQuery } from '../../utils/content';
import { formatDisplayDate } from '../../utils/date';

const categoryFilters = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI' },
  { id: 'software', label: 'Software' },
  { id: 'watch', label: 'Watch' },
  { id: 'life', label: 'Life' },
];

function categoryGroup(category) {
  const c = (category || '').toLowerCase();
  if (/ai|artificial|llm|openai|gemini|anthropic/.test(c)) return 'ai';
  if (/software|dev|react|\.net|cloud|security|backend|frontend/.test(c)) return 'software';
  if (/podcast|talk|launch|watch|keynote|interview/.test(c)) return 'watch';
  if (/relationship|life|boundar|communicat|decision|growth|personal/.test(c)) return 'life';
  return 'other';
}

export function VaultPage({ user }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = useMemo(() => {
    let items = [...user.savedItems];
    if (category !== 'all') items = items.filter((i) => categoryGroup(i.category) === category);
    items = items.filter((i) => matchesQuery(i, query));
    return items.sort((a, b) => new Date(b.saved_at || 0) - new Date(a.saved_at || 0));
  }, [user.savedItems, query, category]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const item of user.savedItems) {
      const g = categoryGroup(item.category);
      counts[g] = (counts[g] || 0) + 1;
    }
    return counts;
  }, [user.savedItems]);

  const today = user.todayActivity || { read: 0, saved: 0, categories: {} };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Everything you kept"
        title="My Knowledge Vault"
        description="Bookmarks from every tab, in one place. Only small metadata is stored — full content always comes from the original source."
        icon={Bookmark}
      />

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Items saved" value={user.savedItems.length} icon={Bookmark} />
        <StatCard label="Read today" value={today.read || 0} icon={Bookmark} />
        <StatCard label="Saved today" value={today.saved || 0} icon={Bookmark} />
        <StatCard label="Categories" value={Object.keys(categoryCounts).length} icon={BarChart3} />
      </section>

      <div className="space-y-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search your saved items..." />
        <FilterPills items={categoryFilters.map((f) => ({ ...f, label: f.id === 'all' ? `All (${user.savedItems.length})` : `${f.label} (${categoryCounts[f.id] || 0})` }))} value={category} onChange={setCategory} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={user.savedItems.length === 0 ? 'Your vault is empty' : 'No saved items match'}
          message={user.savedItems.length === 0 ? 'Save stories, talks, or case studies from any tab and they will appear here.' : 'Try a different category or search term.'}
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((item) => (
            <article key={item.id} className="rounded-2xl border border-border bg-surface/80 p-4">
              <div className="flex flex-wrap gap-2 mb-2">
                <Badge tone="blue">{item.category || 'Saved'}</Badge>
                {item.tags?.slice(0, 2).map((tag) => <Badge key={tag} tone="neutral">{tag}</Badge>)}
              </div>
              <h3 className="text-sm font-semibold leading-snug text-slate-100">{item.title}</h3>
              <p className="mt-1 text-xs text-muted">
                {[item.source, item.published_at ? formatDisplayDate(item.published_at) : null].filter(Boolean).join(' · ')}
              </p>
              {item.summary ? <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-300">{item.summary}</p> : null}
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={item.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-accent/12 px-3 py-1.5 text-xs text-accent hover:bg-accent/20">
                  <ExternalLink size={13} /> Open source
                </a>
                <button type="button" onClick={() => user.removeSaved(item.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-slate-300 hover:bg-white/5 hover:text-danger">
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-border bg-surface/70 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">{label}</span>
        <Icon size={15} className="text-accent/70" />
      </div>
      <p className="mt-2 text-2xl font-semibold text-slate-100">{value}</p>
    </div>
  );
}
