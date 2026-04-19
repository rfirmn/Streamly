import { TikTokLiveConnection, WebcastEvent } from 'tiktok-live-connector';
import { RedisRepository } from '../repository/redis.js';
import { DatabaseRepository } from '../repository/db.js';
import { config } from '../../configs/config.js';

export class TikTokScraper {
    private connection: TikTokLiveConnection;
    private redisRepo: RedisRepository;
    private dbRepo: DatabaseRepository;
    private username: string;

    constructor(
        username: string,
        redisRepo: RedisRepository,
        dbRepo: DatabaseRepository
    ) {
        this.username = username;
        this.redisRepo = redisRepo;
        this.dbRepo = dbRepo;

        this.connection = new TikTokLiveConnection(this.username, {
            signServerOptions: config.tiktok.signApiKey ? {
                apiKey: config.tiktok.signApiKey
            } : undefined
        });

        this.setupEventListeners();
    }

    private setupEventListeners() {
        this.connection.on(WebcastEvent.CHAT, async (data) => {
            const chatLog = {
                timestamp: new Date().toISOString(),
                username: data.user.uniqueId,
                message: data.comment
            };

            console.log(`[REALTIME] ${chatLog.username}: ${chatLog.message}`);
            
            try {
                await this.redisRepo.pushMessage(chatLog);
            } catch (err) {
                console.error('Redis Push Error:', err);
            }
        });

        this.connection.on(WebcastEvent.STREAM_END, () => {
            console.info('Stream ended by host.');
            this.stop();
        });
    }

    public async start() {
        try {
            const state = await this.connection.connect();
            console.info(`Connected to roomId ${state.roomId} for user ${this.username}`);
        } catch (err) {
            console.error('Failed to connect to TikTok:', err);
            throw err;
        }
    }

    public async stop() {
        this.connection.disconnect();
        await this.redisRepo.disconnect();
        await this.dbRepo.close();
        // Removed process.exit(0) to allow orchestrator to handle shutdown or let main handle it
    }
}
