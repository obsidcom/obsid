/**
 * Persistence adapter for the client store. The demo uses localStorage. An API-backed
 * adapter (talking to the repositories in lib/services/db.ts) can replace it without
 * touching any component.
 */
export interface DataAdapter<T> {
  readonly id: string;
  readonly live: boolean;
  load(): T | null;
  save(state: T): void;
  clear(): void;
}

export function localStorageAdapter<T>(key: string, legacyKeys: string[] = []): DataAdapter<T> {
  return {
    id: "browser",
    live: false,
    load() {
      try {
        let raw = localStorage.getItem(key);
        // Fall back to keys written before a rename, so existing data carries over
        for (const old of legacyKeys) {
          if (raw) break;
          raw = localStorage.getItem(old);
        }
        return raw ? (JSON.parse(raw) as T) : null;
      } catch {
        return null;
      }
    },
    save(state) {
      try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* quota / private mode */ }
    },
    clear() {
      try { localStorage.removeItem(key); } catch { /* ignore */ }
    },
  };
}
