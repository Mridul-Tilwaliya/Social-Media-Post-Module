import { Router } from 'express';
import { EngagementService } from '../services/engagementService';
import { validateRequest } from '../middleware/validateRequest';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const engagementService = new EngagementService();

// Define routes relative to /posts (mounted in app.ts as /posts)
// But wait, the previous design had them as /posts/:id/like etc.
// Let's adjust the mounting strategy in app.ts or here.
// To keep it clean, let's mount this router at /posts as well in app.ts or handle it differently.
// Actually, let's stick to the plan: /posts/:id/like
// So we should probably merge this into postRoutes or keep it separate but mounted at /posts

router.post('/:id/like', validateRequest({ userId: { required: true } }), async (req, res, next) => {
    try {
        const id = req.params.id as string;
        const userId = req.body.userId as string;
        if (!id) throw new AppError('Post ID is required', 400);
        await engagementService.likePost(id, userId);
        res.status(200).json({ success: true, message: 'Post liked' });
    } catch (error) {
        next(error);
    }
});

router.post('/:id/unlike', validateRequest({ userId: { required: true } }), async (req, res, next) => {
    try {
        const id = req.params.id as string;
        const userId = req.body.userId as string;
        if (!id) throw new AppError('Post ID is required', 400);
        await engagementService.unlikePost(id, userId);
        res.status(200).json({ success: true, message: 'Post unliked' });
    } catch (error) {
        next(error);
    }
});

router.post('/:id/comment', validateRequest({ userId: { required: true }, text: { required: true } }), async (req, res, next) => {
    try {
        const id = req.params.id as string;
        if (!id) throw new AppError('Post ID is required', 400);
        const comment = await engagementService.addComment(id, req.body);
        res.status(201).json({ success: true, data: comment });
    } catch (error) {
        next(error);
    }
});

router.post('/:id/share', async (req, res, next) => {
    try {
        const id = req.params.id as string;
        if (!id) throw new AppError('Post ID is required', 400);
        const count = await engagementService.sharePost(id);
        res.status(200).json({ success: true, count });
    } catch (error) {
        next(error);
    }
});

export default router;
