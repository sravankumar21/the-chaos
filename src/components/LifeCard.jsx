import { useState } from 'react';
import { Bookmark, BookmarkCheck, CheckCircle2, ChevronDown, Circle, Clock } from 'lucide-react';
import { Badge } from './Badge';

export function LifeCard({ item, read, saved, onToggleRead, onToggleSave }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <article className={`rounded-2xl border border-border bg-surface/80 p-4 shadow-soft ${read ? 'opacity-75' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap gap-2 mb-2">
            <Badge tone="accent">{item.category}</Badge>
            {item.tags?.slice(0, 2).map((tag) => <Badge key={tag} tone="neutral">{tag}</Badge>)}
          </div>
          <h3 className="text-base font-semibold leading-snug text-slate-100">{item.title}</h3>
          <p className="mt-1.5 text-xs text-muted inline-flex items-center gap-1"><Clock size={12} />{item.reading_time || '2 min read'}</p>
        </div>
        <button type="button" onClick={() => setExpanded((v) => !v)} className="rounded-lg p-2 text-muted hover:bg-white/5 hover:text-slate-200" aria-label={expanded ? 'Collapse' : 'Expand'}>
          <ChevronDown size={18} className={`transition ${expanded ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {expanded ? (
        <div className="mt-4 fade-in space-y-4">
          <Section title="Scenario" text={item.scenario} />
          <Section title="Both sides" text={item.both_sides} />
          <Section title="What we can learn" text={item.what_we_can_learn} />
          <div className="rounded-xl border border-accent/15 bg-accent/[0.06] px-3 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1">One practical takeaway</p>
            <p className="text-sm text-slate-200 leading-6">{item.practical_takeaway}</p>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm leading-6 text-slate-300 line-clamp-2">{item.scenario}</p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setExpanded((v) => !v)} className="rounded-lg bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.08]">
          {expanded ? 'Show less' : 'Read case study'}
        </button>
        <button type="button" onClick={onToggleRead} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition ${read ? 'bg-emerald-500/10 text-emerald-200 border-emerald-500/20' : 'bg-white/[0.03] text-slate-300 border-border hover:bg-white/[0.06]'}`}>
          {read ? <CheckCircle2 size={14} /> : <Circle size={14} />}{read ? 'Read' : 'Mark read'}
        </button>
        <button type="button" onClick={onToggleSave} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition ${saved ? 'bg-sky-500/10 text-sky-200 border-sky-500/20' : 'bg-white/[0.03] text-slate-300 border-border hover:bg-white/[0.06]'}`}>
          {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}{saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </article>
  );
}

function Section({ title, text }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted mb-1">{title}</p>
      <p className="text-sm text-slate-300 leading-6">{text}</p>
    </div>
  );
}
