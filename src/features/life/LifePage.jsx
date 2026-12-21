import { useMemo, useState } from 'react';
import { HeartHandshake } from 'lucide-react';
import { SearchBar } from '../../components/SearchBar';
import { FilterPills } from '../../components/FilterPills';
import { LifeCard } from '../../components/LifeCard';
import { EmptyState, LoadingState } from '../../components/States';
import { PageHeading } from '../../components/Navigation';
import { LIFE_CATEGORIES, STATUS_FILTERS } from '../../utils/constants';
import { matchesQuery } from '../../utils/content';

export function LifePage({ content, loading, user }) {
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    let items = [...(content.life?.items || [])];
    if (category !== 'all') items = items.filter((i) => i.category === category);
    if (status === 'unread') items = items.filter((i) => !user.isRead(i.id));
    if (status === 'saved') items = items.filter((i) => user.isSaved(i.id));
    items = items.filter((i) => matchesQuery(i, query));
    return items;
  }, [content.life, category, status, query, user]);

  if (loading) return <LoadingState label="Loading case studies..." />;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Real-World Perspective"
        title="Life & Case Studies"
        description="Short, balanced stories about relationships, boundaries, decisions, and everyday emotional maturity. No perfect answers — just useful perspectives."
        icon={HeartHandshake}
      />
      <div className="space-y-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search situations, lessons, tags..." />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <FilterPills items={LIFE_CATEGORIES} value={category} onChange={setCategory} />
          <FilterPills items={STATUS_FILTERS} value={status} onChange={setStatus} />
        </div>
      </div>
      {filtered.length === 0 ? (
        <EmptyState icon={HeartHandshake} title="No case studies found" message="Try a different category or clear the search." />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((item) => (
            <LifeCard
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
