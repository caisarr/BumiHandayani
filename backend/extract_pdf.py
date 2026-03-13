import pdfplumber
import json
import re
from collections import defaultdict

# Mapping Koperasi berdasarkan data issuers -> Kode Akun Kas
koperasi_mapping = {
    "BAHARI BERDIKARI": "1-1101",   # Koperasi 1 - Kas-Jepara
    "SATU ASA": "1-1105",           # Koperasi 2 - Kas-Tegal
    "PERSATUAN BHAKTI": "1-1103",   # Koperasi 3 - Kas-Grobogan
    "BERSATU MAKMUR": "1-1106",     # Koperasi 4 - Kas-Demak
    "BHAKTI SENTOSA": "1-1104"      # Koperasi 5 - Kas-Kebumen
}

# Daftar nama driver/operasional untuk Beban Transportasi Operasional (6-2500)
nama_transportasi = [
    "SUNGKAR SURYO SAPUTRO",
    "RISDIANTO",
    "JUMAWAN",
    "IKHWAN ANGGORO"
]

# Daftar nama penerima untuk Pembelian Produksi Susu (5-1200)
nama_produksi_susu = [
    "AMANDA ODIVIANI",
    "ANDINA LUN FELITA"
]

# Daftar nama terkait kerugian penipuan (6-3100)
nama_penipuan = [
    "MOHAMMAD ANGGA"
]

def generate_monthly_journals(pdf_path):
    monthly_data = defaultdict(list)
    seen_keys = set()  # Untuk mencegah duplikat transaksi
    print(f"Mulai membaca {pdf_path}...")
    
    with pdfplumber.open(pdf_path) as pdf:
        total_pages = len(pdf.pages)
        print(f"Total halaman: {total_pages}")
        for idx, page in enumerate(pdf.pages):
            if idx % 10 == 0:
                print(f"Sedang memproses halaman {idx+1}/{total_pages}...")
            text = page.extract_text()
            if not text: 
                continue
            
            # Memisahkan blok teks berdasarkan pola tanggal DD/MM/YYYY
            blocks = re.split(r'(?=\d{2}/\d{2}/\d{4})', text)
            
            for block in blocks:
                date_match = re.search(r'(\d{2})/(\d{2})/(\d{4})', block)
                amount_match = re.search(r'IDR\s+([0-9,]+\.\d{2})', block)
                
                if not (date_match and amount_match):
                    continue

                day, month, year = date_match.groups()
                formatted_date = f"{year}-{month}-{day}"
                amount = int(float(amount_match.group(1).replace(',', '')))
                
                # Mendeteksi uang Masuk (Credit) atau Keluar (Debit) dari mutasi bank
                is_credit = "Credit Account No" in block
                
                # ==========================================
                # PERBAIKAN: EKSTRAKSI DESKRIPSI MULTI-BARIS
                # ==========================================
                desc_lines = block.split('\n')
                description = "Transaksi Bank"
                desc_parts = []
                desc_started = False
                ref_no = None
                
                for line in desc_lines:
                    if "Reference No" in line:
                        ref_no = line.replace("Reference No", "").strip()
                    
                    if "Transaction Description" in line:
                        desc_started = True
                        desc_parts.append(line.replace("Transaction Description", "").strip())
                    elif desc_started:
                        # Berhenti jika mencapai field bawaan bank lainnya
                        if any(x in line for x in ["Reference No", "Cheque Number", "Transaction Ticket", "Details:"]):
                            desc_started = False
                        elif line.strip():
                            desc_parts.append(line.strip())
                
                if desc_parts:
                    description = " ".join(desc_parts)
                
                desc_upper = description.upper()
                
                # ==========================================
                # PERBAIKAN CEK DUPLIKAT: 
                # Jangan hapus transaksi beda jika Reference No "-" (sering terjadi pada fee bank)
                # ==========================================
                if ref_no and ref_no != "-":
                    if ref_no in seen_keys:
                        continue
                    seen_keys.add(ref_no)
                
                # ==========================================
                # LOGIKA PENENTUAN AKUN SESUAI ATURAN
                # ==========================================
                
                if is_credit: 
                    # JIKA UANG MASUK (Penerimaan)
                    debit_acc = "1-1102"  # SELALU Kas-Semarang untuk uang masuk
                    
                    # Cek Setor Tunai / ATM -> Modal
                    keyword_modal = ["SETOR TUNAI", "SETOR ATM", "CASH DEPOSIT", "CDM", "SETORAN TUNAI"]
                    if any(k in desc_upper for k in keyword_modal):
                        credit_acc = "3-1100"  # Akun Modal
                    else:
                        # Cek remark: apakah ada nama koperasi? -> kode akun koperasi jadi KREDIT
                        credit_acc = "4-1100"  # Default: Pendapatan Umum
                        for keyword, acc_code in koperasi_mapping.items():
                            if keyword in desc_upper:
                                credit_acc = acc_code  # Akun koperasi terkait jadi KREDIT
                                break
                
                else: 
                    # JIKA UANG KELUAR (Pengeluaran)
                    credit_acc = "1-1102"  # Nilai default sumber dana: Kas-Semarang
                    
                    # Keyword cicilan/angsuran mobil
                    keyword_cicilan_mobil = ["CICILAN", "ANGSURAN", "MOBIL", "LEASING", "FIF", "ACC ", " OTO ", "KREDITPLUS", "BAF "]
                    is_cicilan_mobil = any(k in desc_upper for k in keyword_cicilan_mobil)
                    
                    # Keyword pembayaran/pembelian umum
                    keyword_pembelian = ["PEMBAYARAN", "PEMBELIAN", "PAYMENT", "PAY ", "BAYAR", "BELI", "PURCHASE"]
                    is_pembayaran = any(k in desc_upper for k in keyword_pembelian)
                    
                    # Deteksi Biaya Admin (Kata Kunci)
                    keyword_admin = ["ADMIN", "FEE", "ADM ", "PAJAK", "BIAYA BANK", "TAX"]
                    is_admin_desc = any(k in desc_upper for k in keyword_admin)
                    
                    # Aturan 1: Kerugian Penipuan
                    if any(nama in desc_upper for nama in nama_penipuan):
                        debit_acc = "6-3100"
                    
                    # Aturan 2: Pembelian Produksi Susu
                    elif any(nama in desc_upper for nama in nama_produksi_susu):
                        debit_acc = "5-1200"
                    
                    # Aturan 3: Beban Transportasi Operasional (nama driver)
                    elif any(nama in desc_upper for nama in nama_transportasi):
                        debit_acc = "6-2500"
                    
                    # Aturan 4: Beban Gaji
                    elif "GAJI" in desc_upper or "SALARY" in desc_upper:
                        debit_acc = "6-1500"
                    
                    # Aturan 5: Talangan/Pembelian
                    elif "TALAN" in desc_upper or "TALANGAN" in desc_upper:
                        debit_acc = "5-1100"
                    
                    # Aturan 6: Beban Sewa Mobil
                    elif "SEWA MOBIL" in desc_upper or "RENTAL MOBIL" in desc_upper:
                        debit_acc = "6-1700"
                    
                    # Aturan 7: Beban Angsuran Mobil
                    elif is_cicilan_mobil:
                        debit_acc = "6-2700"
                    
                    # Aturan 8: Beban Transportasi Toll
                    elif "TOLL" in desc_upper or "TOL " in desc_upper or "E-TOLL" in desc_upper:
                        debit_acc = "6-2300"
                    
                    # ==========================================================
                    # PERBAIKAN ATURAN 9: BEBAN ADMIN STRICT HANYA UNTUK NOMINAL TERTENTU
                    # ==========================================================
                    elif is_admin_desc or amount in (1, 2500, 3000, 6200):
                        if amount in (1, 2500, 3000, 6200):
                            debit_acc = "9-1100"
                        else:
                            debit_acc = ""  # Tolak dan kosongkan jika nominal selain yang di atas
                    
                    # Aturan 10: Pembayaran/pembelian umum BUKAN cicilan mobil
                    elif is_pembayaran and not is_cicilan_mobil:
                        debit_acc = "5-1100"
                    
                    # Default: kosong untuk diisi manual atau AI
                    else:
                        debit_acc = ""
                
                # Kelompokkan ke bulan bersangkutan (YYYY-MM)
                month_key = f"{year}-{month}"
                monthly_data[month_key].append({
                    "transaction_date": formatted_date,
                    "description": description.strip()[:150], # Mencegah teks terlalu panjang
                    "debit_account_code": debit_acc,
                    "credit_account_code": credit_acc,
                    "amount": amount
                })

    # Simpan ke file JSON per bulan
    print("\nMenyimpan hasil ekstraksi...")
    for month, transactions in monthly_data.items():
        filename = f"jurnal_mutasi_{month}.json"
        with open(filename, "w", encoding='utf-8') as f:
            json.dump(transactions, f, indent=2, ensure_ascii=False)
        print(f"✅ Berhasil menyimpan {len(transactions)} transaksi ke file: {filename}")

if __name__ == "__main__":
    import sys
    if len(sys.argv) < 2:
        print("Penggunaan: python extract_pdf.py <nama_file.pdf>")
    else:
        pdf_file = sys.argv[1]
        try:
            generate_monthly_journals(pdf_file)
        except FileNotFoundError:
            print(f"File {pdf_file} tidak ditemukan!")
        except Exception as e:
            print(f"Terjadi kesalahan: {str(e)}")