# ✦ Folio — Novel & Cerita Studio

Aplikasi menulis novel dan cerita dengan integrasi **AI Editor Gemini** — dibangun dengan Node.js, Express, dan vanilla JS/CSS murni.

---

## 📁 Struktur Proyek

```
folio-app/
├── server.js              # Express server + Gemini proxy + export API
├── package.json
├── .env.example           # Template environment variables
├── .gitignore
└── public/
    ├── index.html         # HTML utama (entry point)
    ├── css/
    │   └── style.css      # Seluruh styling (CSS variables, layout, komponen)
    └── js/
        ├── state.js       # Data store + localStorage persistence
        ├── ai.js          # Gemini AI integration
        ├── chapters.js    # Bab Final page (render, CRUD)
        ├── book.js        # Susun Buku page (stats, export)
        └── app.js         # Main controller (routing, draft, settings)
```

---

## 🚀 Cara Menjalankan

### 1. Install dependencies

```bash
cd folio-app
npm install
```

### 2. Konfigurasi environment (opsional)

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=3000

# Opsional: isi jika ingin API key disimpan di server
# (jika dikosongkan, user input key sendiri di Settings app)
GEMINI_API_KEY=your_key_here
```

### 3. Jalankan server

```bash
# Production
npm start

# Development (auto-restart dengan nodemon)
npm run dev
```

### 4. Buka di browser

```
http://localhost:3000
```

---

## 🔑 Mendapatkan Gemini API Key

1. Buka [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Klik **"Create API Key"**
3. Copy key — **gratis** untuk penggunaan personal

Ada dua cara menyimpan key:

| Cara | Keterangan |
|------|-----------|
| **Server** (`.env`) | Lebih aman, user tidak perlu input key sendiri |
| **Client** (Settings di app) | Praktis, tersimpan di localStorage browser |

---

## ✨ Fitur

| Fitur | Keterangan |
|-------|-----------|
| **Draft Editor** | Menulis dengan toolbar format, pilih/buat draft per bab |
| **AI Editor** | 6 aksi: Koreksi, Perbaiki Gaya, Saran Diksi, Lanjutkan, Ringkas, Dramatisir |
| **Bab Final** | Kelola bab yang selesai: expand, edit, ubah status, hapus |
| **Susun Buku** | Preview cover, statistik (bab/kata/halaman), urutan bab, ekspor |
| **Ekspor TXT** | Download novel sebagai file `.txt` via server |
| **Salin Clipboard** | Copy seluruh naskah ke clipboard |
| **Persistence** | Data tersimpan di `localStorage` otomatis |

---

## 🎨 Kustomisasi Tampilan

Semua warna dan font ada di **`public/css/style.css`**, blok `:root`:

```css
:root {
  --ink:         #1a1108;   /* Background gelap (topbar, tombol) */
  --gold:        #c9922a;   /* Aksen utama */
  --parchment:   #fdf6ec;   /* Background terang */
  /* ... lihat style.css untuk lengkapnya */
}
```

---

## 🛠 Tech Stack

- **Backend**: Node.js, Express
- **Frontend**: Vanilla JS (ES6 modules pattern), CSS3 Custom Properties
- **AI**: Google Gemini 2.0 Flash via REST API
- **Storage**: `localStorage` (client-side persistence)
- **Fonts**: Google Fonts — Playfair Display + Lora
