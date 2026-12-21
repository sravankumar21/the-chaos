import { useMemo, useState } from 'react';
import { Headphones, PlayCircle } from 'lucide-react';
import { SearchBar } from '../../components/SearchBar';
import { FilterPills } from '../../components/FilterPills';
import { PodcastCard } from '../../components/PodcastCard';
import { EmptyState, LoadingState } from '../../components/States';
import { PageHeading } from '../../components/Navigation';
import { PODCAST_FILTERS, STATUS_FILTERS } from '../../utils/constants';
import { matchesQuery, sortByDateDesc } from '../../utils/content';

function durationMinutes(value) {
  if (!value) return Infinity;
  const str = String(value);
  let match = str.match(/(\d+)\s*h/i);
  const hours = match ? parseInt(match[1], 10) : 0;
  match = str.match(/(\d+)\s*m/i);
  const mins = match ? parseInt(match[1], 10) : 0;
  const total = hours * 60 + mins;
  return total > 0 ? total : Infinity;
}

export function PodcastsPage({ content, loading, user }) {
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    let items = [...(content.podcasts?.items || [])];
    if (category === 'short') items = items.filter((i) => durationMinutes(i.duration) < 20);
    else if (category !== 'all') items = items.filter((i) => i.category === category || (i.tags || []).includes(category));
    if (status === 'unread') items = items.filter((i) => !user.isRead(i.id));
    if (status === 'saved') items = items.filter((i) => user.isSaved(i.id));
    items = items.filter((i) => matchesQuery(i, query));
    return sortByDateDesc(items);
  }, [content.podcasts, category, status, query, user]);

  if (loading) return <LoadingState label="Loading curated watches..." />;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Upgrade Knowledge"
        title="Podcasts & Launches"
        description="Hand-picked launches, keynotes, interviews, and talks from real public sources. Every link goes to the original."
        icon={PlayCircle}
      />
      <div className="space-y-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search talks, speakers, channels, tags..." />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <FilterPills items={PODCAST_FILTERS} value={category} onChange={setCategory} />
          <FilterPills items={STATUS_FILTERS} value={status} onChange={setStatus} />
        </div>
      </div>
      {filtered.length === 0 ? (
        <EmptyState icon={Headphones} title="No recommendations match" message="Try another filter. Short picks are items under 20 minutes." />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((item) => (
            <PodcastCard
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
