import request from 'supertest';
import fs from 'fs/promises';
import path from 'path';

const testDataDir = path.join(__dirname, '../../data-test-engage');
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
    const files = ['posts.json', 'likes.json', 'comments.json', 'shares.json'];
    for (const file of files) {
        await fs.writeFile(path.join(testDataDir, file), '[]');
    }
});

describe('Engagement Routes', () => {
    let postId: string;

    beforeEach(async () => {
        const res = await request(app).post('/posts').send({ userId: 'u1', content: 'Post' });
        postId = res.body.data.id;
        // Wait for cache to expire just in case
        await new Promise(r => setTimeout(r, 10));
    });

    it('should like a post', async () => {
        const res = await request(app).post(`/posts/${postId}/like`).send({ userId: 'u2' });
        expect(res.status).toBe(200);

        await new Promise(r => setTimeout(r, 10)); // Ensure cache expiry
        const feedRes = await request(app).get('/feed');
        // console.log('Feed response:', JSON.stringify(feedRes.body, null, 2));
        expect(feedRes.body.data[0].likeCount).toBe(1);
    });

    it('should not allow duplicate likes', async () => {
        await request(app).post(`/posts/${postId}/like`).send({ userId: 'u2' });
        await request(app).post(`/posts/${postId}/like`).send({ userId: 'u2' });

        await new Promise(r => setTimeout(r, 10)); // Ensure cache expiry
        const feedRes = await request(app).get('/feed');
        expect(feedRes.body.data[0].likeCount).toBe(1);
    });

    it('should unlike a post', async () => {
        await request(app).post(`/posts/${postId}/like`).send({ userId: 'u2' });
        
        const res = await request(app).post(`/posts/${postId}/unlike`).send({ userId: 'u2' });
        expect(res.status).toBe(200);

        await new Promise(r => setTimeout(r, 10)); // Ensure cache expiry
        const feedRes = await request(app).get('/feed');
        expect(feedRes.body.data[0].likeCount).toBe(0);
    });

    it('should add a comment', async () => {
        const res = await request(app).post(`/posts/${postId}/comment`).send({ userId: 'u2', text: 'Nice' });
        expect(res.status).toBe(201);
        
        await new Promise(r => setTimeout(r, 10)); // Ensure cache expiry
        const feedRes = await request(app).get('/feed');
        expect(feedRes.body.data[0].commentCount).toBe(1);
    });

    it('should increment share count', async () => {
        const res = await request(app).post(`/posts/${postId}/share`).send({ userId: 'u2' });
        expect(res.status).toBe(200);
        expect(res.body.count).toBe(1);

        await new Promise(r => setTimeout(r, 10)); // Ensure cache expiry
        const feedRes = await request(app).get('/feed');
        expect(feedRes.body.data[0].shareCount).toBe(1);
    });
});
