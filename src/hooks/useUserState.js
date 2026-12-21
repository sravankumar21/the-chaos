import { useCallback, useMemo } from 'react';
import { useLocalStorageState } from './useLocalStorageState';
import { STORAGE_KEYS } from '../utils/constants';

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function useUserState() {
  const [readIds, setReadIds] = useLocalStorageState(STORAGE_KEYS.readIds, []);
  const [savedItems, setSavedItems] = useLocalStorageState(STORAGE_KEYS.savedItems, []);
  const [activity, setActivity] = useLocalStorageState(STORAGE_KEYS.activity, { days: {} });

  const readSet = useMemo(() => new Set(readIds), [readIds]);
  const savedSet = useMemo(() => new Set(savedItems.map((i) => i.id)), [savedItems]);

  const isRead = useCallback((id) => readSet.has(id), [readSet]);
  const isSaved = useCallback((id) => savedSet.has(id), [savedSet]);

  const toggleRead = useCallback((id, meta = {}) => {
    setReadIds((prev) => {
      const set = new Set(prev);
      const nowRead = !set.has(id);
      if (nowRead) set.add(id);
      else set.delete(id);
      // update activity
      setActivity((act) => {
        const key = todayKey();
        const day = act.days[key] || { read: 0, saved: 0, categories: {} };
        const delta = nowRead ? 1 : -1;
        const nextRead = Math.max(0, (day.read || 0) + delta);
        const cat = meta.category || 'other';
        const cats = { ...day.categories };
        cats[cat] = Math.max(0, (cats[cat] || 0) + delta);
        return { ...act, days: { ...act.days, [key]: { ...day, read: nextRead, categories: cats } } };
      });
      return Array.from(set);
    });
  }, [setReadIds, setActivity]);

  const toggleSaved = useCallback((item) => {
    setSavedItems((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      const next = exists ? prev.filter((i) => i.id !== item.id) : [toSavedItem(item), ...prev];
      // activity saved count
      setActivity((act) => {
        const key = todayKey();
        const day = act.days[key] || { read: 0, saved: 0, categories: {} };
        const delta = exists ? -1 : 1;
        return { ...act, days: { ...act.days, [key]: { ...day, saved: Math.max(0, (day.saved || 0) + delta) } } };
      });
      return next;
    });
  }, [setSavedItems, setActivity]);

  const removeSaved = useCallback((id) => {
    setSavedItems((prev) => prev.filter((i) => i.id !== id));
  }, [setSavedItems]);

  const today = todayKey();
  const todayActivity = activity.days?.[today] || { read: 0, saved: 0, categories: {} };

  return {
    readIds,
    savedItems,
    isRead,
    isSaved,
    toggleRead,
    toggleSaved,
    removeSaved,
    todayActivity,
  };
}

function toSavedItem(item) {
  return {
    id: item.id,
    title: item.title,
    source: item.source || item.publisher || '',
    source_url: item.source_url,
    published_at: item.published_at || null,
    category: item.category || '',
    tags: Array.isArray(item.tags) ? item.tags.slice(0, 8) : [],
    summary: item.summary || item.description || '',
    simple_takeaway: item.simple_takeaway || '',
    reading_time: item.reading_time || '',
    content_type: item.content_type || 'article',
    saved_at: new Date().toISOString(),
  };
}
