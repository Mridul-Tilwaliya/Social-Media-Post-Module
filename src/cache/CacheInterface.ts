import { CacheEntry } from '../models/types';

export interface ICache {
    get<T>(key: string): T | null;
    set<T>(key: string, value: T, ttl?: number): void;
    del(key: string): void;
    clear(): void;
}
