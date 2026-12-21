import { ExternalLink, Bookmark, BookmarkCheck, CheckCircle2, Circle, Clock } from 'lucide-react';
import { Badge, ImportanceBadge } from './Badge';
import { formatDisplayDate, getDomain } from '../utils/content';

export function ArticleCard({ item, read, saved, onToggleRead, onToggleSave }) {
  const domain = getDomain(item.source_url);
  return (
    <article className={`group rounded-2xl border border-border bg-surface/80 p-4 shadow-soft transition hover:border-white/10 hover:bg-surface ${read ? 'opacity-75' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge tone="accent">{item.category || 'Article'}</Badge>
            <ImportanceBadge level={item.importance} />
            {item.tags?.slice(0, 2).map((tag) => (
              <Badge key={tag} tone="neutral">{tag}</Badge>
            ))}
          </div>
          <h3 className="text-base font-semibold leading-snug text-slate-100">
            <a href={item.source_url} target="_blank" rel="noreferrer" className="hover:text-accent transition">
              {item.title}
            </a>
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="font-medium text-slate-300">{item.source || domain}</span>
            <span>{formatDisplayDate(item.published_at)}</span>
            <span className="inline-flex items-center gap-1"><Clock size={12} />{item.reading_time || '2 min read'}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-white/[0.03] px-3 py-3 border border-white/[0.04]">
        <p className="text-sm text-slate-200 leading-6 whitespace-pre-line">{item.summary}</p>
      </div>

      <div className="mt-3 rounded-xl bg-accent/[0.06] px-3 py-2.5 border border-accent/10">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-accent/90 mb-1">Why it matters</p>
        <p className="text-sm text-slate-200 leading-6">{item.simple_takeaway}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <a
          href={item.source_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent/12 px-3 py-2 text-xs font-medium text-accent hover:bg-accent/20 transition"
        >
          <ExternalLink size={14} />
          Read original
        </a>
        <button
          type="button"
          onClick={onToggleRead}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition border ${
            read ? 'bg-emerald-500/10 text-emerald-200 border-emerald-500/20' : 'bg-white/[0.03] text-slate-300 border-border hover:bg-white/[0.06]'
          }`}
        >
          {read ? <CheckCircle2 size={14} /> : <Circle size={14} />}
          {read ? 'Read' : 'Mark read'}
        </button>
        <button
          type="button"
          onClick={onToggleSave}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition border ${
            saved ? 'bg-sky-500/10 text-sky-200 border-sky-500/20' : 'bg-white/[0.03] text-slate-300 border-border hover:bg-white/[0.06]'
          }`}
          aria-label={saved ? 'Remove bookmark' : 'Save to vault'}
        >
          {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </article>
  );
}
