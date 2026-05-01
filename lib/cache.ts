import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_PREFIX = 'nagorik_cache_';
const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes
const SPECIAL_NUMBER_KEY = '__nagorik_cache_number__';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

function serializeValue(value: unknown): unknown {
  if (typeof value === 'number' && Object.is(value, -0)) {
    return { [SPECIAL_NUMBER_KEY]: '-0' };
  }

  if (Array.isArray(value)) {
    return value.map((item) => serializeValue(item));
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [key, serializeValue(item)])
    );
  }

  return value;
}

function deserializeValue<T>(value: unknown): T {
  if (value && typeof value === 'object') {
    if (!Array.isArray(value) && SPECIAL_NUMBER_KEY in value) {
      const special = (value as Record<string, unknown>)[SPECIAL_NUMBER_KEY];
      if (special === '-0') {
        return (-0 as T);
      }
    }

    if (Array.isArray(value)) {
      return value.map((item) => deserializeValue(item)) as T;
    }

    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [key, deserializeValue(item)])
    ) as T;
  }

  return value as T;
}

// ============================================================================
// Cache Functions
// ============================================================================

/**
 * Get cached data if it exists and hasn't expired
 */
export async function getCachedData<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;

    const entry: CacheEntry<T> = JSON.parse(raw);
    const isExpired = Date.now() - entry.timestamp > entry.ttl;

    if (isExpired) {
      await AsyncStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }

    return deserializeValue<T>(entry.data);
  } catch {
    return null;
  }
}

/**
 * Store data in cache with optional TTL
 */
export async function setCachedData<T>(
  key: string,
  data: T,
  ttlMs: number = DEFAULT_TTL_MS
): Promise<void> {
  try {
    const entry: CacheEntry<T> = {
      data: serializeValue(data) as T,
      timestamp: Date.now(),
      ttl: ttlMs,
    };
    await AsyncStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Silently fail — cache is non-critical
  }
}

/**
 * Remove a specific cache entry
 */
export async function removeCachedData(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(CACHE_PREFIX + key);
  } catch {
    // Silently fail
  }
}

/**
 * Clear all cached data
 */
export async function clearCache(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter((k: string) => k.startsWith(CACHE_PREFIX));
    if (cacheKeys.length > 0) {
      await AsyncStorage.multiRemove(cacheKeys);
    }
  } catch {
    // Silently fail
  }
}

// ============================================================================
// Cache Keys
// ============================================================================

export const CACHE_KEYS = {
  NOTICES: 'notices',
  LATEST_NOTICE: 'latest_notice',
  USER_PROFILE: (userId: string) => `user_${userId}`,
  DOCTORS: 'doctors',
  ALLOWANCES: (category: string) => `allowances_${category}`,
} as const;
