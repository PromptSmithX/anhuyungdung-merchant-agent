const SESSION_STORAGE_KEY = 'moni:played-insight-keys';
const playedKeysMemory = new Set<string>();

function readSessionPlayedKeys(): Set<string> {
  const keys = new Set<string>(playedKeysMemory);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const k of parsed) {
            if (typeof k === 'string') keys.add(k);
          }
        }
      }
    }
  } catch {
    // sessionStorage không khả dụng -> chỉ dùng bộ nhớ trong phiên
  }
  return keys;
}

export function hasPlayedInsightKey(key: string): boolean {
  return playedKeysMemory.has(key) || readSessionPlayedKeys().has(key);
}

export function markInsightKeyPlayed(key: string): void {
  playedKeysMemory.add(key);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const merged = readSessionPlayedKeys();
      merged.add(key);
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(Array.from(merged)));
    }
  } catch {
    // bỏ qua lỗi lưu trữ
  }
}

export function resetPlayedInsightKeysForTests(): void {
  playedKeysMemory.clear();
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // bỏ qua
  }
}
