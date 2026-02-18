import { Like } from '../models/types';
import { FileStore } from './fileStore';

export class LikeRepository {
    private store: FileStore<Like>;

    constructor() {
        this.store = new FileStore<Like>('likes.json');
    }

    async create(like: Like): Promise<Like> {
        const likes = await this.store.read();
        likes.push(like);
        await this.store.write(likes);
        return like;
    }

    async delete(postId: string, userId: string): Promise<void> {
        const likes = await this.store.read();
        const filteredLikes = likes.filter(l => !(l.postId === postId && l.userId === userId));
        await this.store.write(filteredLikes);
    }

    async countByPostId(postId: string): Promise<number> {
        const likes = await this.store.read();
        return likes.filter(l => l.postId === postId).length;
    }

    async exists(postId: string, userId: string): Promise<boolean> {
        const likes = await this.store.read();
        return likes.some(l => l.postId === postId && l.userId === userId);
    }
}
