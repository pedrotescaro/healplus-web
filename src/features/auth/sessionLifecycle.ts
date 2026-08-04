export const CLINICAL_DRAFT_STORAGE_PREFIX = 'healplus-clinical-draft-v1:';

const SENSITIVE_STORAGE_PREFIXES = [CLINICAL_DRAFT_STORAGE_PREFIX] as const;

function getStorage(kind: 'localStorage' | 'sessionStorage'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window[kind];
  } catch {
    return null;
  }
}

function removeMatchingKeys(storage: Storage | null, userId?: string): void {
  if (!storage) return;

  try {
    const keys: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (!key) continue;
      if (
        SENSITIVE_STORAGE_PREFIXES.some(prefix =>
          userId ? key === `${prefix}${userId}` : key.startsWith(prefix)
        )
      ) {
        keys.push(key);
      }
    }
    keys.forEach(key => storage.removeItem(key));
  } catch {
    // Storage restrictions must not prevent the authentication state transition.
  }
}

export function clearSensitiveSessionState(userId?: string): void {
  removeMatchingKeys(getStorage('sessionStorage'), userId);
  removeMatchingKeys(getStorage('localStorage'), userId);
}

export function isolateSensitiveSessionState(currentUserId: string): void {
  const sessionStorage = getStorage('sessionStorage');
  if (!sessionStorage) return;

  try {
    const allowedKey = `${CLINICAL_DRAFT_STORAGE_PREFIX}${currentUserId}`;
    const keysToRemove: string[] = [];
    for (let index = 0; index < sessionStorage.length; index += 1) {
      const key = sessionStorage.key(index);
      if (key?.startsWith(CLINICAL_DRAFT_STORAGE_PREFIX) && key !== allowedKey) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => sessionStorage.removeItem(key));
  } catch {
    // A blocked storage API is treated as an unavailable cache.
  }
}