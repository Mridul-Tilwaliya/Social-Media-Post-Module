import { Router } from 'express';
import { PostService } from '../services/postService';
import { validateRequest } from '../middleware/validateRequest';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const postService = new PostService();

router.post('/', validateRequest({ userId: { required: true }, content: { required: true } }), async (req, res, next) => {
    try {
        const post = await postService.createPost(req.body);
        res.status(201).json({ success: true, data: post });
    } catch (error) {
        next(error);
    }
});

router.get('/:id', async (req, res, next) => {
    try {
        const id = req.params.id;
        if (!id) {
             throw new AppError('Post ID is required', 400);
        }
        const post = await postService.getPost(id);
        if (!post) {
            throw new AppError('Post not found', 404);
        }
        res.status(200).json({ success: true, data: post });
    } catch (error) {
        next(error);
    }
});

export default router;
