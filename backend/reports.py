import pandas as pd
import io
import json  # <--- WAJIB ADA
from database import supabase
from datetime import datetime

# --- HELPER: PEMBERSIH JSON ANTI PELURU ---
def clean_for_json(df):
    """
    Menggunakan engine internal Pandas untuk konversi JSON.
    Ini menjamin NaN otomatis jadi null, dan Tanggal jadi format ISO.
    Sangat aman untuk API Frontend.
    """
    if df.empty:
        return []
    
    # 1. Konversi ke string JSON (Pandas menangani NaN -> null otomatis)
    json_str = df.to_json(orient='records', date_format='iso')
    
    # 2. Kembalikan sebagai List of Dicts Python
    return json.loads(json_str)

# --- 1. LOGIKA PENGAMBILAN DATA (CORE) ---

def get_data_for_worksheet(end_date):
    """
    Mengambil saldo akhir semua akun per end_date untuk dibuatkan Neraca Lajur (Worksheet).
    """
    # Ambil Master Akun
    accounts = supabase.table("chart_of_accounts").select("*").order("account_code").execute().data
    df_acc = pd.DataFrame(accounts)
    
    # Ambil Semua Jurnal Lines sampai end_date
    lines_res = supabase.table("journal_lines").select(
        "account_code, debit_amount, credit_amount, journal_entries!inner(transaction_date)"
    ).lte("journal_entries.transaction_date", end_date).execute()
    
    df_lines = pd.DataFrame(lines_res.data)

    worksheet_rows = []
    
    if df_acc.empty:
        return pd.DataFrame()

    # OPTIMASI: Hitung total per akun menggunakan GroupBy (Jauh lebih cepat daripada filter di dalam loop)
    if not df_lines.empty:
        # Group by account_code dan sum debit/credit
        grouped = df_lines.groupby('account_code')[['debit_amount', 'credit_amount']].sum().reset_index()
        # Merge dengan master akun (Left Join) agar akun tanpa transaksi tetap muncul
        df_merged = pd.merge(df_acc, grouped, on='account_code', how='left').fillna(0)
    else:
        df_merged = df_acc.copy()
        df_merged['debit_amount'] = 0.0
        df_merged['credit_amount'] = 0.0

    for _, row in df_merged.iterrows():
        code = row['account_code']
        name = row['account_name']
        ac_type = row['account_type']
        
        total_debit = row['debit_amount']
        total_credit = row['credit_amount']
            
        balance = total_debit - total_credit
        
        # Tentukan Group Num (Opsional)
        type_num = 1
        if ac_type == 'Liability': type_num = 2
        elif ac_type == 'Equity': type_num = 3
        elif ac_type == 'Revenue': type_num = 4
        elif ac_type == 'Expense': type_num = 5

        # --- LOGIKA NERACA LAJUR ---
        tb_d = balance if balance > 0 else 0
        tb_k = abs(balance) if balance < 0 else 0
        
        # Adjusted Trial Balance
        adj_bal = balance
        adj_d = adj_bal if adj_bal > 0 else 0
        adj_k = abs(adj_bal) if adj_bal < 0 else 0
        
        # Distribusi ke IS / BS
        is_d = 0; is_k = 0
        bs_d = 0; bs_k = 0
        
        if ac_type in ['Revenue', 'Expense']:
            is_d = adj_d; is_k = adj_k
        else:
            bs_d = adj_d; bs_k = adj_k
            
        worksheet_rows.append({
            "Kode Akun": code, "Nama Akun": name, "Tipe": ac_type, "Tipe_Num": type_num,
            "TB D": tb_d, "TB K": tb_k, 
            "AJP D": 0, "AJP K": 0, # Default 0
            "Net_Temp": balance,
            "Adj D": adj_d, "Adj K": adj_k, 
            "IS D": is_d, "IS K": is_k, 
            "BS D": bs_d, "BS K": bs_k
        })
        
    return pd.DataFrame(worksheet_rows)

def get_journal_detail(start_date, end_date):
    """Mengambil detail transaksi untuk Sheet Jurnal Umum"""
    res = supabase.table("journal_lines").select(
        "*, journal_entries!inner(transaction_date, invoice_number, description)"
    ).gte("journal_entries.transaction_date", start_date).lte("journal_entries.transaction_date", end_date).order("journal_entries(transaction_date)").execute()
    
    if not res.data: return pd.DataFrame()
    
    data = []
    for row in res.data:
        data.append({
            "transaction_date": row['journal_entries']['transaction_date'],
            "invoice_number": row['journal_entries'].get('invoice_number', '-'),
            "description_entry": row['journal_entries']['description'],
            "account_code": row['account_code'],
            # account_name nanti diisi via merge
            "debit_amount": row['debit_amount'],
            "credit_amount": row['credit_amount']
        })
    
    df_j = pd.DataFrame(data)
    
    if not df_j.empty:
        # 1. Ambil Nama Akun
        accs = supabase.table("chart_of_accounts").select("account_code, account_name").execute().data
        df_acc = pd.DataFrame(accs)
        
        # 2. Gabungkan
        df_j = pd.merge(df_j, df_acc, on="account_code", how="left")
        
        # 3. ATUR URUTAN KOLOM (PENTING: Nama Akun di Tengah)
        cols = [
            'transaction_date', 
            'invoice_number', 
            'description_entry', 
            'account_code', 
            'account_name',   
            'debit_amount', 
            'credit_amount'
        ]
        # Filter hanya kolom yang tersedia agar tidak error jika ada yang hilang
        available_cols = [c for c in cols if c in df_j.columns]
        df_j = df_j[available_cols]
        
    return df_j

def _process_financial_data(df_ws):
    """Helper: Mengolah data Worksheet menjadi Laba Rugi & Neraca yang rapi"""
    
    if df_ws.empty:
        return pd.DataFrame(), pd.DataFrame()

    # --- 1. LABA RUGI ---
    df_is_raw = df_ws[(df_ws['IS D'] != 0) | (df_ws['IS K'] != 0)].copy()
    
    rev_k = df_is_raw[df_is_raw['Tipe'] == 'Revenue']['IS K'].sum()
    rev_d = df_is_raw[df_is_raw['Tipe'] == 'Revenue']['IS D'].sum()
    total_revenue = rev_k - rev_d
    
    exp_d = df_is_raw[df_is_raw['Tipe'] == 'Expense']['IS D'].sum()
    exp_k = df_is_raw[df_is_raw['Tipe'] == 'Expense']['IS K'].sum()
    total_expense = exp_d - exp_k
    
    net_income = total_revenue - total_expense
    
    laba_rugi_rows = []
    laba_rugi_rows.append({"Deskripsi": "PENDAPATAN", "Jumlah": None})
    for _, row in df_is_raw[df_is_raw['Tipe'] == 'Revenue'].iterrows():
        val = row['IS K'] - row['IS D']
        laba_rugi_rows.append({"Deskripsi": row['Nama Akun'], "Jumlah": val})
    laba_rugi_rows.append({"Deskripsi": "TOTAL PENDAPATAN", "Jumlah": total_revenue})
    
    laba_rugi_rows.append({"Deskripsi": "", "Jumlah": None})
    laba_rugi_rows.append({"Deskripsi": "BEBAN", "Jumlah": None})
    for _, row in df_is_raw[df_is_raw['Tipe'] == 'Expense'].iterrows():
        val = row['IS D'] - row['IS K']
        laba_rugi_rows.append({"Deskripsi": row['Nama Akun'], "Jumlah": val})
    laba_rugi_rows.append({"Deskripsi": "TOTAL BEBAN", "Jumlah": total_expense})
    
    laba_rugi_rows.append({"Deskripsi": "", "Jumlah": None})
    laba_rugi_rows.append({"Deskripsi": "LABA BERSIH", "Jumlah": net_income})
    
    # --- 2. NERACA ---
    df_bs_raw = df_ws[(df_ws['BS D'] != 0) | (df_ws['BS K'] != 0)].copy()
    
    neraca_rows = []
    # ASET
    neraca_rows.append({"Deskripsi": "ASET", "Jumlah": None})
    total_aset = 0
    for _, row in df_bs_raw[df_bs_raw['Tipe'] == 'Asset'].iterrows():
        val = row['BS D'] - row['BS K']
        neraca_rows.append({"Deskripsi": row['Nama Akun'], "Jumlah": val})
        total_aset += val
    neraca_rows.append({"Deskripsi": "TOTAL ASET", "Jumlah": total_aset})
    
    # KEWAJIBAN
    neraca_rows.append({"Deskripsi": "", "Jumlah": None})
    neraca_rows.append({"Deskripsi": "KEWAJIBAN", "Jumlah": None})
    total_liab = 0
    for _, row in df_bs_raw[df_bs_raw['Tipe'] == 'Liability'].iterrows():
        val = row['BS K'] - row['BS D']
        neraca_rows.append({"Deskripsi": row['Nama Akun'], "Jumlah": val})
        total_liab += val
    neraca_rows.append({"Deskripsi": "TOTAL KEWAJIBAN", "Jumlah": total_liab})
    
    # MODAL
    neraca_rows.append({"Deskripsi": "", "Jumlah": None})
    neraca_rows.append({"Deskripsi": "MODAL", "Jumlah": None})
    total_modal = 0
    for _, row in df_bs_raw[df_bs_raw['Tipe'] == 'Equity'].iterrows():
        val = row['BS K'] - row['BS D']
        neraca_rows.append({"Deskripsi": row['Nama Akun'], "Jumlah": val})
        total_modal += val
    
    neraca_rows.append({"Deskripsi": "Laba Tahun Berjalan", "Jumlah": net_income})
    total_modal += net_income
    neraca_rows.append({"Deskripsi": "TOTAL MODAL", "Jumlah": total_modal})
    
    neraca_rows.append({"Deskripsi": "", "Jumlah": None})
    neraca_rows.append({"Deskripsi": "TOTAL KEWAJIBAN & MODAL", "Jumlah": total_liab + total_modal})
    
    return pd.DataFrame(laba_rugi_rows), pd.DataFrame(neraca_rows)

# --- 2. FUNGSI UTAMA (DIPANGGIL ENDPOINT) ---

def generate_financial_reports(start_date, end_date):
    """
    Digunakan oleh Frontend (JSON View).
    """
    # 1. Ambil Data Worksheet
    df_ws = get_data_for_worksheet(end_date)
    
    if df_ws.empty:
        return {"IS": [], "BS": []}
        
    # 2. Proses menjadi Laporan Rapi
    df_is, df_bs = _process_financial_data(df_ws)
    
    # 3. CLEAN JSON (Solusi Error 500)
    return {
        "IS": clean_for_json(df_is),
        "BS": clean_for_json(df_bs)
    }

def generate_excel_bytes(start_date, end_date):
    """
    Membuat file Excel Laporan Keuangan (Pro Version)
    Fitur: Header Styling, Borders, Rupiah Formatting.
    """
    output = io.BytesIO()
    
    # --- 1. AMBIL DATA ---
    df_ws = get_data_for_worksheet(end_date)
    df_is, df_bs = _process_financial_data(df_ws)
    df_journal = get_journal_detail(start_date, end_date)
    
    # --- 2. SETUP WRITER ---
    with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
        workbook = writer.book
        
        # --- 3. DEFINISI STYLE (FORMATTING) ---
        
        # Format Khusus Rupiah (Accounting Style)
        # Menampilkan: Rp 1.000.000 | (Rp 1.000.000) untuk minus | Rp - untuk nol
        rupiah_fmt_str = '_ "Rp"* #,##0_ ;_ "Rp"* -#,##0_ ;_ "Rp"* "-"_ ;_ @_ '
        
        # Judul Besar
        fmt_title = workbook.add_format({
            'bold': True, 'font_size': 14, 'align': 'center', 'valign': 'vcenter', 'font_name': 'Calibri'
        })
        fmt_subtitle = workbook.add_format({
            'italic': True, 'font_size': 11, 'align': 'center', 'font_name': 'Calibri'
        })
        
        # Header Tabel (Biru Tua, Teks Putih)
        fmt_header = workbook.add_format({
            'bold': True, 'bg_color': '#1f4e78', 'font_color': 'white', 
            'border': 1, 'align': 'center', 'valign': 'vcenter'
        })
        
        # Isi Tabel Biasa
        fmt_text = workbook.add_format({'border': 1, 'font_name': 'Calibri'})
        
        # Format Uang (Dengan RP)
        fmt_money = workbook.add_format({
            'border': 1, 
            'num_format': rupiah_fmt_str, 
            'font_name': 'Calibri'
        })
        
        fmt_date = workbook.add_format({
            'border': 1, 'num_format': 'dd/mm/yyyy', 'align': 'center', 'font_name': 'Calibri'
        })
        
        # Style Khusus Laporan (Neraca/Laba Rugi)
        fmt_section_head = workbook.add_format({
            'bold': True, 'bg_color': '#d9e1f2', 'border': 1, 'font_name': 'Calibri'
        })
        
        # Baris Total (Kuning, Bold, dengan RP)
        fmt_total_row = workbook.add_format({
            'bold': True, 'bg_color': '#fff2cc', 'border': 1, 
            'num_format': rupiah_fmt_str, 
            'font_name': 'Calibri'
        })
        
        fmt_total_label = workbook.add_format({
            'bold': True, 'bg_color': '#fff2cc', 'border': 1, 'font_name': 'Calibri'
        })

        # --- FUNGSI BANTUAN ---
        def write_report_header(worksheet, sheet_title, col_span):
            worksheet.merge_range(0, 0, 0, col_span, "KOPERASI TRISAKTI BHAKTI NUSANTARA", fmt_title)
            worksheet.merge_range(1, 0, 1, col_span, sheet_title, fmt_title)
            periode_str = f"Periode: {start_date} s/d {end_date}"
            worksheet.merge_range(2, 0, 2, col_span, periode_str, fmt_subtitle)

        # ==========================================
        # SHEET 1: WORKSHEET (NERACA LAJUR)
        # ==========================================
        ws_name = 'Kertas Kerja'
        df_ws.to_excel(writer, sheet_name=ws_name, startrow=4, index=False, header=False)
        worksheet = writer.sheets[ws_name]
        
        write_report_header(worksheet, "KERTAS KERJA (NERACA LAJUR)", len(df_ws.columns) - 1)
        
        for col_num, value in enumerate(df_ws.columns.values):
            worksheet.write(3, col_num, value, fmt_header)
            
        worksheet.set_column('A:B', 25) 
        # Terapkan format Rupiah ke kolom angka (D sampai O)
        worksheet.set_column('C:O', 18, fmt_money) 

        # ==========================================
        # SHEET 2: LABA RUGI
        # ==========================================
        lr_name = 'Laba Rugi'
        worksheet = workbook.add_worksheet(lr_name)
        writer.sheets[lr_name] = worksheet
        
        write_report_header(worksheet, "LAPORAN LABA RUGI", 1)
        
        worksheet.write(3, 0, "Keterangan", fmt_header)
        worksheet.write(3, 1, "Nilai (Rp)", fmt_header)
        
        row_idx = 4
        for index, row in df_is.iterrows():
            desc = str(row['Deskripsi'])
            val = row['Jumlah']
            
            if pd.isna(val) or val is None:
                if desc.strip() == "": 
                    row_idx += 1
                    continue
                worksheet.merge_range(row_idx, 0, row_idx, 1, desc, fmt_section_head)
            elif "TOTAL" in desc.upper() or "LABA" in desc.upper():
                worksheet.write(row_idx, 0, desc, fmt_total_label)
                worksheet.write(row_idx, 1, val, fmt_total_row) # Pakai Rupiah + Bold
            else:
                worksheet.write(row_idx, 0, desc, fmt_text)
                worksheet.write(row_idx, 1, val, fmt_money) # Pakai Rupiah
            
            row_idx += 1
            
        worksheet.set_column('A:A', 45)
        worksheet.set_column('B:B', 25)

        # ==========================================
        # SHEET 3: NERACA
        # ==========================================
        nr_name = 'Neraca'
        worksheet = workbook.add_worksheet(nr_name)
        writer.sheets[nr_name] = worksheet
        
        write_report_header(worksheet, "LAPORAN POSISI KEUANGAN (NERACA)", 1)
        
        worksheet.write(3, 0, "Keterangan", fmt_header)
        worksheet.write(3, 1, "Nilai (Rp)", fmt_header)
        
        row_idx = 4
        for index, row in df_bs.iterrows():
            desc = str(row['Deskripsi'])
            val = row['Jumlah']
            
            if pd.isna(val) or val is None:
                if desc.strip() == "": 
                    row_idx += 1
                    continue
                worksheet.merge_range(row_idx, 0, row_idx, 1, desc, fmt_section_head)
            elif "TOTAL" in desc.upper():
                worksheet.write(row_idx, 0, desc, fmt_total_label)
                worksheet.write(row_idx, 1, val, fmt_total_row)
            else:
                worksheet.write(row_idx, 0, desc, fmt_text)
                worksheet.write(row_idx, 1, val, fmt_money)
            
            row_idx += 1
            
        worksheet.set_column('A:A', 45)
        worksheet.set_column('B:B', 25)

        # ==========================================
        # SHEET 4: JURNAL UMUM
        # ==========================================
        ju_name = 'Jurnal Umum'
        
        if not df_journal.empty:
            df_journal.columns = ['Tanggal', 'No Invoice', 'Keterangan', 'Kode Akun', 'Nama Akun', 'Debit', 'Kredit']
            
            df_journal.to_excel(writer, sheet_name=ju_name, startrow=4, index=False, header=False)
            worksheet = writer.sheets[ju_name]
            
            write_report_header(worksheet, "RINCIAN JURNAL UMUM", len(df_journal.columns) - 1)
            
            for col_num, value in enumerate(df_journal.columns.values):
                worksheet.write(3, col_num, value, fmt_header)
            
            worksheet.set_column('A:A', 15, fmt_date)
            worksheet.set_column('B:C', 25, fmt_text)
            worksheet.set_column('D:D', 12, fmt_text)
            worksheet.set_column('E:E', 30, fmt_text)
            # Kolom Debit & Kredit pakai Rupiah
            worksheet.set_column('F:G', 20, fmt_money)
            
        else:
            worksheet = workbook.add_worksheet(ju_name)
            worksheet.write(0, 0, "Tidak ada transaksi", fmt_text)

    output.seek(0)
    return output.read()