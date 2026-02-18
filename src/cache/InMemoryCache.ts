import { ICache } from './CacheInterface';
import { CacheEntry } from '../models/types';

export class InMemoryCache implements ICache {
    private cache: Map<string, CacheEntry<any>>;
    private defaultTTL: number;
    private cleanupInterval: NodeJS.Timeout;

    constructor(defaultTTL: number = 60 * 1000) {
        this.cache = new Map();
        this.defaultTTL = defaultTTL;
        
        // Auto-cleanup every minute to prevent memory leaks from stale data
        this.cleanupInterval = setInterval(() => this.cleanup(), 60 * 1000);
        this.cleanupInterval.unref(); // Allow process to exit even if this is running
    }

    get<T>(key: string): T | null {
        const entry = this.cache.get(key);
        
        if (!entry) {
            return null;
        }

        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            return null;
        }

        return entry.value as T;
    }

    set<T>(key: string, value: T, ttl: number = this.defaultTTL): void {
        const expiresAt = Date.now() + ttl;
        this.cache.set(key, { value, expiresAt });
    }

    del(key: string): void {
        this.cache.delete(key);
    }

    clear(): void {
        this.cache.clear();
    }

    private cleanup(): void {
        const now = Date.now();
        for (const [key, entry] of this.cache.entries()) {
            if (now > entry.expiresAt) {
                this.cache.delete(key);
            }
        }
    }

    // Allow manual stop of the interval (useful for tests)
    dispose(): void {
        clearInterval(this.cleanupInterval);
    }
}
