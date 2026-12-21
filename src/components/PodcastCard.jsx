import { ExternalLink, Bookmark, BookmarkCheck, CheckCircle2, Circle, Clock, Video } from 'lucide-react';
import { Badge } from './Badge';
import { formatDisplayDate } from '../utils/date';

export function PodcastCard({ item, read, saved, onToggleRead, onToggleSave }) {
  return (
    <article className={`rounded-2xl border border-border bg-surface/80 p-4 shadow-soft transition hover:border-white/10 ${read ? 'opacity-75' : ''}`}>
      <div className="flex gap-3">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent2/10 text-accent2">
          <Video size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap gap-2">
            <Badge tone="blue">{item.category || 'Watch'}</Badge>
            {item.tags?.slice(0, 2).map((tag) => <Badge key={tag} tone="neutral">{tag}</Badge>)}
          </div>
          <h3 className="text-base font-semibold leading-snug text-slate-100">
            <a href={item.source_url} target="_blank" rel="noreferrer" className="hover:text-accent transition">{item.title}</a>
          </h3>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
            {item.host ? <span className="text-slate-300">{item.host}</span> : null}
            <span>{item.publisher}</span>
            <span>{formatDisplayDate(item.published_at)}</span>
            {item.duration ? <span className="inline-flex items-center gap-1"><Clock size={12} />{item.duration}</span> : null}
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-300">{item.summary}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={item.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-accent2/12 px-3 py-2 text-xs font-medium text-accent2 hover:bg-accent2/20 transition">
          <ExternalLink size={14} /> Open source
        </a>
        <button type="button" onClick={onToggleRead} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition ${read ? 'bg-emerald-500/10 text-emerald-200 border-emerald-500/20' : 'bg-white/[0.03] text-slate-300 border-border hover:bg-white/[0.06]'}`}>
          {read ? <CheckCircle2 size={14} /> : <Circle size={14} />}{read ? 'Watched' : 'Mark watched'}
        </button>
        <button type="button" onClick={onToggleSave} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition ${saved ? 'bg-sky-500/10 text-sky-200 border-sky-500/20' : 'bg-white/[0.03] text-slate-300 border-border hover:bg-white/[0.06]'}`}>
          {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}{saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </article>
  );
}
