import request from 'supertest';
import fs from 'fs/promises';
import path from 'path';

const testDataDir = path.join(__dirname, '../../data-test-feed');
let app: any;

beforeAll(async () => {
    process.env.DATA_DIR = testDataDir;
    jest.resetModules(); // Ensure fresh app instance
    
    // Import app (will read new env var)
    app = require('../../src/app').default;

    try {
        await fs.mkdir(testDataDir, { recursive: true });
    } catch (e) {}
});

afterAll(async () => {
    try {
        await fs.rm(testDataDir, { recursive: true, force: true });
    } catch (e) {}
});

beforeEach(async () => {
    await fs.writeFile(path.join(testDataDir, 'posts.json'), '[]');
    await fs.writeFile(path.join(testDataDir, 'likes.json'), '[]');
    await fs.writeFile(path.join(testDataDir, 'comments.json'), '[]');
    await fs.writeFile(path.join(testDataDir, 'shares.json'), '[]');
});

describe('Feed Routes', () => {
    it('should return empty feed initially', async () => {
        const res = await request(app).get('/feed');
        expect(res.status).toBe(200);
        expect(res.body.data).toEqual([]);
        expect(res.body.hasMore).toBe(false);
    });

    it('should return posts in descending order', async () => {
        // Create 2 posts
        await request(app).post('/posts').send({ userId: 'u1', content: 'Post 1' });
        // Small delay to ensure timestamp diff
        await new Promise(r => setTimeout(r, 10)); 
        await request(app).post('/posts').send({ userId: 'u1', content: 'Post 2' });

        const res = await request(app).get('/feed');
        expect(res.body.data.length).toBe(2);
        expect(res.body.data[0].content).toBe('Post 2'); // Newer first
        expect(res.body.data[1].content).toBe('Post 1');
    });

    it('should paginate correctly', async () => {
        // Create 15 posts
        for (let i = 1; i <= 15; i++) {
             await request(app).post('/posts').send({ userId: 'u1', content: `Post ${i}` });
             await new Promise(r => setTimeout(r, 1));
        }

        // Get first page (limit 10)
        const res1 = await request(app).get('/feed?limit=10');
        expect(res1.body.data.length).toBe(10);
        expect(res1.body.hasMore).toBe(true);
        const nextCursor = res1.body.nextCursor;

        // Get second page
        const res2 = await request(app).get(`/feed?limit=10&cursor=${nextCursor}`);
        expect(res2.body.data.length).toBe(5);
        expect(res2.body.hasMore).toBe(false);
    });
});
