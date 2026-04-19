import express from 'express';
import cors from 'cors';
import { DatabaseRepository } from '../../internal/repository/db.js';
import { TikTokScraper } from '../../internal/scraper/scraper.js';
import { RedisRepository } from '../../internal/repository/redis.js';
import { AnalysisOrchestrator } from '../../internal/service/orchestrator.js';
import { GeminiAnalyzer } from '../../internal/analyzer/gemini.js';

const activeScrapers = new Map<string, { scraper: TikTokScraper, orchestrator: AnalysisOrchestrator }>();

export const createApp = (dbRepo: DatabaseRepository) => {
    const app = express();

    // Pure API Middlewares
    app.use(cors());
    app.use(express.json());

    /**
     * @route   POST /api/scraper/start
     * @desc    Start scraping for a specific TikTok user
     */
    app.post('/api/scraper/start', async (req, res) => {
        const { username } = req.body;
        if (!username) return res.status(400).json({ status: 'error', message: 'Username is required' });

        try {
            if (activeScrapers.has(username)) {
                return res.json({ status: 'success', message: 'Scraper already active', username });
            }

            const redisRepo = new RedisRepository();
            const analyzer = new GeminiAnalyzer();
            const scraper = new TikTokScraper(username, redisRepo, dbRepo);
            const orchestrator = new AnalysisOrchestrator(username, redisRepo, dbRepo, analyzer);

            await scraper.start();
            orchestrator.start();

            activeScrapers.set(username, { scraper, orchestrator });

            res.json({ status: 'success', message: 'Scraper initiated successfully', username });
        } catch (error) {
            console.error('[SCRAPER ERROR]:', error);
            res.status(500).json({ status: 'error', message: error instanceof Error ? error.message : 'Failed to connect to TikTok' });
        }
    });

    /**
     * @route   GET /api/insights
     * @desc    Fetch AI insights for a user
     */
    app.get('/api/insights', async (req, res) => {
        const { username, type } = req.query;
        
        if (!username) {
            return res.status(400).json({ status: 'error', message: 'Username is required' });
        }

        try {
            if (type) {
                const insight = await dbRepo.getLatestInsight(type as string, username as string);
                return res.json({ status: 'success', data: insight });
            }

            const [i5, i20, i45] = await Promise.all([
                dbRepo.getLatestInsight('5m', username as string),
                dbRepo.getLatestInsight('20m', username as string),
                dbRepo.getLatestInsight('45m', username as string)
            ]);

            res.json({
                status: 'success',
                data: { '5m': i5, '20m': i20, '45m': i45 }
            });
        } catch (error) {
            res.status(500).json({ status: 'error', message: 'Database query failed' });
        }
    });

    return app;
};
