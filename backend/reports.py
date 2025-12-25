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

    for _, acc in df_acc.iterrows():
        code = acc['account_code']
        name = acc['account_name']
        ac_type = acc['account_type'] # Asset, Liability, Equity, Revenue, Expense
        
        # Filter transaksi untuk akun ini
        if not df_lines.empty:
            txs = df_lines[df_lines['account_code'] == code]
            total_debit = txs['debit_amount'].sum()
            total_credit = txs['credit_amount'].sum()
        else:
            total_debit = 0; total_credit = 0
            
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
    Membuat file Excel 4 Sheet (Worksheet, IS, BS, Jurnal)
    """
    output = io.BytesIO()
    
    # Ambil Data
    df_ws = get_data_for_worksheet(end_date)
    df_is, df_bs = _process_financial_data(df_ws)
    df_journal = get_journal_detail(start_date, end_date)
    
    with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
        wb = writer.book
        fmt_money = wb.add_format({'num_format': '#,##0', 'align': 'right'})
        fmt_date = wb.add_format({'num_format': 'dd/mm/yyyy'})
        
        # SHEET 1: WORKSHEET
        df_ws.to_excel(writer, sheet_name='Worksheet', index=False)
        ws_sheet = writer.sheets['Worksheet']
        ws_sheet.set_column('A:B', 25)
        ws_sheet.set_column('D:O', 15, fmt_money)
        
        # SHEET 2: LABA RUGI
        df_is.to_excel(writer, sheet_name='Laba Rugi', index=False)
        lr_sheet = writer.sheets['Laba Rugi']
        lr_sheet.set_column('A:A', 40)
        lr_sheet.set_column('B:B', 20, fmt_money)
        
        # SHEET 3: NERACA
        df_bs.to_excel(writer, sheet_name='Neraca', index=False)
        bs_sheet = writer.sheets['Neraca']
        bs_sheet.set_column('A:A', 40)
        bs_sheet.set_column('B:B', 20, fmt_money)
        
        # SHEET 4: JURNAL UMUM
        if not df_journal.empty:
            # Ganti Header agar sesuai permintaan (Nama Akun di tengah sudah diatur di get_journal_detail)
            df_journal.columns = [
                'Tanggal', 'No Invoice', 'Keterangan', 'Kode Akun', 'Nama Akun', 'Debit', 'Kredit'
            ]
            df_journal.to_excel(writer, sheet_name='Jurnal Umum', index=False)
            j_sheet = writer.sheets['Jurnal Umum']
            j_sheet.set_column('A:A', 12, fmt_date)
            j_sheet.set_column('B:B', 20)
            j_sheet.set_column('C:C', 35)
            j_sheet.set_column('D:D', 12)
            j_sheet.set_column('E:E', 25)
            j_sheet.set_column('F:G', 15, fmt_money)
        else:
            pd.DataFrame(["Tidak ada transaksi"]).to_excel(writer, sheet_name='Jurnal Umum')

    output.seek(0)
    return output.read()