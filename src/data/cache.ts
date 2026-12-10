import { SHEET_NAMES, type RawSheets } from './parse';

const KEY = 'stammtisch-cache-v1';

// Standard-Storage erst beim Aufruf, damit der Import auch ohne localStorage (Tests, Node) nicht wirft
const defaultStorage = () => globalThis.localStorage;

export function saveCache(raw: RawSheets, loadedAt: number, storage: Storage = defaultStorage()): void {
  try {
    storage.setItem(KEY, JSON.stringify({ raw, loadedAt }));
  } catch {
    // Speicher voll oder gesperrt: dann eben ohne Cache
  }
}

export function loadCache(storage: Storage = defaultStorage()): { raw: RawSheets; loadedAt: number } | null {
  try {
    const c = JSON.parse(storage.getItem(KEY) ?? 'null');
    if (c && typeof c.loadedAt === 'number' && c.raw && SHEET_NAMES.every((n) => typeof c.raw[n] === 'string')) return c;
    if (c !== null) storage.removeItem(KEY);
  } catch {
    try {
      storage.removeItem(KEY);
    } catch {
      /* ignorieren */
    }
  }
  return null;
}
