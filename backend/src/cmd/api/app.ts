import express from 'express';
import cors from 'cors';
import { DatabaseRepository } from '../../internal/repository/db.js';
import { TikTokScraper } from '../../internal/scraper/scraper.js';
import { RedisRepository } from '../../internal/repository/redis.js';
import { AnalysisOrchestrator } from '../../internal/service/orchestrator.js';
import { GeminiAnalyzer } from '../../internal/analyzer/gemini.js';

// Simple in-memory management for active scrapers
const activeScrapers = new Map<string, { scraper: TikTokScraper, orchestrator: AnalysisOrchestrator }>();

export const createApp = (dbRepo: DatabaseRepository) => {
    const app = express();

    app.use(cors());
    app.use(express.json());
    app.use(express.static('public'));

    // Login/Start Scraper
    app.post('/api/login', async (req, res) => {
        const { username } = req.body;
        if (!username) return res.status(400).json({ error: 'Username is required' });

        try {
            // Check if already running
            if (activeScrapers.has(username)) {
                return res.json({ status: 'success', message: 'Scraper already running', username });
            }

            const redisRepo = new RedisRepository();
            const analyzer = new GeminiAnalyzer();
            const scraper = new TikTokScraper(username, redisRepo, dbRepo);
            const orchestrator = new AnalysisOrchestrator(username, redisRepo, dbRepo, analyzer);

            await scraper.start();
            orchestrator.start();

            activeScrapers.set(username, { scraper, orchestrator });

            res.json({ status: 'success', message: 'Scraper started', username });
        } catch (error) {
            console.error('Failed to start scraper:', error);
            res.status(500).json({ status: 'error', message: error instanceof Error ? error.message : 'Unknown error' });
        }
    });

    // Get latest insights for a specific user
    app.get('/api/insights', async (req, res) => {
        try {
            const username = req.query.username as string;
            const type = req.query.type as string;
            
            if (type && username) {
                const insight = await dbRepo.getLatestInsight(type, username);
                return res.json({ status: 'success', data: insight });
            }

            if (username) {
                const [i5, i20, i45] = await Promise.all([
                    dbRepo.getLatestInsight('5m', username),
                    dbRepo.getLatestInsight('20m', username),
                    dbRepo.getLatestInsight('45m', username)
                ]);

                return res.json({
                    status: 'success',
                    data: { '5m': i5, '20m': i20, '45m': i45 }
                });
            }

            res.status(400).json({ error: 'Username is required' });
        } catch (error) {
            console.error('API Error:', error);
            res.status(500).json({ status: 'error', message: 'Internal server error' });
        }
    });

    return app;
};
