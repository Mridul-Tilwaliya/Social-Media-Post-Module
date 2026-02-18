import { InMemoryCache } from '../../src/cache/InMemoryCache';

describe('InMemoryCache', () => {
    let cache: InMemoryCache;

    beforeEach(() => {
        cache = new InMemoryCache(100); // Short TTL for testing
    });

    afterEach(() => {
        cache.dispose();
    });

    it('should set and get a value', () => {
        cache.set('key', 'value');
        expect(cache.get('key')).toBe('value');
    });

    it('should return null for missing key', () => {
        expect(cache.get('missing')).toBeNull();
    });

    it('should expire value after TTL', async () => {
        cache.set('key', 'value', 10);
        await new Promise(resolve => setTimeout(resolve, 20));
        expect(cache.get('key')).toBeNull();
    });

    it('should delete a value', () => {
        cache.set('key', 'value');
        cache.del('key');
        expect(cache.get('key')).toBeNull();
    });

    it('should clear all values', () => {
        cache.set('key1', 'value1');
        cache.set('key2', 'value2');
        cache.clear();
        expect(cache.get('key1')).toBeNull();
        expect(cache.get('key2')).toBeNull();
    });
});
