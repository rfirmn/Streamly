import Redis from 'ioredis';
import { config } from '../../configs/config.js';

export class RedisRepository {
    private client: Redis;
    private readonly CHAT_KEY = 'streamly:chat_zset';

    constructor() {
        this.client = new Redis(config.redis.url);
    }

    async pushMessage(message: any) {
        const payload = JSON.stringify(message);
        const score = new Date(message.timestamp).getTime();
        await this.client.zadd(this.CHAT_KEY, score.toString(), payload);
        
        // Trim messages older than 60 minutes to save space
        const sixtyMinutesAgo = Date.now() - (60 * 60 * 1000);
        await this.client.zremrangebyscore(this.CHAT_KEY, 0, sixtyMinutesAgo);
    }

    async getMessagesSince(minutesAgo: number): Promise<any[]> {
        const sinceTime = Date.now() - (minutesAgo * 60 * 1000);
        const raw = await this.client.zrangebyscore(this.CHAT_KEY, sinceTime, '+inf');
        return raw.map(r => JSON.parse(r));
    }

    async clearBuffer() {
        await this.client.del(this.CHAT_KEY);
    }

    async disconnect() {
        await this.client.quit();
    }
}
