import { describe, expect, it } from 'vitest';
import { loadCache, saveCache } from './cache';
import { SHEET_NAMES, type RawSheets } from './parse';

const KEY = 'stammtisch-cache-v1';
const raw = Object.fromEntries(SHEET_NAMES.map((n) => [n, `${n},x`])) as RawSheets;

function fakeStorage(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    has: (k: string) => m.has(k),
  } as Storage & { has(k: string): boolean };
}

describe('cache', () => {
  it('Rundlauf', () => {
    const s = fakeStorage();
    saveCache(raw, 1234, s);
    expect(loadCache(s)).toEqual({ raw, loadedAt: 1234 });
  });

  it('leer → null', () => {
    expect(loadCache(fakeStorage())).toBeNull();
  });

  it('kaputtes JSON → null und gelöscht', () => {
    const s = fakeStorage({ [KEY]: '{nope' });
    expect(loadCache(s)).toBeNull();
    expect(s.has(KEY)).toBe(false);
  });

  it('fehlender Schlüssel → null und gelöscht', () => {
    const { Teams: _t, ...rest } = raw;
    const s = fakeStorage({ [KEY]: JSON.stringify({ raw: rest, loadedAt: 1 }) });
    expect(loadCache(s)).toBeNull();
    expect(s.has(KEY)).toBe(false);
  });

  it('Storage wirft → kein Absturz', () => {
    const boom = () => {
      throw new Error('voll');
    };
    const s = { getItem: boom, setItem: boom, removeItem: boom } as unknown as Storage;
    expect(() => saveCache(raw, 1, s)).not.toThrow();
    expect(loadCache(s)).toBeNull();
  });
});
