import { LikeRepository } from '../repositories/likeRepository';
import { CommentRepository } from '../repositories/commentRepository';
import { ShareRepository } from '../repositories/shareRepository';
import { Comment, CreateCommentDTO } from '../models/types';
import { v4 as uuidv4 } from 'uuid';

export class EngagementService {
    private likeRepo: LikeRepository;
    private commentRepo: CommentRepository;
    private shareRepo: ShareRepository;

    constructor() {
        this.likeRepo = new LikeRepository();
        this.commentRepo = new CommentRepository();
        this.shareRepo = new ShareRepository();
    }

    async likePost(postId: string, userId: string): Promise<void> {
        // Prevent duplicate likes
        const exists = await this.likeRepo.exists(postId, userId);
        if (exists) {
            return; 
        }

        await this.likeRepo.create({
            id: uuidv4(),
            postId,
            userId,
            createdAt: new Date().toISOString()
        });
    }

    async unlikePost(postId: string, userId: string): Promise<void> {
        await this.likeRepo.delete(postId, userId);
    }

    async addComment(postId: string, dto: CreateCommentDTO): Promise<Comment> {
        const comment: Comment = {
            id: uuidv4(),
            postId,
            userId: dto.userId,
            text: dto.text,
            createdAt: new Date().toISOString()
        };
        return this.commentRepo.create(comment);
    }

    async sharePost(postId: string): Promise<number> {
        return this.shareRepo.increment(postId);
    }
}
