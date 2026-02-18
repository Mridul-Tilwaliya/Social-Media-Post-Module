import fs from 'fs/promises';
import path from 'path';
import { config } from '../config';

/**
 * Generic FileStore with simple in-memory locking mechanism to prevent
 * concurrent writes from corrupting the JSON file.
 */
export class FileStore<T> {
    private filePath: string;
    private writeQueue: Promise<void> = Promise.resolve();

    constructor(filename: string) {
        this.filePath = path.join(config.dataDir, filename);
        this.writeQueue = this.ensureFileExists();
    }

    private async ensureFileExists(): Promise<void> {
        try {
            // Ensure directory exists
            await fs.mkdir(path.dirname(this.filePath), { recursive: true });
            
            // Check if file exists
            try {
                await fs.access(this.filePath);
            } catch {
                // Initialize with empty array if file doesn't exist
                await fs.writeFile(this.filePath, '[]', 'utf-8');
            }
        } catch (error) {
            console.error(`Failed to initialize file store for ${this.filePath}:`, error);
            // We don't throw here to avoid unhandled rejection crash, but writeQueue will be rejected
            throw error; 
        }
    }

    /**
     * Reads the entire dataset from the JSON file.
     */
    async read(): Promise<T[]> {
        try {
            const data = await fs.readFile(this.filePath, 'utf-8');
            return JSON.parse(data) as T[];
        } catch (error) {
            // If file is empty or corrupted, return empty array
            return [];
        }
    }

    /**
     * Writes the entire dataset to the JSON file.
     * Uses a queue to ensure sequential writes.
     */
    async write(data: T[] | any): Promise<void> {
        // Queue the write operation
        this.writeQueue = this.writeQueue.then(async () => {
            await fs.writeFile(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
        });

        return this.writeQueue;
    }
}
