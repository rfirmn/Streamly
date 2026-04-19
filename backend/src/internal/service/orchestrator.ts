import { RedisRepository } from '../repository/redis.js';
import { DatabaseRepository } from '../repository/db.js';
import { GeminiAnalyzer } from '../analyzer/gemini.js';

export class AnalysisOrchestrator {
    private redisRepo: RedisRepository;
    private dbRepo: DatabaseRepository;
    private analyzer: GeminiAnalyzer;
    private username: string;
    private timers: NodeJS.Timeout[] = [];

    constructor(
        username: string,
        redisRepo: RedisRepository,
        dbRepo: DatabaseRepository,
        analyzer: GeminiAnalyzer
    ) {
        this.username = username;
        this.redisRepo = redisRepo;
        this.dbRepo = dbRepo;
        this.analyzer = analyzer;
    }

    public start() {
        console.log(`[ORCHESTRATOR] Starting analysis timers for @${this.username}...`);

        // 5 Minutes Cumulative Batch (Short-term Agent)
        this.timers.push(setInterval(() => this.processShortTerm(), 5 * 60 * 1000));

        // 20 Minutes Cumulative Batch (Mid-term Agent)
        this.timers.push(setInterval(() => this.processMidTerm(), 20 * 60 * 1000));

        // 45 Minutes Cumulative Batch (Long-term Agent + DB Save)
        this.timers.push(setInterval(() => this.processLongTerm(), 45 * 60 * 1000));
    }

    public stop() {
        console.log(`[ORCHESTRATOR] Stopping analysis timers for @${this.username}...`);
        this.timers.forEach(clearInterval);
    }

    private async processShortTerm() {
        console.log(`\n[BATCH - 5m - @${this.username}] Running short-term analysis...`);
        try {
            const messages = await this.redisRepo.getMessagesSince(5);
            if (messages.length > 0) {
                const analysis = await this.analyzer.analyzeShortTerm(messages);
                console.log(`[AGENT - Short-term - @${this.username}]:\n${analysis}\n`);

                await this.dbRepo.saveInsight({
                    username: this.username,
                    batchType: '5m',
                    content: analysis,
                    messageCount: messages.length
                });
            } else {
                console.log(`[BATCH - 5m - @${this.username}] No messages to analyze.`);
            }
        } catch (err) {
            console.error('Short-term batch error:', err);
        }
    }

    private async processMidTerm() {
        console.log(`\n[BATCH - 20m - @${this.username}] Running mid-term analysis...`);
        try {
            const messages = await this.redisRepo.getMessagesSince(20);
            if (messages.length > 0) {
                const analysis = await this.analyzer.analyzeMidTerm(messages);
                console.log(`[AGENT - Mid-term - @${this.username}]:\n${analysis}\n`);

                await this.dbRepo.saveInsight({
                    username: this.username,
                    batchType: '20m',
                    content: analysis,
                    messageCount: messages.length
                });
            } else {
                console.log(`[BATCH - 20m - @${this.username}] No messages to analyze.`);
            }
        } catch (err) {
            console.error('Mid-term batch error:', err);
        }
    }

    private async processLongTerm() {
        console.log(`\n[BATCH - 45m - @${this.username}] Running long-term analysis...`);
        try {
            const messages = await this.redisRepo.getMessagesSince(45);
            if (messages.length > 0) {
                const analysis = await this.analyzer.analyzeLongTerm(messages);
                console.log(`[AGENT - Long-term - @${this.username}]:\n${analysis}\n`);

                await this.dbRepo.saveInsight({
                    username: this.username,
                    batchType: '45m',
                    content: analysis,
                    messageCount: messages.length
                });

                console.log(`[DATABASE - @${this.username}] Long-term insight successfully saved.`);
            } else {
                console.log(`[BATCH - 45m - @${this.username}] No messages to analyze.`);
            }
        } catch (err) {
            console.error('Long-term batch error:', err);
        }
    }
}