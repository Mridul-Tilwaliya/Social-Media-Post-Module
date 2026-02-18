import { Router } from 'express';
import { FeedService } from '../services/feedService';

const router = Router();
const feedService = new FeedService();

router.get('/', async (req, res, next) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
        const cursor = req.query.cursor as string | undefined;

        const feed = await feedService.getFeed(limit, cursor);
        res.status(200).json({ success: true, ...feed });
    } catch (error) {
        next(error);
    }
});

export default router;
