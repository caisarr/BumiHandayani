import pandas as pd

# Pastikan nama file ini sama persis dengan nama file Excel di komputer Anda
file_jan = "Laporan_2026-01-01_2026-01-31 (1).xlsx"
file_feb = "Laporan_2026-02-01_2026-02-28 (1).xlsx"

print("Membaca file Excel...")
# Membaca spesifik sheet "Jurnal Umum", header ada di baris ke-4 (index 3)
df_jan = pd.read_excel(file_jan, sheet_name="Jurnal Umum", header=3)
df_feb = pd.read_excel(file_feb, sheet_name="Jurnal Umum", header=3)

# Gabungkan data Januari dan Februari
df_all = pd.concat([df_jan, df_feb], ignore_index=True)

entries = []
current_entry = None

print("Memproses baris transaksi...")
# Mengelompokkan baris yang berurutan menjadi 1 Jurnal Double-Entry
for idx, row in df_all.iterrows():
    if pd.isna(row.get('DATE')) and pd.isna(row.get('FILE')):
        continue
        
    date = str(row['DATE']).strip()
    # Membersihkan datetime jika terbaca sebagai timestamp '2026-01-01 00:00:00'
    if " " in date:
        date = date.split(" ")[0]
        
    desc = str(row['FILE']).strip().replace("'", "''")  # Mencegah error tanda kutip di SQL
    ref = str(row['REF']).strip()
    
    # Format nominal angka
    debit = str(row['DEBET']).replace(',', '').replace('-', '0').strip()
    credit = str(row['CREDIT']).replace(',', '').replace('-', '0').strip()
    
    try: debit = float(debit)
    except: debit = 0.0
    
    try: credit = float(credit)
    except: credit = 0.0
    
    # Jika tanggal atau deskripsi berubah, ini adalah jurnal baru
    if current_entry is None or current_entry['date'] != date or current_entry['desc'] != desc:
        if current_entry is not None:
            entries.append(current_entry)
        current_entry = {'date': date, 'desc': desc, 'lines': []}
        
    if ref.lower() != "nan" and ref != "":
        current_entry['lines'].append({
            'account_code': ref,
            'debit': debit,
            'credit': credit
        })

if current_entry:
    entries.append(current_entry)

print(f"Total Jurnal Terdeteksi: {len(entries)}")
print("Membuat file SQL...")

# Membuat syntax SQL (Memanfaatkan CTE "WITH" agar aman di Supabase)
with open("restore_jurnal_jan_feb.sql", "w", encoding="utf-8") as f:
    for entry in entries:
        if not entry['lines']: continue
        
        f.write("WITH new_journal AS (\n")
        f.write(f"    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('{entry['date']}', '{entry['desc']}', 'MANUAL') RETURNING id\n")
        f.write(")\n")
        f.write("INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)\n")
        
        line_sqls = []
        for line in entry['lines']:
            line_sqls.append(f"SELECT id, '{line['account_code']}', {line['debit']}, {line['credit']} FROM new_journal")
            
        f.write(" UNION ALL\n".join(line_sqls) + ";\n\n")

print("Selesai! File 'restore_jurnal_jan_feb.sql' berhasil dibuat.")