import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { DesktopNav, MobileNav } from './components/Navigation';
import { DigestPage } from './features/digest/DigestPage';
import { PodcastsPage } from './features/podcasts/PodcastsPage';
import { LifePage } from './features/life/LifePage';
import { VaultPage } from './features/bookmarks/VaultPage';
import { useContent } from './hooks/useContent';
import { useUserState } from './hooks/useUserState';
import { ErrorState } from './components/States';

function getInitialTab() {
  try {
    const hash = window.location.hash.replace(/^#\/?/, '');
    return ['digest', 'podcasts', 'life', 'vault'].includes(hash) ? hash : 'digest';
  } catch {
    return 'digest';
  }
}

export default function App() {
  const [tab, setTab] = useState(getInitialTab);
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const content = useContent();
  const user = useUserState();

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  useEffect(() => {
    try {
      window.history.replaceState(null, '', `#/${tab}`);
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [tab]);

  return (
    <div className="min-h-screen bg-bg text-slate-100">
      <Header
        metadata={content.metadata}
        status={content.status}
        online={online}
        refreshing={content.loading}
        onRefresh={content.refresh}
      />

      <div className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-6 md:pb-16">
        <div className="mb-6 hidden md:block"><DesktopNav active={tab} onChange={setTab} savedCount={user.savedItems.length} /></div>

        {content.error ? (
          <ErrorState message={content.error} onRetry={content.refresh} />
        ) : (
          <div key={tab} className="fade-in">
            {tab === 'digest' ? <DigestPage content={content} loading={content.loading} user={user} /> : null}
            {tab === 'podcasts' ? <PodcastsPage content={content} loading={content.loading} user={user} /> : null}
            {tab === 'life' ? <LifePage content={content} loading={content.loading} user={user} /> : null}
            {tab === 'vault' ? <VaultPage user={user} /> : null}
          </div>
        )}
      </div>

      <MobileNav active={tab} onChange={setTab} savedCount={user.savedItems.length} />
    </div>
  );
}
