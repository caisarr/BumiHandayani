# Website Kopi Bumi Handayani

Website Company Profile, Katalog Produk, Portal Informasi Kopi, Peta Sebaran Kebun, dan Profil Petani untuk **Kopi Bumi Handayani** dengan arsitektur **Next.js (App Router)** pada `frontend/` dan **FastAPI + Supabase** pada `backend/`.

---

## 📂 Struktur Folder (Mengikuti Standar Arsitektur Monorepo)

```text
c:\akuntansi kopi web
├── backend/
│   ├── database.py          # Koneksi Supabase Client + Fallback Local Store otomatis
│   ├── main.py              # FastAPI Server (Products, Farmers, Locations, Stories, Auth, Favorites, Sellers)
│   ├── seed_data.py         # Data awal Kopi Bumi Handayani (8 Produk, 4 Petani, 5 Kebun, 3 Cerita, 3 Penjual)
│   ├── schema.sql           # Skema tabel PostgreSQL / Supabase sesuai Bagian 16 PRD
│   ├── requirements.txt     # Dependency Python FastAPI
│   ├── Dockerfile           # Konfigurasi Docker container
│   └── fly.toml             # Konfigurasi deployment Fly.io
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx       # Root Layout (Font Poppins & Inter, QueryProvider, AppStoreProvider, ClientLayout)
│   │   ├── globals.css      # Design System Kopi Bumi Handayani (#4E342E, #8D6E63, #C49A6C, #F7F3EE, #2E7D32)
│   │   ├── page.tsx         # Homepage (Hero, 6 Featured Coffee, 3 Cerita Kopi, Peta Ringkas)
│   │   ├── products/
│   │   │   ├── page.tsx     # Katalog Produk (4 Kolom Desktop, Filter Sidebar, Realtime Search, Sorting)
│   │   │   └── [id]/page.tsx# Detail Produk (4 Foto Gallery, Spesifikasi, Review, FAQ, WhatsApp & Favorit)
│   │   ├── peta/page.tsx    # Peta Sebaran Kebun (Google Maps, Marker Popup, Filter Kabupaten/Kecamatan/Desa)
│   │   ├── cerita/page.tsx  # Cerita Kopi (Kisah Kelompok, Asal Kopi, Timeline 6 Tahap Proses Panen)
│   │   ├── petani/
│   │   │   ├── page.tsx     # Daftar Petani Kopi
│   │   │   └── [id]/page.tsx# Detail Petani (Biografi, Lokasi Kebun, Produk, Kontak WhatsApp)
│   │   ├── favorit/page.tsx # Daftar Produk Favorit (Hapus Favorit & Hubungi Penjual)
│   │   ├── login/page.tsx   # Login, Register, Remember Me, Forgot Password & Google Login
│   │   ├── profil/page.tsx  # Profil Pengguna & Riwayat Kunjungan Produk
│   │   └── admin/page.tsx   # Dashboard Admin (CRUD Produk, Petani, Lokasi Kebun, Cerita, User)
│   │
│   ├── components/
│   │   ├── ClientLayout.tsx # Wrapper Layout dengan Navbar, Animasi Framer Motion, Footer & Floating WhatsApp
│   │   ├── Navbar.tsx       # Navigasi Responsif Desktop & Mobile
│   │   ├── Footer.tsx       # Footer Lengkap (Logo, Alamat, Email, WhatsApp, Instagram, Copyright)
│   │   ├── ProductCard.tsx  # Card Produk Kopi dengan Hover Scale 1.03 & Tombol Favorit
│   │   ├── WhatsAppFloating.tsx # Tombol Floating WhatsApp + Modal Pilih Penjual
│   │   └── QueryProvider.tsx# TanStack React Query Provider
│   │
│   └── lib/
│       ├── axios.ts         # Axios Client terhubung ke FastAPI Backend + Token Interceptor
│       ├── supabase.ts      # Supabase Client
│       ├── coffeeData.ts    # TypeScript Interfaces & Data Awal
│       └── useAppStore.tsx  # State Management & Sinkronisasi API
│
└── PRD.md                   # Dokumen Product Requirements Document (PRD)
```

---

## 🚀 Cara Menjalankan Proyek

### 1. Menjalankan Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
- Dokumentasi Swagger API otomatis tersedia di: `http://localhost:8000/docs`
- Jika file `.env` belum diisi `SUPABASE_URL` dan `SUPABASE_KEY`, backend otomatis berjalan menggunakan *Local Seed Data Store* sehingga seluruh endpoint API langsung berfungsi tanpa kendala.

### 2. Menjalankan Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
- Buka `http://localhost:3000` di browser.

