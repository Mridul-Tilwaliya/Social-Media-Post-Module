import { ShareRecord } from '../models/types';
import { FileStore } from './fileStore';

export class ShareRepository {
    private store: FileStore<ShareRecord>;

    constructor() {
        this.store = new FileStore<ShareRecord>('shares.json');
    }

    async increment(postId: string): Promise<number> {
        const shares = await this.store.read();
        const index = shares.findIndex(s => s.postId === postId);

        let newCount = 1;

        if (index >= 0) {
            shares[index].count++;
            newCount = shares[index].count;
        } else {
            shares.push({ postId, count: 1 });
        }

        await this.store.write(shares);
        return newCount;
    }

    async getCount(postId: string): Promise<number> {
        const shares = await this.store.read();
        const record = shares.find(s => s.postId === postId);
        return record ? record.count : 0;
    }
}
