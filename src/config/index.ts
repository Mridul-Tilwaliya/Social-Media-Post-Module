import path from 'path';

export const config = {
    port: Number(process.env.PORT) || 3000,
    dataDir: process.env.DATA_DIR || path.join(__dirname, '../../data'),
    defaultPageSize: 10,
    cache: {
        feedTTL: Number(process.env.CACHE_FEED_TTL) || 60 * 1000,       // 60 seconds
        postTTL: Number(process.env.CACHE_POST_TTL) || 120 * 1000,      // 2 minutes
        engagementTTL: Number(process.env.CACHE_ENGAGEMENT_TTL) || 30 * 1000, // 30 seconds
    },
};
