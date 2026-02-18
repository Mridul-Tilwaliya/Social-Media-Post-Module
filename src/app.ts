import express from 'express';
import postRoutes from './routes/postRoutes';
import feedRoutes from './routes/feedRoutes';
import engagementRoutes from './routes/engagementRoutes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(express.json());

// Routes
app.use('/posts', postRoutes);
app.use('/posts', engagementRoutes); // Mount engagement routes under /posts too so we get /posts/:id/like
app.use('/feed', feedRoutes);

// Global Error Handler
app.use(errorHandler);

export default app;
