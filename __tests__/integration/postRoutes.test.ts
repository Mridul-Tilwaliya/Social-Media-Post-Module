import request from 'supertest';
import fs from 'fs/promises';
import path from 'path';

// Mock data directory for tests
const testDataDir = path.join(__dirname, '../../data-test');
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
    // Clear data files before each test
    const files = ['posts.json', 'likes.json', 'comments.json', 'shares.json'];
    for (const file of files) {
        await fs.writeFile(path.join(testDataDir, file), '[]');
    }
});

describe('Post Routes', () => {
    it('should create a new post', async () => {
        const res = await request(app)
            .post('/posts')
            .send({
                userId: 'user_test',
                content: 'Test content'
            });
        
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.content).toBe('Test content');
        expect(res.body.data.id).toBeDefined();
    });

    it('should fail to create post without userId', async () => {
        const res = await request(app)
            .post('/posts')
            .send({
                content: 'Test content'
            });
        
        expect(res.status).toBe(400);
    });

    it('should get a post by id', async () => {
        // Create a post first
        const createRes = await request(app)
            .post('/posts')
            .send({
                userId: 'user_test',
                content: 'Test content'
            });
        
        const postId = createRes.body.data.id;

        const res = await request(app).get(`/posts/${postId}`);
        
        expect(res.status).toBe(200);
        expect(res.body.data.id).toBe(postId);
    });

    it('should return 404 for non-existent post', async () => {
        const res = await request(app).get('/posts/non-existent-id');
        expect(res.status).toBe(404);
    });
});
