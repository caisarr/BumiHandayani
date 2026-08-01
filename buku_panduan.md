# Buku Panduan Sistem POS & ERP Koperasi Trisakti

## 1. Deskripsi Umum Sistem
Sistem Koperasi Trisakti adalah sebuah aplikasi berbasis web terintegrasi (ERP Mini) yang dirancang untuk mengelola operasional koperasi secara menyeluruh (End-to-End). Sistem ini menghubungkan berbagai divisi, mulai dari Kasir Koperasi, Pengadaan (Purchasing), Gudang (Logistik), Keuangan, hingga dapur-dapur internal (PIC Dapur) yang menjadi pelanggan koperasi.

Sistem ini memastikan pencatatan stok yang akurat, pengelolaan hutang/piutang yang transparan, penyediaan barang yang efisien (Purchase Order/Purchase Request), serta pelaporan keuangan yang terotomatisasi.

## 2. Arsitektur & Teknologi
- **Frontend**: Next.js (App Router), React, TailwindCSS, Lucide Icons, Framer Motion (untuk animasi UI).
- **Backend**: FastAPI (Python), terintegrasi dengan Google AI (Gemini 2.5 Flash) untuk fitur pemrosesan *natural language* dan ekstraksi data otomatis.
- **Database**: Supabase (PostgreSQL).
- **Hosting**: Frontend di-deploy di Vercel, sedangkan Backend di-deploy di Fly.io.

## 3. Pembagian Role & Hak Akses (RBAC)
Sistem menggunakan *Role-Based Access Control* (RBAC) di mana akses menu navigasi (Sidebar) dan halaman dibatasi secara dinamis sesuai peran pengguna.

### Role Koperasi (Akses Internal Privileged)
Role ini ditujukan untuk staf internal pengelola koperasi:
1. **Super Admin**: Memiliki akses mutlak tak terbatas ke semua modul, laporan, dan pengaturan konfigurasi.
2. **Manager**: Mengawasi operasional, menyetujui *Purchase Request* (PR) & *Purchase Order* (PO), serta memiliki wewenang untuk melihat seluruh laporan keuangan.
3. **Keuangan (Bendahara & Akuntan)**: Bertanggung jawab atas pengelolaan invoice, penagihan (AR/AP), persetujuan klaim dana talangan dari dapur, pencatatan jurnal, dan pembuatan Laporan Laba Rugi (*Profit & Loss*).
4. **Admin Pengadaan**: Mengelola daftar supplier, pembuatan PO, penerimaan barang, manajemen retur, serta penetapan daftar harga modal dan jual.
5. **Admin Pusat**: Mengelola distribusi pengiriman, persetujuan surat jalan, manajemen klien (Dapur), dan pengaturan harga internal (*Internal Pricelist*).
6. **Logistik & Purchasing**: Mengatur manajemen stok fisik gudang, membuat permintaan pembelian langsung, melakukan validasi *Goods Receipt*, dan menerbitkan dokumen surat jalan pengiriman ke dapur.
7. **Driver Pengiriman**: Fokus pada akses cetak dan verifikasi dokumen "Surat Jalan" untuk mengelola status pengantaran fisik logistik ke lokasi Dapur.

### Role Eksternal / Pelanggan
1. **PIC Dapur**: Role yang diperuntukkan bagi kepala dapur (pelanggan B2B Koperasi). 
   - **Limitasi**: Dibatasi hanya untuk mengakses rute/modul `/dapur/*`, `/retur/*`, dan `/talangan/*`.
   - **Isolasi Data (Row Level Filtering)**: Data tagihan, riwayat transaksi, dan PR difilter pada level backend hanya berdasarkan ID spesifik dari entitas dapur yang sedang aktif. 

## 4. Fungsi Halaman (Page Structure)

### 📊 Modul Utama & Operasional (POS & Finance)
- **`/` (Dashboard Koperasi)**: Halaman ringkasan eksekutif dengan metrik *real-time* (Penjualan Hari Ini, Stok Menipis, dan Hutang Terutang) beserta jalan pintas ke fitur penting.
- **`/pos` (Point of Sale)**: Modul kasir kasik untuk mencatat transaksi keluar/penjualan dari gudang ke dapur. Secara otomatis memotong stok produk dan menerbitkan *Invoice* (berstatus Paid/Unpaid).
- **`/transactions` (Riwayat Transaksi)**: Arsip seluruh invoice/faktur penjualan yang memfasilitasi rekonsiliasi dan verifikasi status pembayaran.
- **`/invoices/grouped` (Rekap Per Dapur)**: Tampilan Pivot/Rekapitulasi penjualan yang dikelompokkan per dapur dalam periode waktu tertentu.
- **`/invoices/download`**: Halaman khusus operasional untuk mengunduh dokumen PDF *Invoice* dalam jumlah banyak (Batch Print).
- **`/debts` (Catatan Utang)**: Pusat kontrol *Account Receivables*. Daftar dapur/pelanggan yang tagihannya masih berstatus *Unpaid* beserta total valuasinya.
- **`/receipts` (Cetak Kuitansi)**: Modul *legacy* untuk menerbitkan bukti tanda terima pembayaran kas.
- **`/products` (Stok Gudang)**: Induk *Master Data* produk, mencakup informasi satuan, harga dasar (COGS), harga jual, serta pelacakan sisa *Stock*.
- **`/pricelist` & `/internal-pricelist`**: Pengaturan skema penetapan harga (reguler vs diskon khusus dapur internal).
- **`/contacts` (List Dapur & Supplier)**: Buku alamat universal yang menyimpan data vendor pemasok serta data titik-titik Dapur.
- **`/salary-slips`**: Modul *Utility* administratif pencetak slip gaji karyawan.

### 📦 Modul Pengadaan (Purchasing)
- **`/suppliers` (Master Supplier)**: Manajemen *vendor* penyedia barang mentah.
- **`/purchase-requests` (PR)**: Menampilkan antrean permohonan pengadaan barang. PR biasanya di-generate oleh sistem dari permintaan PIC Dapur, atau dibuat manual oleh tim Gudang.
- **`/purchase-orders` (PO)**: Dokumen persetujuan dan pesanan pembelian komersial kepada Supplier eksternal.
- **`/purchases` (Pembelian Langsung / Restock)**: Input *direct procurement*. Menambah jumlah persediaan fisik barang di gudang sekaligus mengurangi saldo kas dalam pembukuan.
- **`/purchases/history`**: Rekaman log historis dari seluruh aktivitas pembelian persediaan (Restock).
- **`/goods-receipt` (Penerimaan Barang)**: Tanda terima logistik masuk.

### 🚚 Modul Distribusi & Resolusi Kendala
- **`/surat-jalan`**: Dokumen pengantar pengiriman untuk *Driver*, berisi list produk yang dibawa tanpa menyertakan variabel harga.
- **`/talangan/ajukan` & `/talangan/persetujuan`**: Modul *Reimbursement*. Fasilitas bagi Dapur untuk menagih pengeluaran operasional (belanja pasar mendadak) kepada Keuangan Koperasi agar ditukar dengan tunai atau potong tagihan.
- **`/retur/ajukan` & `/retur/persetujuan`**: Manajemen pengembalian persediaan (jika ada barang kadaluarsa/rusak dalam pengiriman).

### 📈 Modul Pelaporan (Reporting)
- **`/reports` (Laporan Keuangan)**: Tampilan utuh akuntansi, menyajikan secara live tabel Neraca (*Balance Sheet*), Laba-Rugi (*Income Statement*), dan Jurnal Umum (*General Ledger*).
- **`/reports/trace` (Pelacakan Produk)**: Halaman *Audit Trail* (kartu stok) yang menelusuri secara detail sejarah riwayat keluar-masuk suatu jenis *Stock Keeping Unit* (SKU).
- **`/cek-invoice`**: Fungsi pencarian cepat untuk memvalidasi detail suatu nomor invoice.

### 👨‍🍳 Modul Spesifik Pelanggan (PIC Dapur)
- **`/dapur/dashboard`**: *Landing page* khusus Dapur. Menyajikan limitasi info sesuai konteks dapur (Tagihan bulan berjalan & Status PR barang).
- **`/dapur/pos` (Form Order / AI Import)**: Layar utama untuk memohon restock dari Koperasi. Diberdayakan oleh *Gen AI* (Gemini), sehingga pengguna cukup mengetik bebas (*"Minyak 5 liter dan beras 20 kg"*), dan AI akan merumuskan teks tersebut ke keranjang pesanan *Purchase Request* yang baku.
- **`/dapur/riwayat`**: Direktori mandiri (*Self-Service*) bagi dapur untuk melihat kembali (atau mengunduh ulang PDF) atas tagihan-tagihan yang dibebankan kepada mereka.

## 5. Cara Pengoperasian & Alur Kerja Lengkap (Standard Operating Procedures)

Berikut adalah panduan langkah demi langkah (SOP) tentang cara mengoperasikan fitur-fitur utama di Koperasi Trisakti:

### A. Alur Pemesanan Barang oleh Dapur (Request to Fulfillment)
Siklus ini mengatur bagaimana Dapur meminta bahan baku hingga barang dikirim oleh Koperasi.
1. **PIC Dapur Membuat Permintaan (Purchase Request):**
   - Login sebagai **PIC Dapur** dan buka menu **Buat Permintaan Barang** (`/dapur/pos`).
   - *Opsi 1 (Manual)*: Cari produk di katalog dan sesuaikan kuantitas menggunakan tombol (+/-).
   - *Opsi 2 (AI Import)*: Klik tombol **AI Import**, ketik pesan natural (contoh: "Tolong kirimkan 5kg telur dan 2 dus minyak"), lalu klik Ekstrak. Sistem akan otomatis mengisi keranjang.
   - Klik **Kirim Permintaan**. Data ini akan masuk ke Koperasi sebagai *Pending*.
2. **Koperasi Merespon Permintaan:**
   - **Logistik / Admin Pengadaan** login dan membuka menu **Purchase Request** (`/purchase-requests`).
   - Sistem akan menampilkan status permintaan dapur. Jika barang tersedia di gudang, berlanjut ke langkah 3. Jika barang kosong, Admin membuat **Purchase Order (PO)** ke *Supplier* luar.
3. **Kasir Mengeksekusi Pesanan (Checkout):**
   - Buka menu **Input Transaksi** (`/pos`).
   - Pilih nama Dapur pemesan. Masukkan barang sesuai daftar PR tadi.
   - Klik **Proses Transaksi**. Sistem akan: (1) Memotong stok gudang, (2) Membuat Tagihan/Invoice, dan (3) Membuat antrean pengiriman.
4. **Pengiriman Barang (Distribusi):**
   - **Driver** membuka menu **Surat Jalan** (`/surat-jalan`).
   - Cetak surat jalan dan bawa barang ke dapur. PIC Dapur akan melakukan konfirmasi penerimaan di sistem mereka (`/dapur/penerimaan`).

### B. Alur Restock & Penerimaan Barang Gudang
Siklus ini digunakan saat Koperasi kehabisan stok dan harus membeli dari *Supplier* / Pasar.
1. **Pencatatan Pembelian (Restock Tunai/Transfer):**
   - Buka menu **Pembelian (Restock)** (`/purchases`).
   - Masukkan nomor referensi/struk pembelian, pilih metode pembayaran tunai/rekening, lalu masukkan daftar barang beserta harga beli aktual.
   - Klik **Simpan**. Sistem otomatis menambah **Stok Gudang** dan memotong **Saldo Kas** di pembukuan Akuntansi.
2. **Penerimaan Barang PO (Goods Receipt):**
   - Jika melalui PO resmi, **Gudang** membuka menu **Penerimaan Barang** (`/goods-receipt`).
   - Lakukan validasi *Quantity* barang fisik yang datang dari *Supplier* dibandingkan dengan dokumen PO. Jika sesuai, setujui dokumen untuk menambah stok.

### C. Alur Penagihan & Keuangan (Account Receivables)
Siklus pengelolaan piutang Koperasi yang tertunggak pada setiap Dapur.
1. **Pemantauan Piutang:**
   - Role **Keuangan** membuka menu **Catatan Utang** (`/debts`).
   - Halaman ini merangkum total rupiah tagihan *Unpaid* dari seluruh dapur (misal: "Dapur A: Rp 5.000.000, Dapur B: Rp 2.500.000").
2. **Penagihan Bulanan:**
   - Buka menu **Download Invoice** (`/invoices/download`).
   - Gunakan filter nama Dapur dan rentang tanggal (misal: 1 s.d. 30 September).
   - Klik **Cetak PDF (Gabungan)** untuk menghasilkan satu dokumen PDF yang rapi berisi kumpulan seluruh transaksi selama sebulan untuk diserahkan ke *Finance* dapur.
3. **Pelunasan (Settlement):**
   - Saat pembayaran cair/ditransfer oleh Dapur, Keuangan membuka menu **Riwayat Transaksi** (`/transactions`) atau **Catatan Utang**.
   - Cari *Invoice* yang dibayar, klik ubah status, dan tandai sebagai **Paid (Lunas)**. 
   - *Otomasi*: Sistem otomatis menjurnal pemasukan kas ke pembukuan dan meng-update metrik Laba Rugi di menu `/reports`.

### D. Alur Reimbursement (Dana Talangan Dapur)
Fasilitas khusus apabila Dapur harus berbelanja mendadak di pasar lokal karena stok Koperasi kosong.
1. **Pengajuan oleh Dapur:**
   - **PIC Dapur** memfoto nota belanja pasar dan membuka menu **Ajukan Talangan** (`/talangan/ajukan`).
   - Masukkan nominal total nota dan detail barang belanjaan, lalu *Submit*.
2. **Validasi & Pencairan oleh Keuangan:**
   - **Keuangan** membuka menu **Persetujuan Talangan** (`/talangan/persetujuan`).
   - Jika nota valid, setujui klaim tersebut.
   - Keuangan memberikan uang pengganti kepada PIC Dapur secara tunai atau mentransfernya. Sistem otomatis mencatat hal ini sebagai beban pengeluaran operasional (Expense).

### E. Manajemen Master Data (Produk & Harga)
1. **Update Master Produk:**
   - Buka `/products`. Tambahkan barang baru lengkap dengan **Harga Modal (COGS)** dan **Harga Jual**.
2. **Update Harga Masa Depan (Future Price):**
   - Jika terdapat instruksi perubahan harga bahan baku di minggu depan, Admin dapat mengisi kolom **Harga Baru (Future Price)** di dalam menu Edit Produk.
   - Pada hari pergantian harga (misalnya hari Minggu), Super Admin dapat menekan tombol **Terapkan Harga Baru** pada *Dashboard Utama* untuk meresmikan harga baru secara masal ke seluruh sistem.

## 6. Panduan Penggunaan Berdasarkan Role (User Manual by Role)

Bagian ini merangkum tugas harian (Day-to-Day) dan alur klik bagi setiap pengguna berdasarkan peran mereka.

### 1. Keuangan (Bendahara & Akuntan)
**Tugas Utama:** Penagihan piutang dapur, persetujuan klaim operasional, dan pemantauan arus kas.
- **Setiap Akhir Bulan (Penagihan):** 
  - Buka menu **Download Invoice** (`/invoices/download`). Pilih filter Dapur yang dituju, pilih rentang tanggal 1-30/31 bulan lalu, lalu klik **Cetak PDF Gabungan**. Berikan dokumen ini kepada pihak *Finance* atau Manajer Dapur.
- **Setiap Hari (Pelunasan Piutang):**
  - Buka menu **Catatan Utang** (`/debts`) atau **Riwayat Transaksi** (`/transactions`).
  - Apabila Dapur mentransfer pelunasan, cari invoice tersebut dan klik tombol **Tandai Lunas**.
- **Saat Dapur Mengajukan Reimbursement:**
  - Buka **Persetujuan Talangan** (`/talangan/persetujuan`). Periksa foto nota dan rincian belanja.
  - Klik **Setujui** jika valid, atau **Tolak** jika ada kesalahan.
- **Cetak Laporan Keuangan:** Buka menu **Laporan Keuangan** (`/reports`) untuk memantau Neraca Kas, Piutang Usaha, dan Total Laba/Rugi.

### 2. PIC Dapur (Kepala Dapur)
**Tugas Utama:** Meminta bahan baku harian/mingguan ke Koperasi dan mengajukan nota belanja pasar (Reimbursement).
- **Meminta Bahan Baku (Order Barang):**
  - Buka menu **Buat Permintaan Barang** (`/dapur/pos`).
  - Klik **AI Import** di kanan atas. Ketik pesan Anda, contoh: *"Beras 2 karung, Telur ayam 5 tray, Minyak goreng 4 jerigen"*. Klik Ekstrak.
  - Cek kembali keranjang Anda. Jika sudah sesuai, isi "Catatan Umum" (opsional) dan klik **Kirim Permintaan**.
- **Klaim Nota Pasar (Talangan):**
  - Buka menu **Ajukan Talangan** (`/talangan/ajukan`). 
  - Masukkan detail belanjaan dan unggah struk belanja dari pasar. Klik **Submit**. Dana akan diganti oleh pihak Keuangan.
- **Melihat Status Hutang & Tagihan:**
  - Buka **Beranda Dapur** untuk melihat metrik total tagihan yang belum lunas.
  - Buka **Riwayat Tagihan Saya** (`/dapur/riwayat`) untuk melihat atau mengunduh ulang PDF nota tagihan koperasi.

### 3. Logistik & Purchasing (Gudang & Pengadaan)
**Tugas Utama:** Menjaga ketersediaan stok fisik gudang dan meneruskan permintaan Dapur menjadi pesanan ke Supplier.
- **Merespon Permintaan Dapur:**
  - Buka **Purchase Request (PR)** (`/purchase-requests`). Periksa daftar barang yang diminta dapur.
- **Melakukan Restock / Beli Barang Cepat:**
  - Jika harus beli tunai ke pasar, buka **Pembelian (Restock)** (`/purchases`). Masukkan produk apa saja yang dibeli dan harganya. Begitu disimpan, **stok otomatis bertambah**.
- **Membuat Surat Jalan untuk Dapur:**
  - Saat barang siap dikirim ke dapur (setelah diproses oleh Kasir), buka menu **Surat Jalan** (`/surat-jalan`), cetak dokumennya, dan serahkan ke Driver.
- **Penerimaan Barang Gudang (Goods Receipt):**
  - Saat truk Supplier tiba, buka **Penerimaan Barang** (`/goods-receipt`) lalu cocokan fisik barang dengan dokumen.

### 4. Admin Kasir & Admin Pengadaan (Operasional Inti)
**Tugas Utama:** Melakukan fungsi kasir Koperasi (Point of Sale) untuk memotong stok dan membuat tagihan dapur.
- **Memproses Order menjadi Tagihan:**
  - Buka **Input Transaksi** (`/pos`). 
  - Masukkan nama PIC Dapur pembeli.
  - Pilih produk-produk yang akan dikirim (sesuai daftar PR yang disepakati).
  - Klik **Proses Transaksi**. Ini akan memotong stok secara riil dan membuat *Invoice* berstatus *Unpaid*.
- **Memperbarui Harga Barang:**
  - Buka **Stok Gudang** (`/products`). Cari produk yang harganya naik/turun, klik Edit, sesuaikan **Harga Modal** dan **Harga Jual**.
- **Manajemen Harga Masa Depan (Future Price):**
  - Jika ada kebijakan perubahan harga efektif di hari Senin depan, edit produk tersebut dan isi bagian **Harga Baru (Future Price)**. 

### 5. Super Admin / Manager
**Tugas Utama:** Pengawasan penuh, kontrol akses, dan *Approve* aktivitas penting.
- **Monitoring Menyeluruh:** Mengakses semua halaman, membaca semua laporan di `/reports`.
- **Ganti Role Secara Dinamis:** Menekan tombol icon **Ganti Role** di Sidebar bagian kiri bawah untuk berpindah peran dan menguji fitur (misal: menjadi *Keuangan* atau *PIC Dapur*).
- **Menerapkan Harga Baru (Apply Future Prices):**
  - Setiap pergantian minggu (Hari Minggu/Senin pagi), buka **Dashboard Utama** (`/`). 
  - Cari panel manajemen harga dan tekan **Terapkan Harga Baru** untuk meresmikan harga khusus (Future Price) menjadi Harga Aktif secara masal.

## 7. Kamus Istilah (Glossary) untuk Pemula

Bagi pengguna yang baru menggunakan sistem aplikasi, berikut adalah arti dari singkatan atau istilah yang sering muncul di dalam sistem:

- **Invoice**: Bukti tagihan / faktur penjualan. Di sistem ini, Invoice diterbitkan saat Koperasi mengirim barang ke Dapur.
- **PR (Purchase Request)**: Surat permintaan barang. Saat Dapur butuh bahan baku, mereka membuat PR untuk meminta Koperasi menyediakannya.
- **PO (Purchase Order)**: Surat pesanan resmi dari Koperasi kepada *Supplier* (pihak luar/vendor) untuk membeli barang dalam jumlah besar.
- **Restock**: Proses mengisi ulang atau menambah jumlah stok barang di gudang Koperasi.
- **Talangan (Reimbursement)**: Uang ganti rugi. Apabila Dapur terpaksa belanja sendiri ke pasar lokal memakai uang pribadi, Dapur bisa mengajukan klaim agar uangnya diganti oleh Koperasi.
- **Retur**: Proses mengembalikan barang ke Koperasi karena rusak, kadaluarsa, atau tidak sesuai pesanan.
- **Harga Modal (COGS)**: Harga beli asli Koperasi dari Supplier.
- **Harga Jual**: Harga barang yang ditagihkan Koperasi kepada Dapur.

## 8. Solusi Kendala Umum (FAQ & Troubleshooting)

**1. "Mengapa menu di layar saya lebih sedikit dari teman saya?"**
- **Jawaban**: Sistem ini sangat pintar dan mengunci menu berdasarkan *Role* (Jabatan) Anda saat Anda login. Jika Anda login sebagai "Driver", Anda hanya akan melihat menu Surat Jalan. Pastikan Anda memilih jabatan yang benar saat baru masuk aplikasi.

**2. "Bagaimana jika kasir salah memasukkan nama barang atau jumlah pesanan ke Dapur?"**
- **Jawaban**: Jika transaksi sudah terlanjur diproses dan menjadi *Invoice*, kasir tidak bisa menghapusnya secara sembarangan untuk mencegah kecurangan. Kasir harus melaporkan ke Manajer / Super Admin agar transaksi tersebut dibatalkan atau Dapur melakukan prosedur **Ajukan Retur**.

**3. "Kenapa saat saya ubah Harga Barang di pengaturan, harga di Kasir tidak berubah?"**
- **Jawaban**: Pastikan Anda mengubah pada kolom **Harga Jual**, bukan kolom "Harga Masa Depan (Future Price)". Harga Masa Depan hanya akan aktif jika Super Admin menekan tombol "Terapkan Harga Baru" pada hari Minggu/Senin.

**4. "Fitur AI Import di Dapur sering gagal atau bingung membaca pesanan saya. Apa solusinya?"**
- **Jawaban**: Meskipun AI ini cerdas, usahakan mengetik dengan nama barang dan satuan yang jelas. Hindari bahasa gaul atau singkatan aneh. 
  - ❌ *Salah: "Minyak 2, Telur 1, garem bks 5"*
  - ✅ *Benar: "Minyak goreng 2 jerigen, telur ayam 1 peti, garam halus 5 bungkus"*
