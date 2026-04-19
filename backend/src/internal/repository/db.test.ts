import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DatabaseRepository } from './db.js';

// Mock mysql2/promise
vi.mock('mysql2/promise', () => ({
    default: {
        createPool: vi.fn(() => ({
            execute: vi.fn(),
            query: vi.fn(),
            end: vi.fn()
        }))
    }
}));

describe('DatabaseRepository Insights', () => {
    let dbRepo: DatabaseRepository;
    let mockPool: any;

    beforeEach(() => {
        vi.clearAllMocks();
        dbRepo = new DatabaseRepository();
        mockPool = (dbRepo as any).pool;
    });

    it('should save an insight correctly', async () => {
        const insight = {
            batchType: '5m',
            content: 'Test content',
            messageCount: 10
        };

        await dbRepo.saveInsight(insight);

        expect(mockPool.execute).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO insights'),
            ['5m', 'Test content', 10]
        );
    });

    it('should get latest insight correctly', async () => {
        const mockRow = { id: 1, batch_type: '20m', content: 'Trend content', created_at: new Date() };
        mockPool.execute.mockResolvedValue([[mockRow]]);

        const result = await dbRepo.getLatestInsight('20m');

        expect(mockPool.execute).toHaveBeenCalledWith(
            expect.stringContaining('SELECT * FROM insights WHERE batch_type = ?'),
            ['20m']
        );
        expect(result).toEqual(mockRow);
    });

    it('should return null if no insight found', async () => {
        mockPool.execute.mockResolvedValue([[]]);

        const result = await dbRepo.getLatestInsight('45m');

        expect(result).toBeNull();
    });
});
