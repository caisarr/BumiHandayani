export interface Product {
  id: string;
  nama: string;
  harga: number;
  kategori: "Arabika" | "Robusta" | "Liberika" | string;
  berat: number;
  stok: number;
  origin: string;
  roast_level: "Light" | "Medium" | "Dark" | string;
  processing: string;
  deskripsi: string;
  foto: string[];
  rating: number;
  terjual?: number;
  featured?: boolean;
  farmer_id?: string;
  created_at?: string;
}

export interface Farmer {
  id: string;
  nama: string;
  foto: string;
  umur: number;
  luas_lahan: number;
  jenis_kopi: string;
  lokasi_kebun?: string;
  biografi: string;
  kontak: string;
}

export interface LocationItem {
  id: string;
  nama_kebun: string;
  latitude: number;
  longitude: number;
  desa: string;
  kecamatan: string;
  kabupaten: string;
  elevasi: number;
  jenis_kopi?: string;
  luas_kebun?: number;
  petani_nama?: string;
  deskripsi?: string;
  foto: string;
}

export interface StoryItem {
  id: string;
  judul: string;
  kategori: "Kisah Kelompok" | "Asal Kopi" | "Proses Panen" | string;
  ringkasan?: string;
  konten: string;
  thumbnail: string;
  daerah_asal?: string;
  varietas?: string;
  karakter_rasa?: string;
  urutan?: number;
}

export interface Seller {
  id: string;
  nama: string;
  role: string;
  whatsapp: string;
  area: string;
  jam_operasional: string;
  foto: string;
}

export interface UserProfile {
  id: string;
  nama: string;
  email: string;
  foto: string;
  no_hp: string;
  alamat: string;
  role: "guest" | "customer" | "admin";
}

export const DEFAULT_PRODUCTS: Product[] = [
  {
    "id": "b1000000-0000-0000-0000-000000000001",
    "nama": "Kopi Arabika Merapi Balerante — Roast Bean",
    "harga": 85000,
    "kategori": "Roast Bean",
    "berat": 250,
    "stok": 120,
    "origin": "Desa Balerante, Kemalang, Klaten (1.000–1.200 mdpl)",
    "roast_level": "Medium",
    "processing": "Full Washed",
    "deskripsi": "Biji kopi sangrai (roast bean) dan bubuk segar hasil petik merah 100% petani lereng vulkanik Gunung Merapi, Desa Balerante, Klaten. Memiliki aroma floral semerbak, acidity segar seimbang, sentuhan manis karamel dan gula aren alami dengan clean aftertaste yang lembut.",
    "foto": [
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
      "/hero.jpg"
    ],
    "rating": 4.9,
    "terjual": 380,
    "featured": true,
    "farmer_id": "f1000000-0000-0000-0000-000000000001",
    "created_at": "2026-03-01T10:00:00Z"
  },
  {
    "id": "b1000000-0000-0000-0000-000000000002",
    "nama": "Kopi Arabika Merapi Balerante — Green Bean",
    "harga": 125000,
    "kategori": "Green Bean",
    "berat": 1000,
    "stok": 500,
    "origin": "Desa Balerante, Kemalang, Klaten (1.000–1.200 mdpl)",
    "roast_level": "Mentah",
    "processing": "Full Washed / Dry Hull",
    "deskripsi": "Beras kopi mentah (green bean) kualitas Grade 1 hasil panen petik merah serentak petani lereng Merapi Desa Balerante. Biji tersortir rapi bebas cacat primer, kadar air stabil 11–12%, ideal untuk roastery artisan, kedai kopi, dan home roaster yang mendambakan karakter autentik vulkanik Merapi.",
    "foto": [
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80",
      "/intro.jpg"
    ],
    "rating": 4.9,
    "terjual": 540,
    "featured": true,
    "farmer_id": "f1000000-0000-0000-0000-000000000001",
    "created_at": "2026-03-01T10:00:00Z"
  }
];

export const DEFAULT_FARMERS: Farmer[] = [
  {
    id: "f1000000-0000-0000-0000-000000000001",
    nama: "Pak Suwandi",
    foto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    umur: 52,
    luas_lahan: 1.2,
    jenis_kopi: "Arabika Merapi",
    lokasi_kebun: "Blok P1 Desa Balerante, Kemalang, Klaten (1.071 mdpl)",
    biografi:
      "Pak Suwandi telah membudidayakan kopi Arabika di lereng vulkanik Gunung Merapi Desa Balerante selama lebih dari 20 tahun. Beliau adalah penggerak budidaya kopi konservasi tanah Andosol dan agroforestri di Kelompok Tani Bumi Handayani. Melalui petik merah selektif 100%, biji kopi dari kebunnya menghasilkan cita rasa manis gula aren, floral, dan clean aftertaste khas Merapi.",
    kontak: "6281227009988",
  },
  {
    id: "f1000000-0000-0000-0000-000000000002",
    nama: "Pak Pairan",
    foto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
    umur: 49,
    luas_lahan: 1.4,
    jenis_kopi: "Arabika Merapi",
    lokasi_kebun: "Blok P2 Desa Balerante, Kemalang, Klaten (1.059 mdpl)",
    biografi:
      "Pak Pairan mengelola lahan kopi produktif di blok P2 Desa Balerante dengan fokus pada pemeliharaan naungan pohon pelindung dan pemupukan organik ramah lingkungan. Ketelitian beliau dalam sortasi buah ceri merah dan penjemuran rumah UV memastikan kualitas beras kopi (Green Bean) Grade 1 dengan kadar air stabil 11–12%.",
    kontak: "6281234567802",
  },
  {
    id: "f1000000-0000-0000-0000-000000000003",
    nama: "Pak Triyono",
    foto: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=80",
    umur: 55,
    luas_lahan: 1.6,
    jenis_kopi: "Arabika & Robusta",
    lokasi_kebun: "Blok P3 Desa Balerante, Kemalang, Klaten (1.165 mdpl)",
    biografi:
      "Berada di ketinggian 1.165 mdpl lereng atas Desa Balerante, kebun Pak Triyono memiliki suhu malam yang dingin sehingga pematangan buah kopi berlangsung perlahan dan menghasilkan kepadatan biji tinggi. Beliau aktif mengembangkan proses pascapanen Full Washed dan Natural untuk menonjolkan karakter rasa karamel dan buah tropis.",
    kontak: "6281234567803",
  },
  {
    id: "f1000000-0000-0000-0000-000000000004",
    nama: "Pak Wardoyo",
    foto: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
    umur: 44,
    luas_lahan: 1.8,
    jenis_kopi: "Arabika Merapi",
    lokasi_kebun: "Blok P4 Desa Balerante, Kemalang, Klaten (1.164 mdpl)",
    biografi:
      "Petani inovatif di lereng Merapi Balerante yang menggabungkan teknik konservasi terasering dengan pengolahan pascapanen terstandar. Lahan seluas 1,8 hektar milik Pak Wardoyo menjadi salah satu kebun percontohan ketertelusuran asal-usul (traceability) Kelompok Petani Kopi Merapi Bumi Handayani.",
    kontak: "6281234567804",
  },
];

export const DEFAULT_LOCATIONS: LocationItem[] = [
  {
    "id": "c1000000-0000-0000-0000-000000000001",
    "nama_kebun": "Lahan Kopi P1 - Suwandi",
    "latitude": -7.588953,
    "longitude": 110.464341,
    "desa": "Balerante",
    "kecamatan": "Kemalang",
    "kabupaten": "Klaten",
    "elevasi": 1071,
    "jenis_kopi": "Arabika Merapi",
    "luas_kebun": 1.2,
    "petani_nama": "Pak Suwandi",
    "deskripsi": "Titik survei P1 milik Suwandi di Desa Balerante, Kemalang, Klaten (Elevasi 1071 mdpl). Lahan produktif tanaman kopi Arabika Merapi di lereng vulkanik Gunung Merapi.",
    "foto": "/intro.jpg"
  },
  {
    "id": "c1000000-0000-0000-0000-000000000002",
    "nama_kebun": "Lahan Kopi P2 - Pairan",
    "latitude": -7.588902,
    "longitude": 110.463999,
    "desa": "Balerante",
    "kecamatan": "Kemalang",
    "kabupaten": "Klaten",
    "elevasi": 1059,
    "jenis_kopi": "Arabika Merapi",
    "luas_kebun": 1.4,
    "petani_nama": "Pak Pairan",
    "deskripsi": "Titik survei P2 milik Pairan di Desa Balerante, Kemalang, Klaten (Elevasi 1059 mdpl). Lahan produktif tanaman kopi Arabika Merapi di lereng vulkanik Gunung Merapi.",
    "foto": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "c1000000-0000-0000-0000-000000000003",
    "nama_kebun": "Lahan Kopi P3 - Triyono",
    "latitude": -7.583265,
    "longitude": 110.458849,
    "desa": "Balerante",
    "kecamatan": "Kemalang",
    "kabupaten": "Klaten",
    "elevasi": 1165,
    "jenis_kopi": "Arabika Merapi",
    "luas_kebun": 1.6,
    "petani_nama": "Pak Triyono",
    "deskripsi": "Titik survei P3 milik Triyono di Desa Balerante, Kemalang, Klaten (Elevasi 1165 mdpl). Lahan produktif tanaman kopi Arabika Merapi di lereng vulkanik Gunung Merapi.",
    "foto": "/hero.jpg"
  },
  {
    "id": "c1000000-0000-0000-0000-000000000004",
    "nama_kebun": "Lahan Kopi P4 - Wardoyo",
    "latitude": -7.58347,
    "longitude": 110.458457,
    "desa": "Balerante",
    "kecamatan": "Kemalang",
    "kabupaten": "Klaten",
    "elevasi": 1164,
    "jenis_kopi": "Arabika Merapi",
    "luas_kebun": 1.8,
    "petani_nama": "Pak Wardoyo",
    "deskripsi": "Titik survei P4 milik Wardoyo di Desa Balerante, Kemalang, Klaten (Elevasi 1164 mdpl). Lahan produktif tanaman kopi Arabika Merapi di lereng vulkanik Gunung Merapi.",
    "foto": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "c1000000-0000-0000-0000-000000000005",
    "nama_kebun": "Lahan Kopi P5 - Marto",
    "latitude": -7.582552,
    "longitude": 110.458209,
    "desa": "Balerante",
    "kecamatan": "Kemalang",
    "kabupaten": "Klaten",
    "elevasi": 1175,
    "jenis_kopi": "Arabika Merapi",
    "luas_kebun": 1.0,
    "petani_nama": "Pak Marto",
    "deskripsi": "Titik survei P5 milik Marto di Desa Balerante, Kemalang, Klaten (Elevasi 1175 mdpl). Lahan produktif tanaman kopi Arabika Merapi di lereng vulkanik Gunung Merapi.",
    "foto": "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "c1000000-0000-0000-0000-000000000006",
    "nama_kebun": "Lahan Kopi P6 - Tarmo",
    "latitude": -7.586583,
    "longitude": 110.461788,
    "desa": "Balerante",
    "kecamatan": "Kemalang",
    "kabupaten": "Klaten",
    "elevasi": 1100,
    "jenis_kopi": "Arabika Merapi",
    "luas_kebun": 1.2,
    "petani_nama": "Pak Tarmo",
    "deskripsi": "Titik survei P6 milik Tarmo di Desa Balerante, Kemalang, Klaten (Elevasi 1100 mdpl). Lahan produktif tanaman kopi Arabika Merapi di lereng vulkanik Gunung Merapi.",
    "foto": "https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "c1000000-0000-0000-0000-000000000007",
    "nama_kebun": "Lahan Kopi P7 - Jainu",
    "latitude": -7.588651,
    "longitude": 110.462812,
    "desa": "Balerante",
    "kecamatan": "Kemalang",
    "kabupaten": "Klaten",
    "elevasi": 1069,
    "jenis_kopi": "Arabika Merapi",
    "luas_kebun": 1.4,
    "petani_nama": "Pak Jainu",
    "deskripsi": "Titik survei P7 milik Jainu di Desa Balerante, Kemalang, Klaten (Elevasi 1069 mdpl). Lahan produktif tanaman kopi Arabika Merapi di lereng vulkanik Gunung Merapi.",
    "foto": "/intro.jpg"
  },
  {
    "id": "c1000000-0000-0000-0000-000000000008",
    "nama_kebun": "Lahan Kopi P8 - Kliwadi",
    "latitude": -7.590542,
    "longitude": 110.463223,
    "desa": "Balerante",
    "kecamatan": "Kemalang",
    "kabupaten": "Klaten",
    "elevasi": 1053,
    "jenis_kopi": "Arabika Merapi",
    "luas_kebun": 1.6,
    "petani_nama": "Pak Kliwadi",
    "deskripsi": "Titik survei P8 milik Kliwadi di Desa Balerante, Kemalang, Klaten (Elevasi 1053 mdpl). Lahan produktif tanaman kopi Arabika Merapi di lereng vulkanik Gunung Merapi.",
    "foto": "https://images.unsplash.com/photo-1524350876685-274059332603?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "c1000000-0000-0000-0000-000000000009",
    "nama_kebun": "Lahan Kopi P9 - Yitno",
    "latitude": -7.592024,
    "longitude": 110.464634,
    "desa": "Balerante",
    "kecamatan": "Kemalang",
    "kabupaten": "Klaten",
    "elevasi": 1026,
    "jenis_kopi": "Arabika Merapi",
    "luas_kebun": 1.8,
    "petani_nama": "Pak Yitno",
    "deskripsi": "Titik survei P9 milik Yitno di Desa Balerante, Kemalang, Klaten (Elevasi 1026 mdpl). Lahan produktif tanaman kopi Arabika Merapi di lereng vulkanik Gunung Merapi.",
    "foto": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "c1000000-0000-0000-0000-000000000010",
    "nama_kebun": "Lahan Kopi P10 - Yono",
    "latitude": -7.592773,
    "longitude": 110.463526,
    "desa": "Balerante",
    "kecamatan": "Kemalang",
    "kabupaten": "Klaten",
    "elevasi": 1018,
    "jenis_kopi": "Arabika Merapi",
    "luas_kebun": 1.0,
    "petani_nama": "Pak Yono",
    "deskripsi": "Titik survei P10 milik Yono di Desa Balerante, Kemalang, Klaten (Elevasi 1018 mdpl). Lahan produktif tanaman kopi Arabika Merapi di lereng vulkanik Gunung Merapi.",
    "foto": "/hero.jpg"
  },
  {
    "id": "c1000000-0000-0000-0000-000000000011",
    "nama_kebun": "Lahan Kopi P11 - Darno",
    "latitude": -7.590004,
    "longitude": 110.461367,
    "desa": "Balerante",
    "kecamatan": "Kemalang",
    "kabupaten": "Klaten",
    "elevasi": 1058,
    "jenis_kopi": "Arabika Merapi",
    "luas_kebun": 1.2,
    "petani_nama": "Pak Darno",
    "deskripsi": "Titik survei P11 milik Darno di Desa Balerante, Kemalang, Klaten (Elevasi 1058 mdpl). Lahan produktif tanaman kopi Arabika Merapi di lereng vulkanik Gunung Merapi.",
    "foto": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80"
  }
];

export const DEFAULT_STORIES: StoryItem[] = [
  {
    id: "d1000000-0000-0000-0000-000000000001",
    judul: "Bangkitnya Petani Kopi dari Perbukitan Seribu Batu",
    kategori: "Kisah Kelompok",
    ringkasan:
      "Perjalanan Kelompok Tani Kopi Bumi Handayani mengubah lahan kritis berbatu menjadi kebun kopi agroforestri yang menghidupi ratusan keluarga desa.",
    konten:
      "Pada awal tahun 2012, sekelompok petani di lereng Patuk dan Ponjong berkumpul dengan satu mimpi sederhana: membuktikan bahwa tanah Gunungkidul—yang dikenal sebagai Bumi Handayani—mampu melahirkan kopi berkualitas tinggi. Berawal dari 15 petani dengan bibit swadaya yang ditanam di sela-sela pohon jati dan mahoni, kini Kelompok Tani Kopi Bumi Handayani telah berkembang merangkul lebih dari 120 kepala keluarga di 5 kecamatan. Melalui pelatihan petik merah, pembangunan rumah jemur kolektif, dan sistem pembelian harga adil (fair trade), para petani kini tidak lagi menjual biji kopi mentah ke tengkulak dengan harga murah, melainkan menghasilkan biji kopi sangrai yang dinikmati pecinta kopi di seluruh Indonesia.",
    thumbnail:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80",
    daerah_asal: "Patuk, Ponjong, Gedangsari - Gunungkidul",
    varietas: "Komunitas Tani Agroforestri",
    karakter_rasa: "Kemandirian, Gotong Royong & Konservasi Alam",
    urutan: 1,
  },
  {
    id: "d1000000-0000-0000-0000-000000000002",
    judul: "Terroir Unik Vulkanik Purba & Karst Gunungsewu",
    kategori: "Asal Kopi",
    ringkasan:
      "Perpaduan tanah vulkanik tua Nglanggeran dan batuan kapur karst Gunungsewu menciptakan profil rasa kopi yang manis, kaya mineral, dan beraroma rempah.",
    konten:
      "Keistimewaan Kopi Bumi Handayani terletak pada kondisi geologisnya yang langka. Di sisi utara (Patuk, Gedangsari, Ngawen), pohon kopi tumbuh di atas tanah vulkanik purba berusia jutaan tahun dengan ketinggian 650–1.050 mdpl. Sementara di sisi tengah dan selatan (Ponjong, Playen), akar tanaman kopi menembus celah batuan kapur karst yang kaya kalsium dan mineral alami. Angin musim kemarau yang kering namun dingin di malam hari memperlambat pematangan buah ceri kopi, sehingga kandungan gula alami di dalam biji menjadi sangat padat. Inilah yang membuat Kopi Bumi Handayani memiliki body yang bulat (creamy), keasaman yang bersahabat, serta notes gula aren, coklat, dan nangka tropis.",
    thumbnail:
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
    daerah_asal: "Zona Pegunungan Utara & Karst Gunungkidul (600 - 1.050 mdpl)",
    varietas: "Arabika Lini S-795, Kartika, Robusta BP-42, Liberika Nangka",
    karakter_rasa:
      "Dark Chocolate, Gula Aren, Roasted Nut, Citrus Halus & Jackfruit",
    urutan: 2,
  },
  {
    id: "d1000000-0000-0000-0000-000000000003",
    judul: "Standar Emas 6 Tahap: Dari Pohon Hingga Cangkir Anda",
    kategori: "Proses Panen",
    ringkasan:
      "Setiap butir kopi melewati 6 tahapan kontrol kualitas ketat mulai dari petik merah 100% di kebun hingga pengemasan katup satu arah.",
    konten:
      "Kualitas rasa di dalam cangkir ditentukan oleh disiplin pasca-panen. Di Kopi Bumi Handayani, setiap batch panen dicatat kode lokasinya (single origin traceability) dan diproses melalui 6 tahapan baku: (1) Panen Petik Merah Selektif pada pagi hari, (2) Sortasi Rimbang Air & Manual untuk memisahkan buah mengapung, (3) Fermentasi Terkontrol sesuai karakter proses (Natural, Honey, Washed, atau Wine), (4) Pengeringan Rumah Kaca UV hingga kadar air stabil di angka 11-12%, (5) Roasting Presisi menggunakan mesin artisan berprofil suhu digital, dan (6) Packaging Higienis menggunakan kemasan one-way degassing valve agar kesegaran aroma terjaga maksimal.",
    thumbnail:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
    daerah_asal: "Rumah Produksi Sentral Bumi Handayani",
    varietas: "Natural, Honey, Full Washed & Wine Process",
    karakter_rasa: "Clean Cup, Konsisten & Fresh Roasted",
    urutan: 3,
  },
];

export const DEFAULT_SELLERS: Seller[] = [
  {
    id: "seller-1",
    nama: "Admin Utama Kopi Bumi Handayani",
    role: "Grosir, Retail & Kemitraan Kafe",
    whatsapp: "6281227009988",
    area: "Desa Balerante, Klaten & Pengiriman Seluruh Indonesia",
    jam_operasional: "08.00 - 21.00 WIB",
    foto: "/logo-kbh.jpg",
  },
  {
    id: "seller-2",
    nama: "Pak Suwandi (Koordinator Kebun Balerante)",
    role: "Pemesanan Langsung Kebun & Green Bean",
    whatsapp: "6281234567801",
    area: "Desa Balerante, Kemalang, Klaten",
    jam_operasional: "07.00 - 19.00 WIB",
    foto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "seller-3",
    nama: "Galeri Roastbean Bumi Handayani",
    role: "Paket Souvenir, Bubuk & Biji Sangrai",
    whatsapp: "6281234567802",
    area: "Balerante, Klaten & Yogyakarta",
    jam_operasional: "08.00 - 20.00 WIB",
    foto: "/logo-kbh.jpg",
  },
];

export const HARVEST_TIMELINE = [
  {
    step: 1,
    title: "Panen",
    subtitle: "Petik Merah Selektif 100%",
    desc: "Pemetikan buah ceri kopi matang sempurna berwarna merah cerah secara manual di pagi hari untuk menjamin kadar gula alami tertinggi.",
  },
  {
    step: 2,
    title: "Sortasi",
    subtitle: "Rimbang Air & Seleksi Biji",
    desc: "Pemisahan buah kopi berkualitas unggul dari buah mengapung, ranting, atau biji berlubang sebelum masuk ke tahap pengupasan kulit.",
  },
  {
    step: 3,
    title: "Fermentasi",
    subtitle: "Pengembangan Karakter Rasa",
    desc: "Proses fermentasi terukur (12–36 jam atau anaerobik) untuk membentuk kompleksitas aroma buah, floral, dan rempah khas Bumi Handayani.",
  },
  {
    step: 4,
    title: "Pengeringan",
    subtitle: "Jemur Para-Para Rumah UV",
    desc: "Penjemuran perlahan di atas meja jemur (raised bed) beratap UV hingga kadar air biji kopi mencapai standar ideal 11% – 12%.",
  },
  {
    step: 5,
    title: "Roasting",
    subtitle: "Sangrai Artisan Presisi",
    desc: "Penyangraian menggunakan mesin roaster berprofil suhu terukur (Light, Medium, Dark) untuk mengeluarkan potensi terbaik setiap varietas.",
  },
  {
    step: 6,
    title: "Packaging",
    subtitle: "Kemasan Katup Satu Arah",
    desc: "Pengemasan kedap udara dengan fitur One-Way Degassing Valve dan kode tanggal sangrai agar kesegaran kopi terjaga hingga ke tangan Anda.",
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}


export interface HomeSectionItem {
  id: "hero" | "intro" | "products" | "split_banner" | "stories";
  label: string;
  enabled: boolean;
}

export interface HeroSlideItem {
  id: string;
  tab: string;
  subtitle: string;
  title: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface IntroCardItem {
  title: string;
  subtitle: string;
  image: string;
  href: string;
}

export interface SiteLayoutConfig {
  themePreset: "merapi_olive" | "espresso_classic" | "terracotta_senja";
  announcement: {
    enabled: boolean;
    text: string;
    linkText: string;
    linkHref: string;
  };
  header: {
    brandTitle: string;
    brandSubtitle: string;
    logoUrl: string;
    showWaButton: boolean;
    waButtonText: string;
  };
  homeSections: HomeSectionItem[];
  hero: {
    layoutStyle: "slideshow" | "single_center" | "split";
    slides: HeroSlideItem[];
  };
  intro: {
    badge: string;
    title: string;
    description: string;
    showCards: boolean;
    cards: IntroCardItem[];
  };
  productShowcase: {
    badge: string;
    title: string;
    maxItems: number;
    mobileColumns: 1 | 2;
    desktopColumns: 2 | 3 | 4;
  };
  splitBanner: {
    leftBadge: string;
    leftTitle: string;
    leftImage: string;
    leftCtaText: string;
    leftCtaHref: string;
    rightBadge: string;
    rightTitle: string;
    rightImage: string;
    rightCtaText: string;
    rightCtaHref: string;
  };
  footer: {
    description: string;
    address: string;
    email: string;
    copyrightText: string;
  };
  whatsappDefaultMessage: string;
  updatedAt?: number;
}

export const DEFAULT_SITE_SETTINGS: SiteLayoutConfig = {
  themePreset: "merapi_olive",
  announcement: {
    enabled: false,
    text: "Panen Raya Kopi Lereng Merapi 2026 — Roastbean Segar Siap Kirim!",
    linkText: "Lihat Katalog",
    linkHref: "/products",
  },
  header: {
    brandTitle: "KOPI BUMI HANDAYANI",
    brandSubtitle: "Desa Balerante • Merapi",
    logoUrl: "/logo-kbh.jpg",
    showWaButton: true,
    waButtonText: "Order WA",
  },
  homeSections: [
    { id: "hero", label: "Hero Banner Utama", enabled: true },
    { id: "intro", label: "Manifesto & 3 Kartu Pintasan", enabled: true },
    { id: "products", label: "Etalase Katalog Kopi", enabled: true },
    { id: "split_banner", label: "Banner Cerita & Peta Kebun", enabled: true },
    { id: "stories", label: "Cerita & Jurnal Kopi", enabled: true },
  ],
  hero: {
    layoutStyle: "slideshow",
    slides: [
      {
        id: "01",
        tab: "OUR WHY",
        subtitle: "KELOMPOK PETANI KOPI BUMI HANDAYANI",
        title: "DARI KAMI, UNTUK INDONESIA.",
        image: "/hero.jpg",
        ctaLabel: "Belanja Kopi",
        ctaHref: "/products",
      },
      {
        id: "02",
        tab: "SINGLE ORIGIN",
        subtitle: "100% PETIK CERI MERAH • LERENG MERAPI & HANDAYANI",
        title: "FRESH ROASTED DAILY.",
        image: "/intro.jpg",
        ctaLabel: "Lihat Katalog",
        ctaHref: "/products",
      },
      {
        id: "03",
        tab: "OUR STORY",
        subtitle: "DESA BALERANTE & LERENG GUNUNG MERAPI",
        title: "KISAH KELOMPOK TANI.",
        image:
          "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1600&q=80",
        ctaLabel: "Baca Cerita Kopi",
        ctaHref: "/cerita",
      },
    ],
  },
  intro: {
    badge: "KELOMPOK PETANI KOPI MERAPI BUMI HANDAYANI • BALERANTE",
    title: "Kami Berfokus pada Kedua Ujung Spektrum Kopi.",
    description:
      "Dari kebun vulkanik lereng Gunung Merapi & perbukitan Bumi Handayani hingga meja seduh Anda — dipetik merah 100% dan disangrai dengan presisi.",
    showCards: true,
    cards: [
      {
        title: "SINGLE ORIGIN MERAPI",
        subtitle: "Eksplorasi Katalog Kopi",
        image: "/hero.jpg",
        href: "/products",
      },
      {
        title: "PROSES & CERITA KOPI",
        subtitle: "Kisah Kelompok Tani Balerante",
        image: "/intro.jpg",
        href: "/cerita",
      },
      {
        title: "PETA SEBARAN KEBUN",
        subtitle: "Lacak Jejak Kebun & Petani",
        image:
          "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80",
        href: "/peta",
      },
    ],
  },
  productShowcase: {
    badge: "PRODUK KELOMPOK TANI",
    title: "Pilihan Produk Kopi Balerante",
    maxItems: 2,
    mobileColumns: 1,
    desktopColumns: 2,
  },
  splitBanner: {
    leftBadge: "DARI LERENG MERAPI",
    leftTitle: "Cerita & Proses Panen",
    leftImage:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80",
    leftCtaText: "Baca Cerita Kopi",
    leftCtaHref: "/cerita",
    rightBadge: "DESA BALERANTE, KLATEN",
    rightTitle: "Peta Sebaran Kebun",
    rightImage:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
    rightCtaText: "Buka Peta Kebun",
    rightCtaHref: "/peta",
  },
  footer: {
    description:
      "Biji kopi sangrai (roastbean) dan bubuk segar hasil petik merah petani lereng vulkanik Gunung Merapi, Desa Balerante, Kec. Kemalang, Kab. Klaten.",
    address: "Desa Balerante, Kec. Kemalang, Kab. Klaten, Jawa Tengah",
    email: "kopibumihandayani.com",
    copyrightText: "Kopi Merapi Bumi Handayani • Desa Balerante.",
  },
  whatsappDefaultMessage:
    "Halo Kelompok Petani Kopi Merapi Bumi Handayani Balerante, saya tertarik memesan kopi.",
};

export interface PartnerLogoItem {
  id: string;
  name: string;
  shortName: string;
  role: string;
  src: string;
}

export const PARTNER_LOGOS: PartnerLogoItem[] = [
  {
    id: "cerita-balerante",
    name: "Cerita Balerante",
    shortName: "Cerita Balerante",
    role: "Tim Mahasiswa Berdampak UNNES",
    src: "/logos/logo-cerita-balerante.png",
  },
  {
    id: "klaten",
    name: "Pemerintah Kabupaten Klaten",
    shortName: "Kab. Klaten",
    role: "Pemerintah Daerah Balerante",
    src: "/logos/logo-klaten.png",
  },
  {
    id: "unnes",
    name: "Universitas Negeri Semarang",
    shortName: "UNNES",
    role: "Tim Pengabdian Masyarakat",
    src: "/logos/logo-unnes.png",
  },
  {
    id: "bima",
    name: "BIMA Kemendikbudristek",
    shortName: "BiMA",
    role: "Basis Informasi Riset & Pengabdian",
    src: "/logos/logo-bima.png",
  },
  {
    id: "kampus-merdeka",
    name: "Kampus Merdeka",
    shortName: "Mahasiswa Berdampak",
    role: "Kemendikbudristek RI",
    src: "/logos/logo-kampus-merdeka.png",
  },
];
