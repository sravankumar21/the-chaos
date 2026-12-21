import { Zap, PlayCircle, HeartHandshake, Bookmark, LayoutDashboard } from 'lucide-react';
import { TABS } from '../utils/constants';

const iconMap = {
  zap: Zap,
  'play-circle': PlayCircle,
  'heart-handshake': HeartHandshake,
  bookmark: Bookmark,
};

export function DesktopNav({ active, onChange, savedCount }) {
  return (
    <nav className="hidden md:flex items-center gap-1 rounded-xl border border-border bg-surface/60 p-1">
      {TABS.map((tab) => {
        const Icon = iconMap[tab.icon] || Zap;
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${isActive ? 'bg-accent/12 text-accent' : 'text-slate-300 hover:bg-white/[0.05] hover:text-slate-100'}`}
          >
            <Icon size={16} />
            <span>{tab.label}</span>
            {tab.id === 'vault' && savedCount > 0 ? (
              <span className="rounded-full bg-sky-500/20 px-1.5 text-[10px] text-sky-200">{savedCount}</span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}

export function MobileNav({ active, onChange, savedCount }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 backdrop-blur-xl md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-4">
        {TABS.map((tab) => {
          const Icon = iconMap[tab.icon] || Zap;
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`relative flex flex-col items-center gap-1 px-1 py-3 text-[10px] font-medium transition ${isActive ? 'text-accent' : 'text-muted'}`}
            >
              <Icon size={19} strokeWidth={isActive ? 2.3 : 1.8} />
              <span>{tab.mobileLabel}</span>
              {tab.id === 'vault' && savedCount > 0 ? (
                <span className="absolute right-4 top-1.5 rounded-full bg-sky-500 px-1.5 text-[9px] leading-4 text-white">{savedCount}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function PageHeading({ eyebrow, title, description, icon: Icon = LayoutDashboard }) {
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-accent/80">
        <Icon size={13} /> {eyebrow}
      </div>
      <h2 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">{title}</h2>
      {description ? <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p> : null}
    </div>
  );
}
