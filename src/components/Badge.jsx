const tones = {
  high: 'bg-red-500/15 text-red-300 border-red-500/25',
  medium: 'bg-amber-500/15 text-amber-200 border-amber-500/25',
  low: 'bg-slate-500/15 text-slate-300 border-slate-500/25',
  accent: 'bg-emerald-500/12 text-emerald-200 border-emerald-500/20',
  neutral: 'bg-white/5 text-slate-300 border-white/10',
  blue: 'bg-sky-500/12 text-sky-200 border-sky-500/20',
};

export function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${tones[tone] || tones.neutral} ${className}`}>
      {children}
    </span>
  );
}

export function ImportanceBadge({ level }) {
  const v = (level || 'Low').toLowerCase();
  const tone = v === 'high' ? 'high' : v === 'medium' ? 'medium' : 'low';
  const label = v === 'high' ? 'High' : v === 'medium' ? 'Medium' : 'Low';
  return <Badge tone={tone}>{label} impact</Badge>;
}
