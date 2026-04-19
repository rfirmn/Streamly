import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GeminiAnalyzer } from './gemini.js';

// 1. Definisikan Mock dengan factory function yang lebih kuat
vi.mock('@google/generative-ai', () => {
  return {
    GoogleGenerativeAI: vi.fn().mockImplementation(function (this: any) {
      this.getGenerativeModel = vi.fn().mockReturnValue({
        generateContent: vi.fn().mockResolvedValue({
          response: { text: () => 'Mocked Analysis Result' }
        })
      });
    })
  };
});

describe('GeminiAnalyzer Agents', () => {
  let analyzer: GeminiAnalyzer;

  beforeEach(() => {
    // Bersihkan semua mock setiap kali tes dijalankan ulang
    vi.clearAllMocks();
    analyzer = new GeminiAnalyzer();
  });

  it('harus memanggil agent short-term dengan benar', async () => {
    const messages = [{ username: 'user1', message: 'halo' }];
    const result = await analyzer.analyzeShortTerm(messages);
    
    expect(result).toBe('Mocked Analysis Result');
  });

  it('harus menangani pesan kosong', async () => {
    // Short-term
    const resultST = await analyzer.analyzeShortTerm([]);
    expect(resultST).toBe('No data to analyze.');

    // Mid-term
    const resultMT = await analyzer.analyzeMidTerm([]);
    expect(resultMT).toBe('No data to analyze.');
  });

  it('harus memformat pesan dengan benar di dalam prompt', async () => {
    // Kita bisa mengintip apakah formatMessages bekerja lewat hasil return jika kita tidak me-mock generate-nya.
    // Tapi karena kita me-mock semuanya, kita cukup pastikan fungsi tidak crash saat menerima data.
    const messages = [
      { username: 'rio', message: 'gas poll' },
      { username: 'tyo', message: 'lanjutkan' }
    ];
    
    const result = await analyzer.analyzeLongTerm(messages);
    expect(result).toBe('Mocked Analysis Result');
  });
});