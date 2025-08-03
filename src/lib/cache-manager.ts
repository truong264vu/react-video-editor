// Global cache manager for the application
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}
class CacheManager {
  private cache = new Map<string, CacheEntry<any>>();
  private readonly defaultTTL = 10 * 60 * 1000; // 10 minutes
  // Set cache entry
  set<T>(key: string, data: T, ttl?: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.defaultTTL,
    });
  }
  // Get cache entry
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) {
      return null;
    }
    // Check if cache is expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    return entry.data;
  }
  // Check if key exists and is valid
  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) {
      return false;
    }
    // Check if cache is expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }
  // Delete specific cache entry
  delete(key: string): boolean {
    return this.cache.delete(key);
  }
  // Clear all cache
  clear(): void {
    this.cache.clear();
  }
  // Clear expired entries
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }
  // Get cache statistics
  getStats() {
    const now = Date.now();
    let validEntries = 0;
    let expiredEntries = 0;
    for (const entry of this.cache.values()) {
      if (now - entry.timestamp > entry.ttl) {
        expiredEntries++;
      } else {
        validEntries++;
      }
    }
    return {
      total: this.cache.size,
      valid: validEntries,
      expired: expiredEntries,
    };
  }
  // Generate cache key for API requests
  generateKey(prefix: string, params: Record<string, any>): string {
    const sortedParams = Object.keys(params)
      .sort()
      .map(key => `${key}:${params[key]}`)
      .join('|');
    return `${prefix}:${sortedParams}`;
  }
}
// Create singleton instance
export const cacheManager = new CacheManager();
// Auto-cleanup every 5 minutes
if (typeof window !== 'undefined') {
  setInterval(() => {
    cacheManager.cleanup();
  }, 5 * 60 * 1000);
}
// Cache keys for different types of data
export const CACHE_KEYS = {
  PEXELS_CURATED: 'pexels:curated',
  PEXELS_SEARCH: 'pexels:search',
  UNSPLASH_SEARCH: 'unsplash:search',
  AI_GENERATED_TEXT: 'ai:text',
  AI_GENERATED_COMPLETE: 'ai:complete',
  AI_GENERATED_SLIDES: 'ai:slides',
} as const;
// Helper functions for common cache operations
export const cacheHelpers = {
  // Cache Pexels data
  cachePexelsData: (type: 'curated' | 'search', params: any, data: any) => {
    const key = cacheManager.generateKey(
      type === 'curated' ? CACHE_KEYS.PEXELS_CURATED : CACHE_KEYS.PEXELS_SEARCH,
      params
    );
    cacheManager.set(key, data, 10 * 60 * 1000); // 10 minutes
  },
  // Get cached Pexels data
  getCachedPexelsData: (type: 'curated' | 'search', params: any) => {
    const key = cacheManager.generateKey(
      type === 'curated' ? CACHE_KEYS.PEXELS_CURATED : CACHE_KEYS.PEXELS_SEARCH,
      params
    );
    return cacheManager.get(key);
  },
  // Cache Unsplash data
  cacheUnsplashData: (params: any, data: any) => {
    const key = cacheManager.generateKey(CACHE_KEYS.UNSPLASH_SEARCH, params);
    cacheManager.set(key, data, 10 * 60 * 1000); // 10 minutes
  },
  // Get cached Unsplash data
  getCachedUnsplashData: (params: any) => {
    const key = cacheManager.generateKey(CACHE_KEYS.UNSPLASH_SEARCH, params);
    return cacheManager.get(key);
  },
  // Cache AI generated content
  cacheAIContent: (type: 'text' | 'complete' | 'slides', prompt: string, data: any) => {
    let cacheKey: string;
    switch (type) {
      case 'text':
        cacheKey = CACHE_KEYS.AI_GENERATED_TEXT;
        break;
      case 'complete':
        cacheKey = CACHE_KEYS.AI_GENERATED_COMPLETE;
        break;
      case 'slides':
        cacheKey = CACHE_KEYS.AI_GENERATED_SLIDES;
        break;
      default:
        cacheKey = CACHE_KEYS.AI_GENERATED_TEXT;
    }
    const key = cacheManager.generateKey(cacheKey, { prompt });
    cacheManager.set(key, data, 30 * 60 * 1000); // 30 minutes for AI content
  },
  // Get cached AI content
  getCachedAIContent: (type: 'text' | 'complete' | 'slides', prompt: string) => {
    let cacheKey: string;
    switch (type) {
      case 'text':
        cacheKey = CACHE_KEYS.AI_GENERATED_TEXT;
        break;
      case 'complete':
        cacheKey = CACHE_KEYS.AI_GENERATED_COMPLETE;
        break;
      case 'slides':
        cacheKey = CACHE_KEYS.AI_GENERATED_SLIDES;
        break;
      default:
        cacheKey = CACHE_KEYS.AI_GENERATED_TEXT;
    }
    const key = cacheManager.generateKey(cacheKey, { prompt });
    return cacheManager.get(key);
  },
}; 