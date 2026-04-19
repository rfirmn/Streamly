import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TikTokScraper } from './scraper.js';
import { TikTokLiveConnection, WebcastEvent } from 'tiktok-live-connector';

// Mocking tiktok-live-connector
vi.mock('tiktok-live-connector', () => {
    const mockOn = vi.fn();
    const mockConnect = vi.fn();
    const mockDisconnect = vi.fn();
    
    return {
        TikTokLiveConnection: vi.fn().mockImplementation(function() {
            return {
                on: mockOn,
                connect: mockConnect,
                disconnect: mockDisconnect,
            };
        }),
        WebcastEvent: {
            CHAT: 'chat',
            STREAM_END: 'streamEnd'
        }
    };
});

// Mocking dependencies
const mockRedisRepo = {
    pushMessage: vi.fn(),
    disconnect: vi.fn()
};

const mockDbRepo = {
    close: vi.fn()
};

describe('TikTokScraper', () => {
    let scraper: TikTokScraper;
    const username = 'testuser';

    beforeEach(() => {
        vi.clearAllMocks();
        scraper = new TikTokScraper(
            username,
            mockRedisRepo as any,
            mockDbRepo as any
        );
    });

    it('should initialize correctly and setup event listeners', () => {
        expect(TikTokLiveConnection).toHaveBeenCalledWith(username, expect.any(Object));
        
        const mockInstance = vi.mocked(TikTokLiveConnection).mock.results[0].value;
        expect(mockInstance.on).toHaveBeenCalledWith(WebcastEvent.CHAT, expect.any(Function));
        expect(mockInstance.on).toHaveBeenCalledWith(WebcastEvent.STREAM_END, expect.any(Function));
    });

    it('should connect when start is called', async () => {
        const mockInstance = vi.mocked(TikTokLiveConnection).mock.results[0].value;
        mockInstance.connect.mockResolvedValue({ roomId: '12345' });

        await scraper.start();

        expect(mockInstance.connect).toHaveBeenCalled();
    });

    it('should throw error if connection fails', async () => {
        const mockInstance = vi.mocked(TikTokLiveConnection).mock.results[0].value;
        mockInstance.connect.mockRejectedValue(new Error('Connection failed'));

        await expect(scraper.start()).rejects.toThrow('Connection failed');
    });

    it('should handle CHAT event and push to Redis', async () => {
        const mockInstance = vi.mocked(TikTokLiveConnection).mock.results[0].value;
        
        // Get the chat handler
        const chatHandler = mockInstance.on.mock.calls.find(
            (call: any) => call[0] === WebcastEvent.CHAT
        )[1];

        const mockData = {
            user: { uniqueId: 'masaloagain' },
            comment: 'hello world'
        };

        await chatHandler(mockData);

        expect(mockRedisRepo.pushMessage).toHaveBeenCalledWith(expect.objectContaining({
            username: 'masaloagain',
            message: 'hello world'
        }));
    });

    it('should handle error when pushing to Redis in CHAT event', async () => {
        const mockInstance = vi.mocked(TikTokLiveConnection).mock.results[0].value;
        const chatHandler = mockInstance.on.mock.calls.find(
            (call: any) => call[0] === WebcastEvent.CHAT
        )[1];

        mockRedisRepo.pushMessage.mockRejectedValue(new Error('Redis error'));
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        const mockData = {
            user: { uniqueId: 'user123' },
            comment: 'hello world'
        };

        await chatHandler(mockData);

        expect(consoleSpy).toHaveBeenCalledWith('Redis Push Error:', expect.any(Error));
        consoleSpy.mockRestore();
    });

    it('should handle STREAM_END event and stop scraper', () => {
        const mockInstance = vi.mocked(TikTokLiveConnection).mock.results[0].value;
        
        // Get the stream end handler
        const streamEndHandler = mockInstance.on.mock.calls.find(
            (call: any) => call[0] === WebcastEvent.STREAM_END
        )[1];

        const stopSpy = vi.spyOn(scraper, 'stop');
        
        streamEndHandler();

        expect(stopSpy).toHaveBeenCalled();
    });

    it('should disconnect from all services when stop is called', async () => {
        const mockInstance = vi.mocked(TikTokLiveConnection).mock.results[0].value;

        await scraper.stop();

        expect(mockInstance.disconnect).toHaveBeenCalled();
        expect(mockRedisRepo.disconnect).toHaveBeenCalled();
        expect(mockDbRepo.close).toHaveBeenCalled();
    });
});

