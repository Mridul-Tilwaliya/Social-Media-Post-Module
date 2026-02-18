import { PostRepository } from '../repositories/postRepository';
import { LikeRepository } from '../repositories/likeRepository';
import { CommentRepository } from '../repositories/commentRepository';
import { ShareRepository } from '../repositories/shareRepository';
import { PostWithEngagement, PaginatedFeedResponse } from '../models/types';
import { config } from '../config';
import { InMemoryCache } from '../cache/InMemoryCache';

export class FeedService {
    private postRepo: PostRepository;
    private likeRepo: LikeRepository;
    private commentRepo: CommentRepository;
    private shareRepo: ShareRepository;
    private cache: InMemoryCache;

    constructor() {
        this.postRepo = new PostRepository();
        this.likeRepo = new LikeRepository();
        this.commentRepo = new CommentRepository();
        this.shareRepo = new ShareRepository();
        this.cache = new InMemoryCache(config.cache.feedTTL);
    }

    async getFeed(limit: number = config.defaultPageSize, cursor?: string): Promise<PaginatedFeedResponse> {
        const cacheKey = `feed:${limit}:${cursor || 'start'}`;
        const cachedFeed = this.cache.get<PaginatedFeedResponse>(cacheKey);

        if (cachedFeed) {
            return cachedFeed;
        }

        // Fetch all posts (inefficient for large datasets, but fits the file-based constraint)
        let posts = await this.postRepo.findAll();

        // Sort by createdAt desc
        posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        // Apply cursor pagination
        let startIndex = 0;
        if (cursor) {
            const cursorIndex = posts.findIndex(p => p.id === cursor);
            if (cursorIndex !== -1) {
                startIndex = cursorIndex + 1;
            }
        }

        const slicedPosts = posts.slice(startIndex, startIndex + limit);
        const hasMore = startIndex + limit < posts.length;
        const nextCursor = hasMore ? slicedPosts[slicedPosts.length - 1].id : null;

        // Enrich with engagement data
        const enrichedPosts: PostWithEngagement[] = await Promise.all(
            slicedPosts.map(async (post) => {
                const [likeCount, commentCount, shareCount] = await Promise.all([
                    this.likeRepo.countByPostId(post.id),
                    this.commentRepo.countByPostId(post.id),
                    this.shareRepo.getCount(post.id)
                ]);

                return {
                    ...post,
                    likeCount,
                    commentCount,
                    shareCount
                };
            })
        );

        const response: PaginatedFeedResponse = {
            data: enrichedPosts,
            nextCursor,
            hasMore
        };

        this.cache.set(cacheKey, response);
        return response;
    }
}
