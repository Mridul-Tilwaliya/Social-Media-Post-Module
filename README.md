# Social Media Post Module

A minimal Node.js/TypeScript backend module for social media post management, featuring file-based storage, in-memory caching, and cursor-based pagination.

## Features

- **Post Management**: Create and retrieve posts.
- **Engagement**: Like, unlike, comment, and share posts.
- **Feed**: Retrieve paginated feeds (cursor-based) with engagement counts.
- **Caching**: Custom in-memory cache with TTL support for high performance.
- **Storage**: JSON file-based persistence with concurrency safety.
- **Architecture**: Layered design (Routes -> Services -> Repositories -> FileStore).

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Testing**: Jest, Supertest

## Installation

1. Clone the repository.
   ```bash
   git clone https://github.com/Mridul-Tilwaliya/Social-Media-Post-Module.git
   cd Social-Media-Post-Module
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

### Development

Start the development server with hot-reload:
```bash
npm run dev
```

### Production

Build and start the application:
```bash
npm run build
npm start
```

### Testing

Run unit and integration tests:
```bash
npm test
```

## API Endpoints

### Posts

- `POST /posts` - Create a new post
  - Body: `{ "userId": "string", "content": "string" }`
- `GET /posts/:id` - Get a post by ID

### Engagement

- `POST /posts/:id/like` - Like a post
  - Body: `{ "userId": "string" }`
- `DELETE /posts/:id/like` - Unlike a post
  - Body: `{ "userId": "string" }`
- `POST /posts/:id/comments` - Add a comment
  - Body: `{ "userId": "string", "content": "string" }`
- `POST /posts/:id/share` - Share a post
  - Body: `{ "userId": "string" }`

### Feed

- `GET /feed` - Get paginated feed
  - Query: `limit` (default 10), `cursor` (optional)

## Project Structure

```
src/
├── cache/          # In-memory cache implementation
├── config/         # Configuration settings
├── controllers/    # Request handlers (optional, merged with routes for simplicity)
├── middleware/     # Error handling, validation
├── models/         # TypeScript interfaces/types
├── repositories/   # Data access layer (FileStore)
├── routes/         # API routes
├── services/       # Business logic
└── app.ts          # Express app setup
```

## Design Decisions

- **File-based Storage**: Used simple JSON files with a write queue to handle concurrent writes safely.
- **Cursor-based Pagination**: Chosen over offset-based pagination for better performance with large datasets and real-time feeds.
- **In-memory Cache**: Implemented a custom cache with TTL to reduce file I/O for frequently accessed data (feeds, posts).
- **Layered Architecture**: Ensures separation of concerns and makes the codebase testable and maintainable.
