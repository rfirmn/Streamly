# 🚀 Streamly MVP - TikTok Live Chat Analyzer

Streamly adalah platform analisis real-time untuk TikTok Live Chat menggunakan AI (Gemini 1.5 Flash). Sistem ini menangkap pesan chat, menyimpannya di Redis sebagai buffer, lalu menganalisisnya secara berkala (5m, 20m, 45m) untuk memberikan wawasan mendalam tentang audiens.

## 🏗️ Persiapan Infrastruktur

Aplikasi ini membutuhkan **MySQL** untuk penyimpanan permanen dan **Redis** untuk manajemen pesan chat real-time.

### 1. Menggunakan Docker (Rekomendasi)
Jalankan perintah berikut untuk menyiapkan kedua database secara instan:
```bash
# Jalankan MySQL
docker run --name streamly-mysql -e MYSQL_ROOT_PASSWORD=password -e MYSQL_DATABASE=streamly_db -p 3306:3306 -d mysql:latest

# Jalankan Redis
docker run --name streamly-redis -p 6379:6379 -d redis:latest
```

### 2. Konfigurasi Environment
Buat file `.env` di root direktori dan isi dengan konfigurasi berikut:
```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=streamly_db
DB_PORT=3306

# Redis
REDIS_URL=redis://localhost:6379

# AI
GEMINI_API_KEY=isi_dengan_api_key_google_ai_studio
```

---

## 🚀 Menjalankan Aplikasi

### 1. Instalasi
```bash
npm install
```

### 2. Jalankan API & Dashboard
Sistem ini dilengkapi dengan **Auto-Schema Initialization**, sehingga tabel database akan dibuat secara otomatis saat pertama kali dijalankan.
```bash
npm run api
```
Setelah dijalankan, akses dashboard di: **`http://localhost:3000`**

---

## 🧪 Menguji Fitur MVP (Step-by-Step)

Untuk memastikan seluruh pipeline berjalan sesuai desain MVP, ikuti langkah berikut:

### Langkah 1: Aktivasi Scraper
1. Buka browser ke `http://localhost:3000`.
2. Masukkan username TikTok yang **sedang LIVE** saat ini (contoh: `khabylame`).
3. Klik **"Mulai Analisa"**.
4. Cek terminal: Anda harus melihat log `[REALTIME]` setiap kali ada pesan chat masuk dari TikTok.

### Langkah 2: Verifikasi Real-time Analysis (5 Menit)
1. Biarkan aplikasi berjalan selama minimal 5 menit.
2. Backend akan memicu **Short-term Agent**.
3. Cek kartu **"⚡ Real-time (5m)"** di dashboard. Kartu tersebut akan terupdate dengan ringkasan sentimen chat terbaru.

### Langkah 3: Verifikasi Database & API
1. Anda bisa mengecek tabel `insights` di database MySQL untuk melihat data yang tersimpan secara permanen.
2. Atau coba akses endpoint API secara langsung:
   - `http://localhost:3000/api/insights?username=USERNAME_ANDA`

### Langkah 4: Testing Internal
Jika Anda ingin memastikan kode berjalan stabil, jalankan rangkaian test yang tersedia:
```bash
# Test Scraper
npx vitest src/internal/scraper/scraper.test.ts

# Test API
npx vitest src/cmd/api/api.test.ts

# Test Database Repository
npx vitest src/internal/repository/db.test.ts
```

---

## 🛠️ Tech Stack
- **Backend**: Node.js (TypeScript), Express.
- **AI**: Google Gemini 1.5 Flash.
- **Storage**: MySQL (Insights & Logs), Redis (Chat Buffer).
- **Connector**: `tiktok-live-connector`.
- **Testing**: Vitest, Supertest.

---

## 💡 Catatan Penting
- **TikTok Rate Limit**: Jika koneksi gagal, pastikan username tersebut memang sedang Live. TikTok terkadang membatasi koneksi jika terlalu sering melakukan request dalam waktu singkat.
- **Auto-Update**: Dashboard melakukan polling setiap 60 detik untuk memperbarui data tampilan.
