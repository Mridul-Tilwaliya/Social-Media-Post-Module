import { Post, CreatePostDTO } from '../models/types';
import { PostRepository } from '../repositories/postRepository';
import { v4 as uuidv4 } from 'uuid';

export class PostService {
    private postRepo: PostRepository;

    constructor() {
        this.postRepo = new PostRepository();
    }

    async createPost(dto: CreatePostDTO): Promise<Post> {
        const newPost: Post = {
            id: uuidv4(),
            userId: dto.userId,
            content: dto.content,
            mediaUrls: dto.mediaUrls || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        return this.postRepo.create(newPost);
    }

    async getPost(id: string): Promise<Post | null> {
        return this.postRepo.findById(id);
    }
}
