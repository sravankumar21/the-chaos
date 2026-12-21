import { RefreshCw, Wifi, WifiOff, Database, CloudOff } from 'lucide-react';
import { formatDateTimeIST } from '../utils/date';

export function Header({ metadata, status, online, onRefresh, refreshing }) {
  const lastSync = metadata?.last_successful_update || metadata?.generated_at;
  const lastAttempt = metadata?.last_attempted_update;
  const failed = (metadata?.feed_stats?.failed_feeds || 0) > 0;
  const isStarter = metadata?.status === 'starter' || !lastSync;

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent ring-1 ring-accent/20">
            <span className="text-lg font-bold leading-none">C</span>
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-slate-50 sm:text-lg">The Chaos</h1>
            <p className="truncate text-[11px] text-muted">
              {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}
              <span className="mx-1.5 text-border">·</span>
              {online ? <Wifi size={11} className="mr-1 inline text-emerald-400" /> : <WifiOff size={11} className="mr-1 inline text-amber-400" />}
              {online ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="shrink-0 rounded-lg border border-border bg-white/[0.03] p-2 text-muted hover:text-slate-200 hover:bg-white/[0.06] disabled:opacity-50"
          aria-label="Refresh content"
          title="Refresh content"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>
      <div className="mx-auto max-w-5xl px-4 pb-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1" title="Last successful sync">
            <Database size={11} className={isStarter ? 'text-amber-400' : 'text-emerald-400'} />
            {isStarter ? 'Starter data (not yet synced)' : `Updated: ${formatDateTimeIST(lastSync)}`}
          </span>
          {lastAttempt && lastAttempt !== lastSync ? (
            <span title="Last attempted sync" className="text-amber-300/80">Last attempt: {formatDateTimeIST(lastAttempt)}</span>
          ) : null}
          {status?.usedFallback ? (
            <span className="inline-flex items-center gap-1 text-amber-300/80"><CloudOff size={11} /> Showing bundled starter content</span>
          ) : null}
          {failed ? <span className="text-danger/80">{failed} feed(s) failed in last run</span> : null}
        </div>
      </div>
    </header>
  );
}
