# 🧪 Panduan Testing Streamly MVP (Industry Standard)

Panduan ini menjelaskan cara melakukan testing pada logika aplikasi Streamly secara menyeluruh, mulai dari unit testing hingga integration testing, menggunakan **Vitest** (modern, fast, and native TypeScript support).

---

## 1. Persiapan Environment Testing

### Install Dependency
Jalankan perintah berikut untuk menginstal alat testing:
```bash
npm install -D vitest @vitest/coverage-v8 @types/node ts-node
```

### Tambahkan Script di `package.json`
Tambahkan baris berikut ke dalam bagian `"scripts"`:
```json
"scripts": {
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage"
}
```

---

## 2. Struktur Testing
Simpan file test Anda di dalam folder `src/tests/` atau berdampingan dengan file aslinya dengan ekstensi `.test.ts`.

```text
src/
├── internal/
│   ├── analyzer/
│   │   ├── gemini.ts
│   │   └── gemini.test.ts  <-- Unit Test untuk Agent
│   ├── service/
│   │   ├── orchestrator.ts
│   │   └── orchestrator.test.ts <-- Logic Test untuk Batching
```

---

## 3. Case 1: Testing Gemini Agent (Mocking AI)
Dalam dunia industri, kita **tidak memanggil API asli** setiap kali menjalankan test karena biaya dan kecepatan. Kita menggunakan "Mocking".

**File: `src/internal/analyzer/gemini.test.ts`**
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GeminiAnalyzer } from './gemini.js';

// Mocking Google Generative AI
vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
    getGenerativeModel: vi.fn().mockReturnValue({
      generateContent: vi.fn().mockResolvedValue({
        response: { text: () => 'Mocked Analysis Result' }
      })
    })
  }))
}));

describe('GeminiAnalyzer Agents', () => {
  let analyzer: GeminiAnalyzer;

  beforeEach(() => {
    analyzer = new GeminiAnalyzer();
  });

  it('harus memanggil agent short-term dengan benar', async () => {
    const messages = [{ username: 'user1', message: 'halo' }];
    const result = await analyzer.analyzeShortTerm(messages);
    
    expect(result).toBe('Mocked Analysis Result');
  });

  it('harus menangani pesan kosong', async () => {
    const result = await analyzer.analyzeShortTerm([]);
    expect(result).toBe('No data to analyze.');
  });
});
```

---

## 4. Case 2: Testing Orchestrator Logic (Timer & Calls)
Kita ingin memastikan Orchestrator memanggil fungsi yang benar pada interval yang tepat tanpa harus menunggu 5 menit sungguhan.

**File: `src/internal/service/orchestrator.test.ts`**
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AnalysisOrchestrator } from './orchestrator.js';

describe('AnalysisOrchestrator Logic', () => {
  let orchestrator: any;
  let mockRedis: any;
  let mockDb: any;
  let mockAnalyzer: any;

  beforeEach(() => {
    // Mocking Dependencies
    mockRedis = { getMessagesSince: vi.fn().mockResolvedValue([]) };
    mockDb = { saveBatch: vi.fn() };
    mockAnalyzer = { 
        analyzeShortTerm: vi.fn(),
        analyzeMidTerm: vi.fn(),
        analyzeLongTerm: vi.fn() 
    };

    orchestrator = new AnalysisOrchestrator(mockRedis, mockDb, mockAnalyzer);
    vi.useFakeTimers(); // Mempercepat waktu secara virtual
  });

  it('harus memicu short-term analysis setelah 5 menit', async () => {
    orchestrator.start();
    
    // Majukan waktu 5 menit
    vi.advanceTimersByTime(5 * 60 * 1000);
    
    expect(mockRedis.getMessagesSince).toHaveBeenCalledWith(5);
  });

  it('harus menyimpan ke DB saat long-term analysis (45m)', async () => {
    mockRedis.getMessagesSince.mockResolvedValue([{ msg: 'test' }]);
    orchestrator.start();
    
    vi.advanceTimersByTime(45 * 60 * 1000);
    
    expect(mockDb.saveBatch).toHaveBeenCalled();
  });
});
```

---

## 5. Menjalankan Test

### Menjalankan Semua Test
```bash
npm test
```

### Menjalankan Satu File Saja (Penting untuk Fokus)
```bash
npx vitest src/internal/analyzer/gemini.test.ts
```

### Menjalankan dalam Mode Watch (Otomatis rerun saat file di-save)
```bash
npm run test:watch
```

---

## 6. Industry Best Practices (Pro Tips)

1.  **Isolated Tests**: Pastikan satu test tidak bergantung pada test lainnya. Gunakan `beforeEach` untuk reset state.
2.  **Mocking Database/Redis**: Jangan gunakan database asli untuk Unit Test. Gunakan `vi.mock` atau "In-memory database" untuk Integration Test.
3.  **Error Handling Test**: Selalu buat test untuk kondisi error (misal: API AI mati, Redis putus). Pastikan aplikasi tidak crash.
4.  **Coverage Goal**: Targetkan minimal **80% code coverage** untuk logika bisnis utama (folder `internal/`).

---

## 7. Challenge Untuk Anda
Coba buat file test untuk `TikTokScraper` untuk memastikan pesan yang masuk dari `tiktok-live-connector` benar-benar terkirim ke fungsi `redisRepo.pushMessage`.
