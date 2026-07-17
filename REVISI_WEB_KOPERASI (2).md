# Jobdesk

|Jabatan|Tugas Utama|Input ke Website|Output/Monitoring|
|---|---|---|---|
|Manager|Menyetujui pembelian, memantau operasional, mengawasi stok dan keuangan|Approval PR, Approval PO, Approval pengeluaran besar|Dashboard KPI, stok kritis, pengeluaran, profit|
|Bendahara|Mengelola kas dan bank, membayar supplier, mengontrol hutang|Input pembayaran, upload bukti transfer, rekonsiliasi bank|Laporan kas, hutang supplier, arus kas|
|Akuntan|Membuat jurnal, laporan keuangan|Posting jurnal, closing bulanan, penyesuaian|Neraca, laba rugi, buku besar|
|Administrasi Pengadaan|Mengumpulkan pesanan dapur, membuat PR dan PO|Input pesanan dapur, membuat PR, membuat PO|Daftar kebutuhan pembelian|
|Bagian Pengadaan (Purchasing)|Memilih supplier, negosiasi harga, melakukan pemesanan|Input supplier, harga beli, estimasi pengiriman|Monitoring PO dan supplier|
|Penerimaan Barang|Memeriksa barang datang dan kesesuaiannya|Input penerimaan barang, barang rusak/kurang, upload foto|Berita acara penerimaan, retur supplier|
|Penata Barang (Gudang)|Menyimpan barang, mengelola stok, stock opname|Input lokasi penyimpanan, mutasi stok, hasil stock opname|Laporan persediaan|
|Driver|Mengirim barang ke dapur|Update status pengiriman, upload foto serah terima|Tracking pengiriman|
|Office Boy (OB)|Kebersihan gudang dan membantu operasional gudang|Checklist kebersihan dan fasilitas|Monitoring kebersihan dan fasilitas|

# Alur

|Tahap|Penanggung Jawab|Aktivitas|
|---|---|---|
|1|Dapur MBG|Input kebutuhan mingguan setiap Jumat di fi|
|2|Administrasi Pengadaan|Verifikasi kebutuhan seluruh dapur|
|3|Sistem|Menggabungkan kebutuhan seluruh dapur|
|4|Administrasi Pengadaan|Membuat Purchase Request (PR)|
|5|Manager|Approval Purchase Request|
|6|Purchasing|Memilih supplier dan membuat PO|
|7|Manager|Approval PO|
|8|Supplier|Mengirim barang|
|9|Penerimaan Barang|Cek kuantitas dan kualitas barang|
|10|Gudang|Menyimpan dan mengelola stok|
|11|Gudang|Menyiapkan barang untuk distribusi|
|12|Driver|Mengirim ke dapur|
|13|Dapur|Konfirmasi penerimaan barang|
|14|Bendahara|Melakukan pembayaran supplier|
|15|Akuntan|Membukukan transaksi dan membuat laporan|

# REVISI

||Modul|Revisi|Keterangan|
|---|---|---|---|
|1|Dashboard|-||
|2|Penjualan|isinya Riwayat Transaksi agar lebih mudah dan cepat diakses|Tambahan|
|3|Riwayat Transaksi|tambah fitur download massal, krn sekarang setiap inv lunas para dapur minta di downloadin dan website Cuma bisa download satusatu||
|4|Input Transaksi|-||
|5|Master Supplier|Data supplier, kontak, dll|BELUM DITAMBAHKAN|
|6|Master Dapur|Data 25 dapur MBG, alamat dapur, nama dan no telp  pic|BELUM DITAMBAHKAN|
|7|Permintaan Dapur|Input kebutuhan mingguan (bisa otomatis update dan jadi surat jalan, inv)|BELUM DITAMBAHKAN|
|8|Purchase Request (PR)|Data otomatis dari permintaan dapur sesuai dengan kategorinya<br>digunakn untuk Pembuatan dan approval PR|BELUM DITAMBAHKAN|
|9|Purchase Order (PO)|Data otomtis dari PR yang telah disetujui oleh manager dan digunakan untuk acuan data penerimaan barang dan surat jalan|BELUM DITAMBAHKAN|
|10|Surat jalan|Data otomatis dr penerimaan barang yang sudh di ceklis oleh tim ||
|11|Penerimaan Barang |Data berdasarkan PO diurutkan sesuai masing masing supplier, ada ceklist untuk menyesuaikan qty dan harga barang yang diterima dari supplier ke koperasi. Harus otomatis update pada fitur inventory|BELUM DITAMBAHKAN|
|12|Inventory|terdapat Stok, mutasi menggunakan metode FIFO <br>NB = Kategori buah dan sayur expired otomatis 3 hari|BELUM DITAMBAHKAN|
|13|Distribusi|menggunakan dasar data Surat Jalan, PIC Dapur dapat mengedit qty jika yang diterima tidak sesuai (harus melampirkan foto)||
|14|Talangan|Dapur bisa mengisi barang talangan berdasarkan surat jalan yang telah terbit yang akan otomatis menambah barang di inv pada tanggal talangan setelah approve bendahara. (harus ada lampiran nota)|BELUM DITAMBAHKAN|
|15|Retur||Belum bisa cek krn aalur sebelumnya belum sesuai|
|16|Invoice|INV otomatis berdasarkan surat jalan yang telaah otomtis dikurangi retur dan ditambah talangan|Belum bisa cek krn aalur sebelumnya belum sesuai|
|17|Hutang Supplier|Data hutang berdasarkan PO yang belum di ceklis pembayaranya oleh bendahara digunakan untuk Monitoring hutang dan jatuh tempo|Belum bisa cek krn aalur sebelumnya belum sesuai|
|18|Notifikasi|Stok minimum (5 pcs), jatuh tempo, barang expired||
|||||
|||||

# akses fitur

|Fitur|Manager|Bendahara|Akuntan|Admin Pengadaan|Purchasing|Penerimaan|Gudang|Driver|
|---|---|---|---|---|---|---|---|---|
|Dashboard|✓|✓|✓|✓|✓|✓|✓|✓|
|Input Permintaan Dapur|-|-|-|✓|-|-|-|-|
|Buat PR|Approval|-|-|✓|-|-|-|-|
|Buat PO|Approval|-|-|-|✓|-|-|-|
|Penerimaan Barang|View|-|View|-|View|✓|-|-|
|Inventory|View|-|View|-|-|-|✓|-|
|Delivery Order|View|-|-|-|-|-|✓|-|
|Tracking Pengiriman|View|-|-|-|-|-|View|✓|
|Pembayaran Supplier|View|✓|View|-|-|-|-|-|
|Jurnal & Laporan|View|View|✓|-|-|-|-|-|

# dashboard

|Kategori|Informasi yang Ditampilkan||||||
|---|---|---|---|---|---|---|
|Ringkasan Hari Ini|Jumlah PO dibuat, barang diterima, pengiriman selesai, pengeluaran hari ini||||||
|Stok Gudang|Total nilai persediaan, jumlah item, stok kritis, stok habis||||||
|Pembelian|Total pembelian bulan berjalan, jumlah PO outstanding, supplier aktif||||||
|Pengiriman|Jumlah pengiriman hari ini, dalam perjalanan||||||
|Keuangan|Saldo kas, saldo bank, hutang supplier, pengeluaran bulan berjalan||||||
|Dapur MBG|Jumlah dapur aktif, dapur yang belum input kebutuhan, dapur yang belum menerima barang||||||
|Approval|PR menunggu approval, PO menunggu approval, pengeluaran menunggu approval||||||
|Notifikasi|Barang hampir habis, barang mendekati expired, hutang jatuh tempo||||||
||||||||
||||||||
||||||||
||||||||
|1. RINGKASAN STOK|||||||
||||||||
|Menampilkan total nilai persediaan barang yang masih tersedia di gudang berdasarkan metode FIFO (First In First Out).|||||||
||||||||
|Perhitungan|||||||
||||||||
|Nilai persediaan dihitung dari jumlah stok yang tersedia dikalikan harga beli sesuai urutan pembelian terakhir yang masih tersisa berdasarkan metode FIFO.|||||||
||||||||
|Informasi yang Ditampilkan|||||||
||||||||
|Total Nilai Persediaan Saat Ini|||||||
|Total Jenis Barang|||||||
|Total Kuantitas Barang|||||||
|Jumlah Barang di Bawah Stok Minimum|||||||
||||||||
|Saat Nilai Diklik|||||||
||||||||
|Sistem menampilkan rincian:|||||||
||||||||
|Kode Barang|Nama Barang|Kategori|Qty Tersedia|Satuan|Harga FIFO|Nilai Persediaan|
||||||||
|Fitur Tambahan|||||||
||||||||
|Filter berdasarkan gudang.|||||||
|Filter berdasarkan kategori barang.|||||||
|Pencarian barang.|||||||
|Riwayat mutasi barang.|||||||
|Informasi stok minimum.|||||||
|Informasi stok opname terakhir.|||||||
|Export Excel dan PDF.|||||||
||||||||
||||||||
||||||||
|2. PEMBELIAN|||||||
||||||||
|Menampilkan total nilai pembelian barang yang telah dilakukan dalam periode berjalan.|||||||
||||||||
|Perhitungan|||||||
||||||||
|Akumulasi seluruh transaksi pembelian yang telah disetujui dan dicatat dalam sistem.|||||||
||||||||
|Informasi yang Ditampilkan|||||||
||||||||
|Total Nilai Pembelian|||||||
|Jumlah Transaksi Pembelian|||||||
|Jumlah Supplier Aktif|||||||
||||||||
|Saat Nilai Diklik|||||||
||||||||
|Sistem menampilkan rincian:|||||||
||||||||
|Tanggal|Nomor PO|Nomor Invoice|Supplier|Nilai Pembelian|Status Pembayaran||
||||||||
|Fitur Tambahan|||||||
||||||||
|Filter tanggal.|||||||
|Filter supplier.|||||||
|Filter status pembayaran.|||||||
|Melihat dokumen PO.|||||||
|Melihat invoice supplier.|||||||
|Melihat bukti penerimaan barang.|||||||
|Export Excel dan PDF.|||||||
||||||||
|Status Pembayaran|||||||
||||||||
|Belum Dibayar|||||||
|Dibayar Sebagian|||||||
|Lunas|||||||
||||||||
||||||||
||||||||
|3. HUTANG USAHA|||||||
||||||||
|Menampilkan total kewajiban perusahaan kepada supplier yang belum dibayarkan.|||||||
||||||||
|Perhitungan|||||||
||||||||
|Total invoice pembelian yang belum lunas dikurangi pembayaran yang sudah dilakukan.|||||||
||||||||
|Informasi yang Ditampilkan|||||||
||||||||
|Total Hutang Outstanding|||||||
|Jumlah Supplier yang Memiliki Hutang|||||||
|Hutang Jatuh Tempo|||||||
||||||||
|Saat Nilai Diklik|||||||
||||||||
|Sistem menampilkan rincian:|||||||
||||||||
|Supplier|Nomor Invoice|Tanggal Invoice|Jatuh Tempo|Nilai Invoice|Sudah Dibayar|Sisa Hutang|
||||||||
|Fitur Tambahan|||||||
||||||||
|Aging Hutang:|||||||
|Belum Jatuh Tempo|||||||
|1–30 Hari|||||||
|31–60 Hari|||||||
|61–90 Hari|||||||
||||||||
|90 Hari|||||||
||||||||
|Riwayat pembayaran.|||||||
|Reminder hutang jatuh tempo.|||||||
|Export Excel dan PDF.|||||||
||||||||
||||||||
||||||||
|4. PENJUALAN|||||||
||||||||
|Menampilkan total nilai penjualan barang kepada pelanggan dalam periode berjalan.|||||||
||||||||
|Perhitungan|||||||
||||||||
|Akumulasi seluruh invoice penjualan yang telah diterbitkan.|||||||
||||||||
|Informasi yang Ditampilkan|||||||
||||||||
|Total Penjualan|||||||
|Jumlah Invoice Penjualan|||||||
|Jumlah Pelanggan Aktif|||||||
||||||||
|Saat Nilai Diklik|||||||
||||||||
|Sistem menampilkan rincian:|||||||
||||||||
|Tanggal|Nomor Invoice|Pelanggan|Nilai Penjualan|HPP|Profit|Status Pembayaran|
||||||||
|Fitur Tambahan|||||||
||||||||
|Filter pelanggan.|||||||
|Filter tanggal.|||||||
|Filter status pembayaran.|||||||
|Melihat detail invoice.|||||||
|Melihat detail barang yang dijual.|||||||
|Export Excel dan PDF.|||||||
||||||||
|Status Pembayaran|||||||
||||||||
|Belum Dibayar|||||||
|Dibayar Sebagian|||||||
|Lunas|||||||
||||||||
||||||||
||||||||
|5. PIUTANG USAHA|||||||
||||||||
|Menampilkan total tagihan pelanggan yang belum diterima pembayarannya.|||||||
||||||||
|Perhitungan|||||||
||||||||
|Total invoice penjualan yang belum lunas dikurangi pembayaran yang sudah diterima.|||||||
||||||||
|Informasi yang Ditampilkan|||||||
||||||||
|Total Piutang Outstanding|||||||
|Jumlah Pelanggan Berhutang|||||||
|Piutang Jatuh Tempo|||||||
||||||||
|Saat Nilai Diklik|||||||
||||||||
|Sistem menampilkan rincian:|||||||
||||||||
|Pelanggan|Nomor Invoice|Tanggal Invoice|Jatuh Tempo|Nilai Invoice|Sudah Dibayar|Sisa Piutang|
||||||||
|Fitur Tambahan|||||||
||||||||
|Aging Piutang:|||||||
|Belum Jatuh Tempo|||||||
|1–30 Hari|||||||
|31–60 Hari|||||||
|61–90 Hari|||||||
||||||||
|90 Hari|||||||
||||||||
|Riwayat pembayaran pelanggan.|||||||
|Reminder penagihan.|||||||
|Export Excel dan PDF.|||||||
||||||||
||||||||
||||||||
|6. TOTAL KAS SAAT INI|||||||
||||||||
|Menampilkan total saldo kas dan bank perusahaan secara real-time.|||||||
||||||||
|Perhitungan|||||||
||||||||
|Saldo seluruh akun kas dan bank berdasarkan transaksi penerimaan dan pengeluaran yang telah dicatat.|||||||
||||||||
|Informasi yang Ditampilkan|||||||
||||||||
|Total Kas dan Bank|||||||
|Saldo Kas Kecil|||||||
|Saldo Kas Operasional|||||||
|Saldo Rekening Bank|||||||
||||||||
|Saat Nilai Diklik|||||||
||||||||
|Sistem menampilkan rincian:|||||||
||||||||
|Nama Akun|Jenis|Saldo Saat Ini|||||
|Kas Kecil|Kas|Rp xxx|||||
|BCA Operasional|Bank|Rp xxx|||||
|Mandiri Operasional|Bank|Rp xxx|||||
||||||||
|Fitur Tambahan|||||||
||||||||
|Riwayat mutasi kas.|||||||
|Riwayat mutasi bank.|||||||
|Filter periode.|||||||
|Filter akun.|||||||
|Rekonsiliasi bank.|||||||
|Export Excel dan PDF.|||||||
||||||||
|Jenis Transaksi yang Mempengaruhi Saldo Kas|||||||
||||||||
|Pembayaran pelanggan.|||||||
|Pembayaran hutang supplier.|||||||
|Pembelian tunai.|||||||
|Penjualan tunai.|||||||
|Pengeluaran operasional.|||||||
|Transfer antar rekening.|||||||
|Setoran modal.|||||||
|Penarikan dana.|||||||
