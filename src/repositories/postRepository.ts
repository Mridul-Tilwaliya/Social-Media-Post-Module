import { Post } from '../models/types';
import { FileStore } from './fileStore';

export class PostRepository {
    private store: FileStore<Post>;

    constructor() {
        this.store = new FileStore<Post>('posts.json');
    }

    async create(post: Post): Promise<Post> {
        const posts = await this.store.read();
        posts.push(post);
        await this.store.write(posts);
        return post;
    }

    async findById(id: string): Promise<Post | null> {
        const posts = await this.store.read();
        return posts.find(p => p.id === id) || null;
    }

    async findAll(): Promise<Post[]> {
        return this.store.read();
    }
}
