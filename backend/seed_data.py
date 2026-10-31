"""
Seed Data Awal untuk Website Kopi Bumi Handayani
Digunakan sebagai data awal dan fallback apabila Supabase belum dikonfigurasi.
"""

INITIAL_FARMERS = [
    {
        "id": "f1000000-0000-0000-0000-000000000001",
        "nama": "Pak Suryo Handoko",
        "foto": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
        "umur": 52,
        "luas_lahan": 3.5,
        "jenis_kopi": "Arabika & Robusta",
        "lokasi_kebun": "Lereng Purba Nglanggeran, Patuk, Gunungkidul",
        "biografi": "Pak Suryo telah membudidayakan kopi di kawasan perbukitan Gunung Api Purba Nglanggeran selama lebih dari 25 tahun. Beliau adalah pelopor pertanian kopi organik berbasis konservasi tanah kapur dan agroforestri di Bumi Handayani. Melalui tangan dinginnya, biji kopi petik merah diproses secara teliti menghasilkan cita rasa coklat karamel dan rempah khas pegunungan selatan.",
        "kontak": "6281234567801",
        "created_at": "2026-01-10T08:00:00Z"
    },
    {
        "id": "f1000000-0000-0000-0000-000000000002",
        "nama": "Ibu Siti Rahayu",
        "foto": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
        "umur": 45,
        "luas_lahan": 2.2,
        "jenis_kopi": "Arabika",
        "lokasi_kebun": "Bukit Bintang Hargodumilah, Patuk, Gunungkidul",
        "biografi": "Ibu Siti memimpin kelompok wanita tani (KWT) Sari Kopi Handayani yang berfokus pada sortasi manual biji kopi kualitas specialty dan proses pasca-panen Honey Process. Ketelitian beliau memastikan tingkat cacat biji (defect) kurang dari 2% sehingga kopi hasil olahannya selalu mendapat skor cupping di atas 84.",
        "kontak": "6281234567802",
        "created_at": "2026-01-15T08:00:00Z"
    },
    {
        "id": "f1000000-0000-0000-0000-000000000003",
        "nama": "Pak Bambang Wijaya",
        "foto": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
        "umur": 58,
        "luas_lahan": 4.0,
        "jenis_kopi": "Robusta",
        "lokasi_kebun": "Lembah Karst Ponjong, Ponjong, Gunungkidul",
        "biografi": "Dikenal sebagai maestro Robusta Fine di kawasan karst Ponjong, Pak Bambang mengembangkan metode fermentasi terukur pada biji Robusta petik merah. Hasilnya adalah kopi Robusta dengan body tebal, crema melimpah, namun tetap lembut di lambung dengan aroma kacang panggang dan gula aren.",
        "kontak": "6281234567803",
        "created_at": "2026-01-20T08:00:00Z"
    },
    {
        "id": "f1000000-0000-0000-0000-000000000004",
        "nama": "Mas Bagus Prasetyo",
        "foto": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
        "umur": 33,
        "luas_lahan": 2.8,
        "jenis_kopi": "Liberika",
        "lokasi_kebun": "Dataran Tinggi Gedangsari, Gedangsari, Gunungkidul",
        "biografi": "Petani milenial lulusan pertanian yang kembali ke desa untuk melestarikan varietas langka Kopi Liberika Nangka di perbukitan utara Gunungkidul. Mas Bagus menggabungkan teknik fermentasi anaerobik modern dengan kearifan lokal untuk menonjolkan aroma nangka tropis yang eksotis.",
        "kontak": "6281234567804",
        "created_at": "2026-02-01T08:00:00Z"
    }
]

INITIAL_PRODUCTS = [
    {
        "id": "b1000000-0000-0000-0000-000000000001",
        "nama": "Arabika Nglanggeran Gold Reserve",
        "harga": 95000,
        "kategori": "Arabika",
        "berat": 250,
        "stok": 45,
        "origin": "Nglanggeran, Patuk, Gunungkidul",
        "roast_level": "Medium",
        "processing": "Full Washed",
        "deskripsi": "Arabika pilihan dari lereng Gunung Api Purba Nglanggeran yang ditanam pada ketinggian 850-1.050 mdpl. Dipetik merah 100% dan diolah dengan metode Full Washed menggunakan mata air pegunungan alami. Menghadirkan keasaman buah sitrus yang segar, dipadukan manisnya gula merah dan aftertaste coklat hitam yang bersih.",
        "foto": [
            "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80"
        ],
        "rating": 4.9,
        "terjual": 312,
        "featured": True,
        "farmer_id": "f1000000-0000-0000-0000-000000000001",
        "created_at": "2026-02-15T10:00:00Z"
    },
    {
        "id": "b1000000-0000-0000-0000-000000000002",
        "nama": "Robusta Karst Handayani Fine",
        "harga": 68000,
        "kategori": "Robusta",
        "berat": 250,
        "stok": 80,
        "origin": "Ponjong, Gunungkidul",
        "roast_level": "Medium",
        "processing": "Natural",
        "deskripsi": "Biji kopi Fine Robusta yang tumbuh di tanah mineral karst Gunungkidul. Dikeringkan secara alami di atas para-para (raised bed) selama 21 hari untuk menghasilkan karakter rasa bold, body penuh, aroma dark chocolate, roasted hazelnut, serta manis karamel yang panjang.",
        "foto": [
            "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80"
        ],
        "rating": 4.8,
        "terjual": 420,
        "featured": True,
        "farmer_id": "f1000000-0000-0000-0000-000000000003",
        "created_at": "2026-02-18T10:00:00Z"
    },
    {
        "id": "b1000000-0000-0000-0000-000000000003",
        "nama": "Liberika Nangka Gedangsari Exotic",
        "harga": 110000,
        "kategori": "Liberika",
        "berat": 250,
        "stok": 28,
        "origin": "Gedangsari, Gunungkidul",
        "roast_level": "Light",
        "processing": "Honey",
        "deskripsi": "Varian kopi langka Liberika dengan karakter aroma buah nangka matang (jackfruit) yang memikat sejak seduhan pertama. Diproses menggunakan metode Yellow Honey oleh petani muda Gedangsari, memberikan sensasi rasa manis tropis, rempah cengkeh halus, dan keasaman rendah.",
        "foto": [
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80"
        ],
        "rating": 4.9,
        "terjual": 195,
        "featured": True,
        "farmer_id": "f1000000-0000-0000-0000-000000000004",
        "created_at": "2026-02-20T10:00:00Z"
    },
    {
        "id": "b1000000-0000-0000-0000-000000000004",
        "nama": "Arabika Hargodumilah Sweet Honey",
        "harga": 98000,
        "kategori": "Arabika",
        "berat": 250,
        "stok": 36,
        "origin": "Hargodumilah, Patuk, Gunungkidul",
        "roast_level": "Light",
        "processing": "Honey",
        "deskripsi": "Hasil olahan Kelompok Wanita Tani (KWT) Sari Kopi Handayani dengan metode Red Honey. Lapisan mucilage buah kopi dipertahankan saat penjemuran sehingga menghasilkan rasa manis madu hutan, floral melati, dan tekstur yang sangat silky.",
        "foto": [
            "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80"
        ],
        "rating": 4.8,
        "terjual": 254,
        "featured": True,
        "farmer_id": "f1000000-0000-0000-0000-000000000002",
        "created_at": "2026-02-22T10:00:00Z"
    },
    {
        "id": "b1000000-0000-0000-0000-000000000005",
        "nama": "Robusta Gunung Gambar Dark Roast",
        "harga": 62000,
        "kategori": "Robusta",
        "berat": 250,
        "stok": 64,
        "origin": "Ngawen, Gunungkidul",
        "roast_level": "Dark",
        "processing": "Full Washed",
        "deskripsi": "Robusta dari kawasan hutan bersejarah Gunung Gambar Ngawen yang disangrai pada level Dark Roast presisi. Sangat cocok untuk pecinta Kopi Tubruk tradisional maupun bahan dasar Es Kopi Susu Gula Aren dengan tendangan kafein yang mantap.",
        "foto": [
            "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80"
        ],
        "rating": 4.7,
        "terjual": 380,
        "featured": True,
        "farmer_id": "f1000000-0000-0000-0000-000000000003",
        "created_at": "2026-02-25T10:00:00Z"
    },
    {
        "id": "b1000000-0000-0000-0000-000000000006",
        "nama": "House Blend Bumi Handayani Signature",
        "harga": 85000,
        "kategori": "Arabika",
        "berat": 250,
        "stok": 50,
        "origin": "Patuk & Ponjong, Gunungkidul",
        "roast_level": "Medium",
        "processing": "Natural & Washed",
        "deskripsi": "Perpaduan harmonis 70% Arabika Nglanggeran dan 30% Fine Robusta Ponjong. Dirancang khusus untuk mesin Espresso maupun Moka Pot, menghasilkan crema tebal keemasan dengan aroma butterscotch, milk chocolate, dan kacang almond.",
        "foto": [
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80"
        ],
        "rating": 4.9,
        "terjual": 510,
        "featured": True,
        "farmer_id": "f1000000-0000-0000-0000-000000000001",
        "created_at": "2026-03-01T10:00:00Z"
    },
    {
        "id": "b1000000-0000-0000-0000-000000000007",
        "nama": "Liberika Playen Wine Fermented",
        "harga": 125000,
        "kategori": "Liberika",
        "berat": 200,
        "stok": 18,
        "origin": "Playen, Gunungkidul",
        "roast_level": "Medium",
        "processing": "Wine Process",
        "deskripsi": "Liberika edisi terbatas yang difermentasi secara anaerob selama 14 hari di dalam tangki kedap udara sebelum dijemur perlahan. Menghasilkan aroma red berry, nangka matang, dan dark cocoa yang kompleks.",
        "foto": [
            "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=900&q=80"
        ],
        "rating": 4.7,
        "terjual": 140,
        "featured": False,
        "farmer_id": "f1000000-0000-0000-0000-000000000004",
        "created_at": "2026-03-05T10:00:00Z"
    },
    {
        "id": "b1000000-0000-0000-0000-000000000008",
        "nama": "Robusta Semin Klasik Petik Merah",
        "harga": 58000,
        "kategori": "Robusta",
        "berat": 250,
        "stok": 95,
        "origin": "Semin, Gunungkidul",
        "roast_level": "Dark",
        "processing": "Natural",
        "deskripsi": "Kopi Robusta harian dari perbukitan Semin yang berbatasan dengan Wonogiri. Memiliki karakter rasa rempah kayu manis, coklat pekat, dan tingkat keasaman sangat rendah sehingga aman diseduh kapan saja.",
        "foto": [
            "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80"
        ],
        "rating": 4.6,
        "terjual": 290,
        "featured": False,
        "farmer_id": "f1000000-0000-0000-0000-000000000003",
        "created_at": "2026-03-08T10:00:00Z"
    }
]

INITIAL_LOCATIONS = [
    {
        "id": "c1000000-0000-0000-0000-000000000001",
        "nama_kebun": "Kebun Kopi Merapi Blok Kalitalang",
        "latitude": -7.5842,
        "longitude": 110.4695,
        "desa": "Balerante",
        "kecamatan": "Kemalang",
        "kabupaten": "Klaten",
        "elevasi": 1150,
        "jenis_kopi": "Arabika & Robusta",
        "luas_kebun": 3.5,
        "petani_nama": "Pak Suryo Handoko",
        "deskripsi": "Terletak di lereng atas Desa Balerante dekat kawasan ekowisata Kalitalang dengan tanah vulkanik muda Merapi yang kaya mineral.",
        "foto": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80"
    },
    {
        "id": "c1000000-0000-0000-0000-000000000002",
        "nama_kebun": "Kebun Sari Kopi Dusun Gondang",
        "latitude": -7.5885,
        "longitude": 110.4732,
        "desa": "Balerante",
        "kecamatan": "Kemalang",
        "kabupaten": "Klaten",
        "elevasi": 1020,
        "jenis_kopi": "Arabika",
        "luas_kebun": 2.2,
        "petani_nama": "Ibu Siti Rahayu",
        "deskripsi": "Kebun agroforestri di Desa Balerante yang dikelola bersama Kelompok Tani Bumi Handayani dengan fokus pembibitan unggul dan rumah jemur UV.",
        "foto": "https://images.unsplash.com/photo-1524350876685-274059332603?auto=format&fit=crop&w=800&q=80"
    },
    {
        "id": "c1000000-0000-0000-0000-000000000003",
        "nama_kebun": "Kebun Lereng Kali Woro Balerante",
        "latitude": -7.5920,
        "longitude": 110.4768,
        "desa": "Balerante",
        "kecamatan": "Kemalang",
        "kabupaten": "Klaten",
        "elevasi": 940,
        "jenis_kopi": "Robusta",
        "luas_kebun": 4.0,
        "petani_nama": "Pak Bambang Wijaya",
        "deskripsi": "Lahan subur di sisi timur Desa Balerante dengan endapan pasir dan abu vulkanik Merapi yang menjaga drainase akar tanaman kopi tetap optimal.",
        "foto": "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80"
    },
    {
        "id": "c1000000-0000-0000-0000-000000000004",
        "nama_kebun": "Kebun Konservasi Liberika Sambungrejo",
        "latitude": -7.5868,
        "longitude": 110.4660,
        "desa": "Balerante",
        "kecamatan": "Kemalang",
        "kabupaten": "Klaten",
        "elevasi": 1080,
        "jenis_kopi": "Liberika",
        "luas_kebun": 2.8,
        "petani_nama": "Mas Bagus Prasetyo",
        "deskripsi": "Kawasan konservasi kopi Liberika berdaun lebar sebagai tanaman sabuk hijau penahan erosi di lereng Desa Balerante.",
        "foto": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80"
    },
    {
        "id": "c1000000-0000-0000-0000-000000000005",
        "nama_kebun": "Kebun Hutan Rakyat Bono Balerante",
        "latitude": -7.5945,
        "longitude": 110.4710,
        "desa": "Balerante",
        "kecamatan": "Kemalang",
        "kabupaten": "Klaten",
        "elevasi": 890,
        "jenis_kopi": "Robusta",
        "luas_kebun": 3.1,
        "petani_nama": "Pak Bambang Wijaya",
        "deskripsi": "Kebun kopi tumpangsari di Desa Balerante yang mengedepankan pupuk kompos organik dari peternakan warga sekitar.",
        "foto": "https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=800&q=80"
    }
]

INITIAL_STORIES = [
    {
        "id": "d1000000-0000-0000-0000-000000000001",
        "judul": "Bangkitnya Petani Kopi dari Perbukitan Seribu Batu",
        "kategori": "Kisah Kelompok",
        "ringkasan": "Perjalanan Kelompok Tani Kopi Bumi Handayani mengubah lahan kritis berbatu menjadi kebun kopi agroforestri yang menghidupi ratusan keluarga desa.",
        "konten": "Pada awal tahun 2012, sekelompok petani di lereng Patuk dan Ponjong berkumpul dengan satu mimpi sederhana: membuktikan bahwa tanah Gunungkidul—yang dikenal sebagai Bumi Handayani—mampu melahirkan kopi berkualitas tinggi. Berawal dari 15 petani dengan bibit swadaya yang ditanam di sela-sela pohon jati dan mahoni, kini Kelompok Tani Kopi Bumi Handayani telah berkembang merangkul lebih dari 120 kepala keluarga di 5 kecamatan. Melalui pelatihan petik merah, pembangunan rumah jemur kolektif, dan sistem pembelian harga adil (fair trade), para petani kini tidak lagi menjual biji kopi mentah ke tengkulak dengan harga murah, melainkan menghasilkan biji kopi sangrai yang dinikmati pecinta kopi di seluruh Indonesia.",
        "thumbnail": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80",
        "daerah_asal": "Patuk, Ponjong, Gedangsari - Gunungkidul",
        "varietas": "Komunitas Tani Agroforestri",
        "karakter_rasa": "Kemandirian, Gotong Royong & Konservasi Alam",
        "urutan": 1
    },
    {
        "id": "d1000000-0000-0000-0000-000000000002",
        "judul": "Terroir Unik Vulkanik Purba & Karst Gunungsewu",
        "kategori": "Asal Kopi",
        "ringkasan": "Perpaduan tanah vulkanik tua Nglanggeran dan batuan kapur karst Gunungsewu menciptakan profil rasa kopi yang manis, kaya mineral, dan beraroma rempah.",
        "konten": "Keistimewaan Kopi Bumi Handayani terletak pada kondisi geologisnya yang langka. Di sisi utara (Patuk, Gedangsari, Ngawen), pohon kopi tumbuh di atas tanah vulkanik purba berusia jutaan tahun dengan ketinggian 650–1.050 mdpl. Sementara di sisi tengah dan selatan (Ponjong, Playen), akar tanaman kopi menembus celah batuan kapur karst yang kaya kalsium dan mineral alami. Angin musim kemarau yang kering namun dingin di malam hari memperlambat pematangan buah ceri kopi, sehingga kandungan gula alami di dalam biji menjadi sangat padat. Inilah yang membuat Kopi Bumi Handayani memiliki body yang bulat (creamy), keasaman yang bersahabat, serta notes gula aren, coklat, dan nangka tropis.",
        "thumbnail": "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
        "daerah_asal": "Zona Pegunungan Utara & Karst Gunungkidul (600 - 1.050 mdpl)",
        "varietas": "Arabika Lini S-795, Kartika, Robusta BP-42, Liberika Nangka",
        "karakter_rasa": "Dark Chocolate, Gula Aren, Roasted Nut, Citrus Halus & Jackfruit",
        "urutan": 2
    },
    {
        "id": "d1000000-0000-0000-0000-000000000003",
        "judul": "Standar Emas 6 Tahap: Dari Pohon Hingga Cangkir Anda",
        "kategori": "Proses Panen",
        "ringkasan": "Setiap butir kopi melewati 6 tahapan kontrol kualitas ketat mulai dari petik merah 100% di kebun hingga pengemasan katup satu arah.",
        "konten": "Kualitas rasa di dalam cangkir ditentukan oleh disiplin pasca-panen. Di Kopi Bumi Handayani, setiap batch panen dicatat kode lokasinya (single origin traceability) dan diproses melalui 6 tahapan baku: (1) Panen Petik Merah Selektif pada pagi hari, (2) Sortasi Rimbang Air & Manual untuk memisahkan buah mengapung, (3) Fermentasi Terkontrol sesuai karakter proses (Natural, Honey, Washed, atau Wine), (4) Pengeringan Rumah Kaca UV hingga kadar air stabil di angka 11-12%, (5) Roasting Presisi menggunakan mesin artisan berprofil suhu digital, dan (6) Packaging Higienis menggunakan kemasan one-way degassing valve agar kesegaran aroma terjaga maksimal.",
        "thumbnail": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
        "daerah_asal": "Rumah Produksi Sentral Bumi Handayani",
        "varietas": "Natural, Honey, Full Washed & Wine Process",
        "karakter_rasa": "Clean Cup, Konsisten & Fresh Roasted",
        "urutan": 3
    }
]

INITIAL_SELLERS = [
    {
        "id": "seller-1",
        "nama": "Admin Penjualan Utama (Koperasi Bumi Handayani)",
        "role": "Grosir, Retail & Kemitraan Kafe",
        "whatsapp": "6281227009988",
        "area": "Wonosari & Pengiriman Seluruh Indonesia",
        "jam_operasional": "08.00 - 21.00 WIB",
        "foto": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"
    },
    {
        "id": "seller-2",
        "nama": "Pak Suryo Handoko (Sentra Kebun Nglanggeran)",
        "role": "Pemesanan Langsung Kebun & Green Bean",
        "whatsapp": "6281234567801",
        "area": "Patuk, Nglanggeran & Yogyakarta",
        "jam_operasional": "07.00 - 19.00 WIB",
        "foto": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80"
    },
    {
        "id": "seller-3",
        "nama": "Ibu Siti Rahayu (Galeri Oleh-Oleh & Roastbean)",
        "role": "Paket Souvenir, Bubuk & Biji Sangrai",
        "whatsapp": "6281234567802",
        "area": "Bukit Bintang & Sleman",
        "jam_operasional": "08.00 - 20.00 WIB",
        "foto": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80"
    }
]

INITIAL_USERS = [
    {
        "id": "e1000000-0000-0000-0000-000000000001",
        "nama": "Admin Kopi Bumi Handayani",
        "email": "admin@kopibumihandayani.id",
        "password": "admin123",
        "foto": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80",
        "no_hp": "081227009988",
        "alamat": "Jl. Baron KM 4, Wonosari, Gunungkidul, DI Yogyakarta",
        "role": "admin"
    },
    {
        "id": "e1000000-0000-0000-0000-000000000002",
        "nama": "Raka Pratama",
        "email": "pelanggan@kopibumihandayani.id",
        "password": "user123",
        "foto": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
        "no_hp": "081388990011",
        "alamat": "Jl. Kaliurang KM 7, Sleman, DI Yogyakarta",
        "role": "customer"
    }
]

