import { AlertTriangle, Inbox, LoaderCircle, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Loading content...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-surface/50 py-16 text-center">
      <LoaderCircle size={26} className="animate-spin text-accent" />
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', message = 'Try a different filter or check back after the next update.', icon: Icon = Inbox, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-14 text-center">
      <div className="rounded-xl bg-white/[0.04] p-3 text-muted"><Icon size={22} /></div>
      <div>
        <p className="text-sm font-semibold text-slate-200">{title}</p>
        <p className="mt-1 text-xs text-muted max-w-sm">{message}</p>
      </div>
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-danger/20 bg-danger/[0.05] px-6 py-12 text-center">
      <AlertTriangle size={22} className="text-danger" />
      <p className="text-sm font-medium text-slate-200">Something went wrong</p>
      <p className="text-xs text-muted max-w-sm">{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="inline-flex items-center gap-2 rounded-lg bg-white/[0.06] px-3 py-2 text-xs text-slate-200 hover:bg-white/10">
          <RefreshCw size={14} /> Try again
        </button>
      ) : null}
    </div>
  );
}
