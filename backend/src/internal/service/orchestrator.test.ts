import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AnalysisOrchestrator } from './orchestrator.js';

describe('AnalysisOrchestrator Logic', () => {
  let orchestrator: any;
  let mockRedis: any;
  let mockDb: any;
  let mockAnalyzer: any;

  beforeEach(() => {
    // 1. Mocking Dependencies dengan Return Value yang Jelas
    mockRedis = { 
      getMessagesSince: vi.fn().mockResolvedValue([{ username: 'rio', message: 'gas poll' }]) 
    };
    
    mockDb = { 
      saveBatch: vi.fn().mockResolvedValue(true) 
    };
    
    mockAnalyzer = { 
      analyzeShortTerm: vi.fn().mockResolvedValue('Hasil Analisis 5m'),
      analyzeMidTerm: vi.fn().mockResolvedValue('Hasil Analisis 20m'),
      analyzeLongTerm: vi.fn().mockResolvedValue('Hasil Analisis 45m') 
    };

    orchestrator = new AnalysisOrchestrator(mockRedis, mockDb, mockAnalyzer);
    
    // Aktifkan Fake Timers
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('harus memicu short-term analysis dengan durasi 5 menit yang benar', async () => {
    orchestrator.start();
    
    // Majukan waktu secara asinkronus agar Promise di dalam setInterval selesai
    await vi.advanceTimersByTimeAsync(5 * 60 * 1000);
    
    // Verifikasi Input Logic: Apakah mengambil data 5 menit terakhir?
    expect(mockRedis.getMessagesSince).toHaveBeenCalledWith(5);
    expect(mockAnalyzer.analyzeShortTerm).toHaveBeenCalled();
  });

it('harus menjalankan alur lengkap (Fetch -> Analyze -> Save) pada Long-term', async () => {
    orchestrator.start();
    
    // Majukan waktu ke 45 menit
    await vi.advanceTimersByTimeAsync(45 * 60 * 1000);
    
    // Verifikasi alur logika
    expect(mockRedis.getMessagesSince).toHaveBeenCalledWith(45);
    expect(mockAnalyzer.analyzeLongTerm).toHaveBeenCalled();
    
    // Verifikasi apakah yang disimpan ke DB adalah objek insight, bukan array mentah
    expect(mockDb.saveBatch).toHaveBeenCalledWith(
    expect.arrayContaining([
        expect.objectContaining({ batchType: '45m' })
        ])
    );
  });
});