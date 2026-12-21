const memory = new Map();

function getStore() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const k = '__chaos_test__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return window.localStorage;
    }
  } catch {
    // fall through
  }
  return null;
}

export function loadJSON(key, fallback) {
  try {
    const store = getStore();
    const raw = store ? store.getItem(key) : memory.get(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    const raw = JSON.stringify(value);
    const store = getStore();
    if (store) store.setItem(key, raw);
    else memory.set(key, raw);
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key) {
  try {
    const store = getStore();
    if (store) store.removeItem(key);
    else memory.delete(key);
  } catch {
    // ignore
  }
}
