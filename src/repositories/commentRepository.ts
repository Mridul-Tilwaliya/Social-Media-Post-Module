import { Comment } from '../models/types';
import { FileStore } from './fileStore';

export class CommentRepository {
    private store: FileStore<Comment>;

    constructor() {
        this.store = new FileStore<Comment>('comments.json');
    }

    async create(comment: Comment): Promise<Comment> {
        const comments = await this.store.read();
        comments.push(comment);
        await this.store.write(comments);
        return comment;
    }

    async findByPostId(postId: string): Promise<Comment[]> {
        const comments = await this.store.read();
        return comments.filter(c => c.postId === postId);
    }

    async countByPostId(postId: string): Promise<number> {
        const comments = await this.store.read();
        return comments.filter(c => c.postId === postId).length;
    }
}
