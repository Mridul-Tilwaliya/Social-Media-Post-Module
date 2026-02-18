export interface Post {
    id: string;            // UUIDv4
    userId: string;        // Mocked static user ID
    content: string;       // Text content
    mediaUrls: string[];   // Optional media refs
    createdAt: string;     // ISO-8601
    updatedAt: string;     // ISO-8601
}

export interface Like {
    id: string;
    postId: string;
    userId: string;
    createdAt: string;
}

export interface Comment {
    id: string;
    postId: string;
    userId: string;
    text: string;
    createdAt: string;
}

export interface ShareRecord {
    postId: string;
    count: number;
}

/* API Data Transfer Objects */

export interface CreatePostDTO {
    userId: string;
    content: string;
    mediaUrls?: string[];
}

export interface CreateCommentDTO {
    userId: string;
    text: string;
}

export interface PostWithEngagement extends Post {
    likeCount: number;
    commentCount: number;
    shareCount: number;
}

export interface PaginatedFeedResponse {
    data: PostWithEngagement[];
    nextCursor: string | null;
    hasMore: boolean;
}

/* Cache Types */

export interface CacheEntry<T> {
    value: T;
    expiresAt: number; // Unix timestamp in ms
}
