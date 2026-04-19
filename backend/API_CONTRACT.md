# 📜 API Contract & Documentation - Streamly MVP

Dokumentasi ini ditujukan untuk tim Front End sebagai panduan integrasi dengan Backend Streamly.

## 🟢 Base URL
`http://localhost:3000/api`

---

## 🔐 1. Login / Start Scraper
Digunakan untuk mendaftarkan username TikTok yang ingin dipantau. Jika scraper belum berjalan untuk user tersebut, backend akan otomatis menyalakannya.

- **Endpoint:** `/login`
- **Method:** `POST`
- **Content-Type:** `application/json`

### Request Body:
```json
{
  "username": "khabylame"
}
```

### Response (Success - 200 OK):
```json
{
  "status": "success",
  "message": "Scraper started",
  "username": "khabylame"
}
```

---

## 📊 2. Get All Insights
Mengambil ringkasan terbaru untuk semua kategori (5m, 20m, 45m) milik satu username tertentu.

- **Endpoint:** `/insights`
- **Method:** `GET`
- **Query Parameters:**
  - `username` (Required): Username TikTok tanpa '@'.

### Example Request:
`GET /api/insights?username=khabylame`

### Response (Success - 200 OK):
```json
{
  "status": "success",
  "data": {
    "5m": {
      "id": 1,
      "username": "khabylame",
      "batch_type": "5m",
      "content": "Analisis singkat: Penonton sangat antusias dengan fitur baru...",
      "message_count": 42,
      "created_at": "2026-04-19T10:00:00.000Z"
    },
    "20m": {
      "id": 2,
      "username": "khabylame",
      "batch_type": "20m",
      "content": "Tren: Pembahasan mulai bergeser ke arah...",
      "message_count": 150,
      "created_at": "2026-04-19T10:15:00.000Z"
    },
    "45m": null
  }
}
```
*Note: Jika data kategori tertentu belum ada (misal aplikasi baru berjalan 10 menit, maka 45m akan bernilai `null`).*

---

## 🎯 3. Get Specific Insight Type
Mengambil ringkasan terbaru hanya untuk satu kategori tertentu.

- **Endpoint:** `/insights`
- **Method:** `GET`
- **Query Parameters:**
  - `username` (Required): Username TikTok.
  - `type` (Required): `5m`, `20m`, atau `45m`.

### Example Request:
`GET /api/insights?username=khabylame&type=5m`

### Response (Success - 200 OK):
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "username": "khabylame",
    "batch_type": "5m",
    "content": "Hasil analisis 5 menit terakhir...",
    "message_count": 42,
    "created_at": "2026-04-19T10:00:00.000Z"
  }
}
```

---

## 🧩 Data Schema (The Contract)

Tim FE harus mengikuti kontrak data berikut saat melakukan *mapping* di UI:

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `Number` | Unique ID dari database. |
| `username` | `String` | Username TikTok target (tanpa @). |
| `batch_type` | `String` | Enum: `5m`, `20m`, `45m`. |
| `content` | `String` | Hasil analisa AI (Bisa berisi format Markdown). |
| `message_count` | `Number` | Jumlah pesan yang dianalisis oleh AI. |
| `created_at` | `String (ISO)` | Timestamp saat data dibuat. |

---

## ⚠️ Error Handling Standard

Setiap error dari backend akan selalu mengembalikan struktur berikut:

```json
{
  "status": "error",
  "message": "Deskripsi error dalam bahasa Inggris/Indonesia"
}
```

- **400 Bad Request**: Parameter `username` tidak dikirim.
- **500 Internal Server Error**: Masalah koneksi database atau API AI mati.

---

## 💡 Frontend Implementation Tips
1. **Markdown Rendering**: Data `content` sering mengandung bullet points atau bold. Gunakan library seperti `react-markdown` untuk merender teks ini.
2. **Polling**: Disarankan melakukan `GET /insights` setiap 60 detik untuk memperbarui data di dashboard tanpa refresh halaman.
3. **CORS**: Backend sudah mengizinkan semua origin (`*`). FE bisa langsung memanggil API dari `localhost` manapun.
