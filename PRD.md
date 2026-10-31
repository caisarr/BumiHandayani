# Product Requirements Document (PRD)

# Website Kopi Bumi Handayani

**Versi:** 1.0  
**Status:** Draft  
**Platform:** Website Responsive (Desktop, Tablet, Mobile)

---

# 1. Project Overview

## Nama Produk
Kopi Bumi Handayani

## Tujuan
Website ini bertujuan sebagai media informasi, promosi, dan pemasaran Kopi Bumi Handayani dengan menyediakan informasi mengenai produk kopi, lokasi kebun, cerita asal-usul kopi, profil petani, serta mempermudah pelanggan menghubungi penjual melalui WhatsApp.

Website memiliki fungsi utama sebagai:
- Company Profile
- Product Catalog
- Coffee Information Portal
- Customer Engagement Platform

---

# 2. Objectives

Website harus mampu:
- Memperkenalkan Kopi Bumi Handayani
- Menampilkan seluruh produk kopi
- Menampilkan persebaran lokasi kebun
- Mengenalkan petani kopi
- Menampilkan cerita dan sejarah kopi
- Memudahkan komunikasi dengan penjual
- Memberikan pengalaman pengguna yang modern dan sederhana

---

# 3. Target Users

## Guest
Pengunjung tanpa login dapat:
- Melihat halaman utama
- Melihat katalog kopi
- Melihat detail produk
- Melihat lokasi kebun
- Membaca cerita kopi
- Melihat profil petani
- Menghubungi penjual melalui WhatsApp

## Customer
Setelah login dapat:
- Menyimpan produk favorit
- Melihat riwayat kunjungan
- Mengubah profil

## Admin
Admin memiliki akses untuk:
- Mengelola Produk
- Mengelola Petani
- Mengelola Cerita
- Mengelola Lokasi Kebun
- Mengelola User

---

# 4. Sitemap

```
Home
├── Beranda (/)
├── Produk (/products)
│     ├── Daftar Produk
│     ├── Cari Produk
│     ├── Filter Produk
│     └── Detail Produk (/products/[id])
├── Peta Sebaran (/peta)
│     ├── Marker Kebun
│     ├── Detail Lokasi
│     └── Filter Wilayah
├── Cerita Kopi (/cerita)
│     ├── Kisah Kelompok
│     ├── Asal Kopi
│     └── Proses Panen
├── Profil Petani (/petani)
│     ├── Daftar Petani
│     ├── Detail Petani (/petani/[id])
│     └── Kontak Petani
├── Favorit (/favorit)
├── Login (/login)
├── Profil (/profil)
└── Admin (/admin)
```

---

# 5. Design System

- **Tema**: Modern Coffee + Agriculture
- **Primary**: `#4E342E`
- **Secondary**: `#8D6E63`
- **Accent**: `#C49A6C`
- **Background**: `#F7F3EE`
- **Success**: `#2E7D32`
- **Typography**: Poppins & Inter
- **Border Radius**: `16px`
- **Button Style**: Rounded + Ripple Effect
- **Card**: Soft Shadow + Hover Scale `1.03`

