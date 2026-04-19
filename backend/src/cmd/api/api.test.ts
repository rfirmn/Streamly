import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from './app.js';

describe('Insights API', () => {
    let mockDbRepo: any;
    let app: any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockDbRepo = {
            getLatestInsight: vi.fn()
        };
        app = createApp(mockDbRepo);
    });

    it('GET /api/insights should return all latest insights', async () => {
        const mockInsights = {
            '5m': { content: '5m analysis' },
            '20m': { content: '20m analysis' },
            '45m': { content: '45m analysis' }
        };

        mockDbRepo.getLatestInsight.mockImplementation((type: string) => {
            return Promise.resolve(mockInsights[type as keyof typeof mockInsights]);
        });

        const response = await request(app).get('/api/insights');

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('success');
        expect(response.body.data).toEqual(mockInsights);
        expect(mockDbRepo.getLatestInsight).toHaveBeenCalledTimes(3);
    });

    it('GET /api/insights?type=5m should return specific insight', async () => {
        const mockInsight = { content: '5m analysis' };
        mockDbRepo.getLatestInsight.mockResolvedValue(mockInsight);

        const response = await request(app).get('/api/insights?type=5m');

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual(mockInsight);
        expect(mockDbRepo.getLatestInsight).toHaveBeenCalledWith('5m');
    });

    it('GET /api/insights/5m should return 5m insight', async () => {
        const mockInsight = { content: '5m analysis' };
        mockDbRepo.getLatestInsight.mockResolvedValue(mockInsight);

        const response = await request(app).get('/api/insights/5m');

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual(mockInsight);
        expect(mockDbRepo.getLatestInsight).toHaveBeenCalledWith('5m');
    });

    it('should return 500 when database fails', async () => {
        mockDbRepo.getLatestInsight.mockRejectedValue(new Error('DB Error'));

        const response = await request(app).get('/api/insights/5m');

        expect(response.status).toBe(500);
        expect(response.body.status).toBe('error');
    });
});
