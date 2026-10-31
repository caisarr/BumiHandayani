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
    id: "b1000000-0000-0000-0000-000000000001",
    nama: "Arabika Nglanggeran Gold Reserve",
    harga: 95000,
    kategori: "Arabika",
    berat: 250,
    stok: 45,
    origin: "Nglanggeran, Patuk, Gunungkidul",
    roast_level: "Medium",
    processing: "Full Washed",
    deskripsi:
      "Arabika pilihan dari lereng Gunung Api Purba Nglanggeran yang ditanam pada ketinggian 850-1.050 mdpl. Dipetik merah 100% dan diolah dengan metode Full Washed menggunakan mata air pegunungan alami. Menghadirkan keasaman buah sitrus yang segar, dipadukan manisnya gula merah dan aftertaste coklat hitam yang bersih.",
    foto: [
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
    ],
    rating: 4.9,
    terjual: 312,
    featured: true,
    farmer_id: "f1000000-0000-0000-0000-000000000001",
    created_at: "2026-02-15T10:00:00Z",
  },
  {
    id: "b1000000-0000-0000-0000-000000000002",
    nama: "Robusta Karst Handayani Fine",
    harga: 68000,
    kategori: "Robusta",
    berat: 250,
    stok: 80,
    origin: "Ponjong, Gunungkidul",
    roast_level: "Medium",
    processing: "Natural",
    deskripsi:
      "Biji kopi Fine Robusta yang tumbuh di tanah mineral karst Gunungkidul. Dikeringkan secara alami di atas para-para (raised bed) selama 21 hari untuk menghasilkan karakter rasa bold, body penuh, aroma dark chocolate, roasted hazelnut, serta manis karamel yang panjang.",
    foto: [
      "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
    ],
    rating: 4.8,
    terjual: 420,
    featured: true,
    farmer_id: "f1000000-0000-0000-0000-000000000003",
    created_at: "2026-02-18T10:00:00Z",
  },
  {
    id: "b1000000-0000-0000-0000-000000000003",
    nama: "Liberika Nangka Gedangsari Exotic",
    harga: 110000,
    kategori: "Liberika",
    berat: 250,
    stok: 28,
    origin: "Gedangsari, Gunungkidul",
    roast_level: "Light",
    processing: "Honey",
    deskripsi:
      "Varian kopi langka Liberika dengan karakter aroma buah nangka matang (jackfruit) yang memikat sejak seduhan pertama. Diproses menggunakan metode Yellow Honey oleh petani muda Gedangsari, memberikan sensasi rasa manis tropis, rempah cengkeh halus, dan keasaman rendah.",
    foto: [
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80",
    ],
    rating: 4.9,
    terjual: 195,
    featured: true,
    farmer_id: "f1000000-0000-0000-0000-000000000004",
    created_at: "2026-02-20T10:00:00Z",
  },
  {
    id: "b1000000-0000-0000-0000-000000000004",
    nama: "Arabika Hargodumilah Sweet Honey",
    harga: 98000,
    kategori: "Arabika",
    berat: 250,
    stok: 36,
    origin: "Hargodumilah, Patuk, Gunungkidul",
    roast_level: "Light",
    processing: "Honey",
    deskripsi:
      "Hasil olahan Kelompok Wanita Tani (KWT) Sari Kopi Handayani dengan metode Red Honey. Lapisan mucilage buah kopi dipertahankan saat penjemuran sehingga menghasilkan rasa manis madu hutan, floral melati, dan tekstur yang sangat silky.",
    foto: [
      "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
    ],
    rating: 4.8,
    terjual: 254,
    featured: true,
    farmer_id: "f1000000-0000-0000-0000-000000000002",
    created_at: "2026-02-22T10:00:00Z",
  },
  {
    id: "b1000000-0000-0000-0000-000000000005",
    nama: "Robusta Gunung Gambar Dark Roast",
    harga: 62000,
    kategori: "Robusta",
    berat: 250,
    stok: 64,
    origin: "Ngawen, Gunungkidul",
    roast_level: "Dark",
    processing: "Full Washed",
    deskripsi:
      "Robusta dari kawasan hutan bersejarah Gunung Gambar Ngawen yang disangrai pada level Dark Roast presisi. Sangat cocok untuk pecinta Kopi Tubruk tradisional maupun bahan dasar Es Kopi Susu Gula Aren dengan tendangan kafein yang mantap.",
    foto: [
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
    ],
    rating: 4.7,
    terjual: 380,
    featured: true,
    farmer_id: "f1000000-0000-0000-0000-000000000003",
    created_at: "2026-02-25T10:00:00Z",
  },
  {
    id: "b1000000-0000-0000-0000-000000000006",
    nama: "House Blend Bumi Handayani Signature",
    harga: 85000,
    kategori: "Arabika",
    berat: 250,
    stok: 50,
    origin: "Patuk & Ponjong, Gunungkidul",
    roast_level: "Medium",
    processing: "Natural & Washed",
    deskripsi:
      "Perpaduan harmonis 70% Arabika Nglanggeran dan 30% Fine Robusta Ponjong. Dirancang khusus untuk mesin Espresso maupun Moka Pot, menghasilkan crema tebal keemasan dengan aroma butterscotch, milk chocolate, dan kacang almond.",
    foto: [
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
    ],
    rating: 4.9,
    terjual: 510,
    featured: true,
    farmer_id: "f1000000-0000-0000-0000-000000000001",
    created_at: "2026-03-01T10:00:00Z",
  },
  {
    id: "b1000000-0000-0000-0000-000000000007",
    nama: "Liberika Playen Wine Fermented",
    harga: 125000,
    kategori: "Liberika",
    berat: 200,
    stok: 18,
    origin: "Playen, Gunungkidul",
    roast_level: "Medium",
    processing: "Wine Process",
    deskripsi:
      "Liberika edisi terbatas yang difermentasi secara anaerob selama 14 hari di dalam tangki kedap udara sebelum dijemur perlahan. Menghasilkan aroma red berry, nangka matang, dan dark cocoa yang kompleks.",
    foto: [
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=900&q=80",
    ],
    rating: 4.7,
    terjual: 140,
    featured: false,
    farmer_id: "f1000000-0000-0000-0000-000000000004",
    created_at: "2026-03-05T10:00:00Z",
  },
  {
    id: "b1000000-0000-0000-0000-000000000008",
    nama: "Robusta Semin Klasik Petik Merah",
    harga: 58000,
    kategori: "Robusta",
    berat: 250,
    stok: 95,
    origin: "Semin, Gunungkidul",
    roast_level: "Dark",
    processing: "Natural",
    deskripsi:
      "Kopi Robusta harian dari perbukitan Semin yang berbatasan dengan Wonogiri. Memiliki karakter rasa rempah kayu manis, coklat pekat, dan tingkat keasaman sangat rendah sehingga aman diseduh kapan saja.",
    foto: [
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
    ],
    rating: 4.6,
    terjual: 290,
    featured: false,
    farmer_id: "f1000000-0000-0000-0000-000000000003",
    created_at: "2026-03-08T10:00:00Z",
  },
];

export const DEFAULT_FARMERS: Farmer[] = [
  {
    id: "f1000000-0000-0000-0000-000000000001",
    nama: "Pak Suryo Handoko",
    foto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    umur: 52,
    luas_lahan: 3.5,
    jenis_kopi: "Arabika & Robusta",
    lokasi_kebun: "Lereng Purba Nglanggeran, Patuk, Gunungkidul",
    biografi:
      "Pak Suryo telah membudidayakan kopi di kawasan perbukitan Gunung Api Purba Nglanggeran selama lebih dari 25 tahun. Beliau adalah pelopor pertanian kopi organik berbasis konservasi tanah kapur dan agroforestri di Bumi Handayani. Melalui tangan dinginnya, biji kopi petik merah diproses secara teliti menghasilkan cita rasa coklat karamel dan rempah khas pegunungan selatan.",
    kontak: "6281234567801",
  },
  {
    id: "f1000000-0000-0000-0000-000000000002",
    nama: "Ibu Siti Rahayu",
    foto: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    umur: 45,
    luas_lahan: 2.2,
    jenis_kopi: "Arabika",
    lokasi_kebun: "Bukit Bintang Hargodumilah, Patuk, Gunungkidul",
    biografi:
      "Ibu Siti memimpin kelompok wanita tani (KWT) Sari Kopi Handayani yang berfokus pada sortasi manual biji kopi kualitas specialty dan proses pasca-panen Honey Process. Ketelitian beliau memastikan tingkat cacat biji (defect) kurang dari 2% sehingga kopi hasil olahannya selalu mendapat skor cupping di atas 84.",
    kontak: "6281234567802",
  },
  {
    id: "f1000000-0000-0000-0000-000000000003",
    nama: "Pak Bambang Wijaya",
    foto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
    umur: 58,
    luas_lahan: 4.0,
    jenis_kopi: "Robusta",
    lokasi_kebun: "Lembah Karst Ponjong, Ponjong, Gunungkidul",
    biografi:
      "Dikenal sebagai maestro Robusta Fine di kawasan karst Ponjong, Pak Bambang mengembangkan metode fermentasi terukur pada biji Robusta petik merah. Hasilnya adalah kopi Robusta dengan body tebal, crema melimpah, namun tetap lembut di lambung dengan aroma kacang panggang dan gula aren.",
    kontak: "6281234567803",
  },
  {
    id: "f1000000-0000-0000-0000-000000000004",
    nama: "Mas Bagus Prasetyo",
    foto: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
    umur: 33,
    luas_lahan: 2.8,
    jenis_kopi: "Liberika",
    lokasi_kebun: "Dataran Tinggi Gedangsari, Gedangsari, Gunungkidul",
    biografi:
      "Petani milenial lulusan pertanian yang kembali ke desa untuk melestarikan varietas langka Kopi Liberika Nangka di perbukitan utara Gunungkidul. Mas Bagus menggabungkan teknik fermentasi anaerobik modern dengan kearifan lokal untuk menonjolkan aroma nangka tropis yang eksotis.",
    kontak: "6281234567804",
  },
];

export const DEFAULT_LOCATIONS: LocationItem[] = [
  {
    id: "balerante-1",
    nama_kebun: "Sentra Kebun Kopi Merapi Bumi Handayani (Balerante)",
    latitude: -7.5885,
    longitude: 110.4732,
    desa: "Balerante",
    kecamatan: "Kemalang",
    kabupaten: "Klaten",
    elevasi: 1120,
    jenis_kopi: "Arabika & Robusta",
    luas_kebun: 3.5,
    petani_nama: "Kelompok Petani Kopi Merapi Bumi Handayani",
    deskripsi:
      "Titik utama kebun dan pusat pengolahan Kelompok Petani Kopi Merapi Bumi Handayani di Desa Balerante, Kecamatan Kemalang, Kabupaten Klaten (Lereng Gunung Merapi).",
    foto: "/intro.jpg",
  },
  {
    id: "balerante-2",
    nama_kebun: "Blok Kebun Kopi Atas Lereng Merapi — Balerante",
    latitude: -7.5838,
    longitude: 110.4705,
    desa: "Balerante",
    kecamatan: "Kemalang",
    kabupaten: "Klaten",
    elevasi: 1210,
    jenis_kopi: "Arabika Merapi",
    luas_kebun: 2.4,
    petani_nama: "Pak Suryo Handoko",
    deskripsi:
      "Zona kebun dataran tinggi Desa Balerante dengan tanah vulkanik muda Gunung Merapi dan naungan vegetasi pegunungan yang sejuk.",
    foto: "/hero.jpg",
  },
  {
    id: "balerante-3",
    nama_kebun: "Blok Kebun Kopi Lembah Vulkanik — Balerante",
    latitude: -7.5924,
    longitude: 110.4761,
    desa: "Balerante",
    kecamatan: "Kemalang",
    kabupaten: "Klaten",
    elevasi: 1040,
    jenis_kopi: "Robusta & Liberika",
    luas_kebun: 2.8,
    petani_nama: "Ibu Siti Rahayu",
    deskripsi:
      "Kebun kopi agroforestri warga Desa Balerante, Kecamatan Kemalang, Klaten dengan sistem petik merah selektif dan rumah jemur UV.",
    foto: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80",
  },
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
    area: "Wonosari & Pengiriman Seluruh Indonesia",
    jam_operasional: "08.00 - 21.00 WIB",
    foto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "seller-2",
    nama: "Pak Suryo Handoko (Sentra Nglanggeran)",
    role: "Pemesanan Langsung Kebun & Green Bean",
    whatsapp: "6281234567801",
    area: "Patuk, Nglanggeran & Yogyakarta",
    jam_operasional: "07.00 - 19.00 WIB",
    foto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "seller-3",
    nama: "Ibu Siti Rahayu (Galeri Roastbean)",
    role: "Paket Souvenir, Bubuk & Biji Sangrai",
    whatsapp: "6281234567802",
    area: "Bukit Bintang & Sleman",
    jam_operasional: "08.00 - 20.00 WIB",
    foto: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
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

