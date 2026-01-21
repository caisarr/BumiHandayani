import pandas as pd
import io
import json
from database import supabase
from datetime import datetime, timedelta

# --- HELPER: PEMBERSIH JSON ---
def clean_for_json(df):
    if df.empty: return []
    json_str = df.to_json(orient='records', date_format='iso')
    return json.loads(json_str)

# --- HELPER BARU: PAGINATION (SOLUSI LIMIT 1000) ---
def fetch_all_pagination(query_builder, batch_size=1000):
    """
    Mengambil SEMUA data dengan cara memecah request per halaman (Pagination).
    Ini mem-bypass limit default 1000 baris dari Supabase.
    """
    all_records = []
    start = 0
    
    while True:
        # Range di Supabase bersifat inklusif (0-999 = 1000 item)
        end = start + batch_size - 1
        
        # Eksekusi query dengan range tertentu
        try:
            res = query_builder.range(start, end).execute()
            data = res.data
        except Exception as e:
            print(f"Pagination Error at {start}-{end}: {e}")
            break
            
        if not data:
            break
            
        all_records.extend(data)
        
        # Jika data yang diterima kurang dari batch_size, berarti ini halaman terakhir
        if len(data) < batch_size:
            break
            
        start += batch_size
        
    return all_records

# --- 1. CORE DATA FETCHING ---
def get_data_for_worksheet(end_date):
    """Mengambil saldo akhir semua akun per end_date."""
    # 1. Ambil Master Akun
    # Master akun biasanya < 1000, tapi kita pakai pagination biar aman
    q_acc = supabase.table("chart_of_accounts").select("*").order("account_code")
    accounts = fetch_all_pagination(q_acc)
    df_acc = pd.DataFrame(accounts)
    
    # 2. Ambil Transaksi Jurnal (akumulatif sampai end_date)
    # [FIX UTAMA] Menggunakan fetch_all_pagination menggantikan .execute() langsung
    query_lines = supabase.table("journal_lines").select(
        "account_code, debit_amount, credit_amount, journal_entries!inner(transaction_date)"
    ).lte("journal_entries.transaction_date", end_date)
    
    lines_data = fetch_all_pagination(query_lines)
    df_lines = pd.DataFrame(lines_data)

    if df_acc.empty: return pd.DataFrame()

    # 3. Hitung Saldo
    if not df_lines.empty:
        grouped = df_lines.groupby('account_code')[['debit_amount', 'credit_amount']].sum().reset_index()
        df_merged = pd.merge(df_acc, grouped, on='account_code', how='left').fillna(0)
    else:
        df_merged = df_acc.copy()
        df_merged['debit_amount'] = 0.0
        df_merged['credit_amount'] = 0.0

    worksheet_rows = []
    for _, row in df_merged.iterrows():
        code = str(row['account_code'])
        name = row['account_name']
        
        # FIX REQUEST 5: Ubah nama akun jika mengandung teks spesifik (Case Insensitive)
        if "saldo awal kas 2026" in name.lower():
            name = "Saldo Awal Modal"

        # Logika Saldo Normal: Aset & Beban bertambah di Debit
        is_debit_normal = row['account_type'] in ['Asset', 'Expense']
        debit = row['debit_amount']
        credit = row['credit_amount']
        
        balance = (debit - credit) if is_debit_normal else (credit - debit)
            
        worksheet_rows.append({
            "code": code,
            "name": name,
            "type": row['account_type'],
            "balance": balance
        })
        
    return pd.DataFrame(worksheet_rows)

def get_journal_detail(start_date, end_date):
    """Mengambil detail jurnal."""
    # [FIX UTAMA] Menggunakan fetch_all_pagination di sini juga
    query_journal = supabase.table("journal_lines").select(
        "*, journal_entries!inner(id, transaction_date, invoice_number, description)"
    ).gte("journal_entries.transaction_date", start_date)\
     .lte("journal_entries.transaction_date", end_date)\
     .order("journal_entries(transaction_date)", desc=False)\
     .order("journal_id", desc=False)\
     .order("id", desc=False)
     
    data_journal = fetch_all_pagination(query_journal)
    
    if not data_journal: return pd.DataFrame()
    
    data = []
    for row in data_journal:
        inv = row['journal_entries'].get('invoice_number')
        desc_header = row['journal_entries']['description']
        
        # FIX REQUEST 5: Ubah deskripsi jurnal juga
        if "saldo awal kas 2026" in desc_header.lower():
            desc_header = "Saldo Awal"

        file_col = desc_header
        if inv and inv != '-':
            file_col = f"{desc_header} (#{inv})"

        data.append({
            "journal_id": row['journal_id'],
            "DATE": row['journal_entries']['transaction_date'],
            "FILE": file_col,
            "account_code": row['account_code'],
            "REF": row['account_code'],
            "DEBET": row['debit_amount'],
            "CREDIT": row['credit_amount']
        })
    
    df_j = pd.DataFrame(data)
    if not df_j.empty:
        # Ambil nama akun untuk mapping
        q_acc_names = supabase.table("chart_of_accounts").select("account_code, account_name")
        accs = fetch_all_pagination(q_acc_names)
        
        df_acc = pd.DataFrame(accs)
        df_j = pd.merge(df_j, df_acc, on="account_code", how="left")
        df_j.rename(columns={'account_name': 'DESCRIPTION'}, inplace=True)
        
    return df_j

# --- 2. LOGIKA LAPORAN KEUANGAN ---

def _add_row(rows, desc, amount=None, level=0, type="data", bold=False):
    rows.append({
        "Deskripsi": desc, "Jumlah": amount, "Level": level, 
        "Type": type, "Bold": bold
    })

def _process_financial_data(df_ws):
    if df_ws.empty: return pd.DataFrame(), pd.DataFrame(), 0

    def get_sum(prefix): return df_ws[df_ws['code'].str.startswith(prefix, na=False)]['balance'].sum()
    def get_rows(prefix): return df_ws[df_ws['code'].str.startswith(prefix, na=False)].sort_values('code')

    # ==========================
    # 1. LABA RUGI (INCOME STATEMENT)
    # ==========================
    is_rows = []
    
    # A. PENDAPATAN USAHA (Prefix 4)
    _add_row(is_rows, "PENDAPATAN USAHA", level=0, type="header", bold=True)
    rev_total = 0
    for _, r in get_rows('4').iterrows():
        if r['balance'] != 0: 
            _add_row(is_rows, r['name'], r['balance'], level=1)
            rev_total += r['balance']
    _add_row(is_rows, "Total Pendapatan", rev_total, level=0, type="total", bold=True)
    _add_row(is_rows, "", type="spacer")

    # B. HARGA POKOK PENJUALAN (Prefix 5)
    _add_row(is_rows, "HARGA POKOK PENJUALAN", level=0, type="header", bold=True)
    cogs_total = 0
    for _, r in get_rows('5').iterrows():
        if r['balance'] != 0:
            _add_row(is_rows, r['name'], r['balance'], level=1)
            cogs_total += r['balance']
    _add_row(is_rows, "Total HPP", cogs_total, level=0, type="total", bold=True)
    _add_row(is_rows, "", type="spacer")

    # C. LABA KOTOR
    gross_profit = rev_total - cogs_total
    _add_row(is_rows, "LABA KOTOR", gross_profit, level=0, type="grand_total", bold=True)
    _add_row(is_rows, "", type="spacer")

    # D. BEBAN OPERASIONAL (Prefix 6)
    _add_row(is_rows, "BEBAN OPERASIONAL", level=0, type="header", bold=True)
    opex_total = 0
    for _, r in get_rows('6').iterrows():
        if r['balance'] != 0:
            _add_row(is_rows, r['name'], r['balance'], level=1)
            opex_total += r['balance']
    _add_row(is_rows, "Total Beban Operasional", opex_total, level=0, type="total", bold=True)
    _add_row(is_rows, "", type="spacer")

    # E. LABA OPERASIONAL (FIX REQUEST 1: Laba Kotor - Beban Ops)
    op_income = gross_profit - opex_total
    _add_row(is_rows, "LABA OPERASIONAL", op_income, level=0, type="grand_total", bold=True)
    _add_row(is_rows, "", type="spacer")
    
    # F. PENDAPATAN LAIN-LAIN (Prefix 8)
    other_rev_total = 0
    other_rev_rows = get_rows('8')
    has_other_rev = not other_rev_rows.empty and other_rev_rows['balance'].sum() != 0
    if has_other_rev:
        _add_row(is_rows, "PENDAPATAN LAIN-LAIN", level=0, type="header", bold=True)
        for _, r in other_rev_rows.iterrows():
            if r['balance'] != 0:
                _add_row(is_rows, r['name'], r['balance'], level=1)
                other_rev_total += r['balance']
        _add_row(is_rows, "Total Pendapatan Lainnya", other_rev_total, level=0, type="total", bold=True)
        _add_row(is_rows, "", type="spacer")

    # G. BEBAN LAIN-LAIN (Prefix 9)
    other_exp_total = 0
    other_exp_rows = get_rows('9')
    has_other_exp = not other_exp_rows.empty and other_exp_rows['balance'].sum() != 0
    if has_other_exp:
        _add_row(is_rows, "BEBAN LAIN-LAIN", level=0, type="header", bold=True)
        for _, r in other_exp_rows.iterrows():
            if r['balance'] != 0:
                _add_row(is_rows, r['name'], r['balance'], level=1)
                other_exp_total += r['balance']
        _add_row(is_rows, "Total Beban Lainnya", other_exp_total, level=0, type="total", bold=True)
        _add_row(is_rows, "", type="spacer")

    # H. LABA BERSIH (FIX REQUEST 2: Laba Ops + Pend Lain - Beban Lain)
    net_income = op_income + other_rev_total - other_exp_total
    
    _add_row(is_rows, "LABA BERSIH TAHUN BERJALAN", net_income, level=0, type="grand_total", bold=True)

    # ==========================
    # 2. NERACA (BALANCE SHEET)
    # ==========================
    bs_rows = []
    
    # --- ASET ---
    _add_row(bs_rows, "ASET", level=0, type="header", bold=True)
    
    # Aset Lancar (1-1xxx)
    _add_row(bs_rows, "Aset Lancar", level=1, type="sub_header", bold=True)
    curr_asset = 0
    for _, r in df_ws[df_ws['code'].str.startswith('1-1', na=False)].iterrows():
        if r['balance'] != 0: 
            _add_row(bs_rows, r['name'], r['balance'], level=2)
            curr_asset += r['balance']
    _add_row(bs_rows, "Total Aset Lancar", curr_asset, level=1, type="total", bold=True)
    
    # Aset Tetap (1-2xxx) - (FIX REQUEST 3: Rename Aset Tidak Lancar -> Aset Tetap)
    fixed_asset = 0
    fixed_rows = df_ws[df_ws['code'].str.startswith('1-2', na=False)]
    if not fixed_rows.empty and fixed_rows['balance'].sum() != 0:
        _add_row(bs_rows, "Aset Tetap", level=1, type="sub_header", bold=True)
        for _, r in fixed_rows.iterrows():
            if r['balance'] != 0: 
                _add_row(bs_rows, r['name'], r['balance'], level=2)
                fixed_asset += r['balance']
        _add_row(bs_rows, "Total Aset Tetap", fixed_asset, level=1, type="total", bold=True)
            
    _add_row(bs_rows, "", type="spacer")
    _add_row(bs_rows, "TOTAL ASET", curr_asset + fixed_asset, level=0, type="grand_total", bold=True)
    _add_row(bs_rows, "", type="spacer")

    # --- KEWAJIBAN & EKUITAS ---
    _add_row(bs_rows, "KEWAJIBAN & EKUITAS", level=0, type="header", bold=True)
    
    # Kewajiban (2-xxxx)
    liab = 0
    liab_rows = get_rows('2')
    if not liab_rows.empty and liab_rows['balance'].sum() != 0:
        _add_row(bs_rows, "Kewajiban", level=1, type="sub_header", bold=True)
        for _, r in liab_rows.iterrows():
            if r['balance'] != 0:
                _add_row(bs_rows, r['name'], r['balance'], level=2)
                liab += r['balance']
        _add_row(bs_rows, "Total Kewajiban", liab, level=1, type="total", bold=True)

    # Ekuitas (3-xxxx)
    _add_row(bs_rows, "Ekuitas", level=1, type="sub_header", bold=True)
    equity = 0
    for _, r in get_rows('3').iterrows():
        if r['balance'] != 0:
            _add_row(bs_rows, r['name'], r['balance'], level=2)
            equity += r['balance']
            
    _add_row(bs_rows, "Laba Tahun Berjalan", net_income, level=2)
    equity += net_income
    _add_row(bs_rows, "Total Ekuitas", equity, level=1, type="total", bold=True)
    
    _add_row(bs_rows, "TOTAL KEWAJIBAN & EKUITAS", liab + equity, level=0, type="grand_total", bold=True)

    return pd.DataFrame(is_rows), pd.DataFrame(bs_rows), net_income

def _process_cash_flow(start_date, end_date, net_income):
    """
    FIX REQUEST 5: Membuat Laporan Arus Kas (Metode Tidak Langsung)
    """
    cf_rows = []
    
    # 1. Ambil Snapshot Data
    # Kita butuh saldo awal periode (H-1 dari start_date) dan saldo akhir periode (end_date)
    # get_data_for_worksheet mengembalikan saldo akumulatif
    try:
        start_dt = datetime.strptime(start_date, "%Y-%m-%d")
        prev_date_str = (start_dt - timedelta(days=1)).strftime("%Y-%m-%d")
    except:
        prev_date_str = start_date

    df_start = get_data_for_worksheet(prev_date_str)
    df_end = get_data_for_worksheet(end_date)
    
    # Helper: Map {code: balance}
    def to_map(df): return df.set_index('code')['balance'].to_dict() if not df.empty else {}
    map_start = to_map(df_start)
    map_end = to_map(df_end)
    
    # Helper: Hitung Perubahan (Akhir - Awal)
    # Ingat: Logic neraca Aset = Debit, Liab/Ekuitas = Kredit (sudah dihandle di get_data, return angka positif sesuai saldo normal)
    def get_diff(code): return map_end.get(code, 0) - map_start.get(code, 0)
    
    all_codes = sorted(list(set(list(map_start.keys()) + list(map_end.keys()))))
    
    # Identifikasi Akun Kas (Berdasarkan CoA: 1-11xx Kas, 1-12xx Petty Cash)
    def is_cash_account(code):
        return code.startswith('1-11') or code.startswith('1-12')

    # --- 1. ARUS KAS DARI AKTIVITAS OPERASI ---
    _add_row(cf_rows, "AKTIVITAS OPERASI", level=0, type="header", bold=True)
    _add_row(cf_rows, "Laba Bersih", net_income, level=1)
    op_cash = net_income
    
    # A. Penyesuaian Non-Kas: Penyusutan
    # Kita cari perubahan di Akumulasi Penyusutan (1-2x10 biasanya).
    # Jika Akumulasi bertambah (misal -100 jadi -200), berarti ada beban penyusutan 100.
    # Di output get_data, Akumulasi adalah akun Aset (Debit Normal), tapi saldonya biasanya minus karena kredit.
    # Jika saldo normal 'Asset' tapi isinya kredit, get_data akan return minus.
    # Contoh: Awal -100, Akhir -150. Diff = -50. Kita harus tambahkan 50 kembali ke kas.
    # Jadi rumusnya: -diff.
    
    depreciation_total = 0
    for code in all_codes:
        name = map_end.get(code) or map_start.get(code) or ""
        # Cek via nama akun atau kode (misal kode mengandung penyusutan atau akumulasi)
        # Berdasarkan CoA: 1-2110, 1-2210, 1-2310 (Akumulasi)
        if "akumulasi" in str(name).lower() or "penyusutan" in str(name).lower():
            if code.startswith('1-2'): # Pastikan di aset tetap
                diff = get_diff(code)
                if diff != 0:
                    # Diff negatif berarti akumulasi bertambah (beban). Kita harus tambah (positif) ke Laba.
                    # Jika diff positif (misal jual aset), logic lain. Asumsi beban:
                    amt = -diff 
                    depreciation_total += amt

    if depreciation_total != 0:
         _add_row(cf_rows, "Penyesuaian: Beban Penyusutan", depreciation_total, level=1)
         op_cash += depreciation_total

    # B. Perubahan Modal Kerja
    _add_row(cf_rows, "Perubahan Modal Kerja:", level=1, type="sub_header")
    
    for code in all_codes:
        # Cari nama
        name_row = df_end[df_end['code'] == code]
        if name_row.empty: name_row = df_start[df_start['code'] == code]
        name = name_row.iloc[0]['name'] if not name_row.empty else code

        diff = get_diff(code)
        if diff == 0: continue

        # 1. Aset Lancar (1-1...) NON KAS
        if code.startswith('1-1') and not is_cash_account(code):
            # Kenaikan Aset (Piutang/Stok) = Kas Keluar (-)
            cash_effect = -diff
            _add_row(cf_rows, f"Kenaikan/Penurunan {name}", cash_effect, level=2)
            op_cash += cash_effect
            
        # 2. Kewajiban Lancar (2-...)
        elif code.startswith('2'):
            # Kenaikan Hutang = Kas Masuk (+)
            cash_effect = diff
            _add_row(cf_rows, f"Kenaikan/Penurunan {name}", cash_effect, level=2)
            op_cash += cash_effect

    _add_row(cf_rows, "Arus Kas Bersih dari Aktivitas Operasi", op_cash, level=0, type="total", bold=True)
    _add_row(cf_rows, "", type="spacer")

    # --- 2. ARUS KAS DARI AKTIVITAS INVESTASI ---
    _add_row(cf_rows, "AKTIVITAS INVESTASI", level=0, type="header", bold=True)
    inv_cash = 0
    # Aset Tetap (1-2...) selain Akumulasi
    for code in all_codes:
        if code.startswith('1-2'):
            # Skip Akumulasi (sudah di operasional)
            name_row = df_end[df_end['code'] == code]
            if name_row.empty: name_row = df_start[df_start['code'] == code]
            name = name_row.iloc[0]['name'] if not name_row.empty else ""
            
            if "akumulasi" in name.lower() or "penyusutan" in name.lower(): continue
            
            diff = get_diff(code)
            if diff != 0:
                # Beli Aset (Diff +) = Kas Keluar (-)
                cash_effect = -diff
                _add_row(cf_rows, f"Perolehan/Pelepasan {name}", cash_effect, level=1)
                inv_cash += cash_effect

    _add_row(cf_rows, "Arus Kas Bersih dari Aktivitas Investasi", inv_cash, level=0, type="total", bold=True)
    _add_row(cf_rows, "", type="spacer")

    # --- 3. ARUS KAS DARI AKTIVITAS PENDANAAN ---
    _add_row(cf_rows, "AKTIVITAS PENDANAAN", level=0, type="header", bold=True)
    fin_cash = 0
    # Ekuitas (3-...)
    for code in all_codes:
        if code.startswith('3'):
            # Skip Laba Ditahan / Laba Berjalan (calculated field usually)
            # Berdasarkan CoA user: 3-1100 Modal, 3-1200 Prive
            name_row = df_end[df_end['code'] == code]
            name = name_row.iloc[0]['name'] if not name_row.empty else ""
            
            # Filter nama akun umum Laba
            if "laba" in name.lower(): continue 
            
            diff = get_diff(code)
            if diff != 0:
                # Modal bertambah = Kas Masuk (+)
                # Prive (biasanya saldo debit/negatif di equity). Jika Prive naik (makin negatif), diff negatif.
                # Namun get_data me-return balance sesuai TYPE.
                # Equity normal Credit. Prive saldo Debit.
                # Jika Prive bertambah 100, balance Equity turun 100. Diff = -100.
                # Kas Effect Prive = Keluar = -100. Jadi logic diff (+) works.
                
                cash_effect = diff
                _add_row(cf_rows, f"Perubahan {name}", cash_effect, level=1)
                fin_cash += cash_effect

    _add_row(cf_rows, "Arus Kas Bersih dari Aktivitas Pendanaan", fin_cash, level=0, type="total", bold=True)
    _add_row(cf_rows, "", type="spacer")

    # --- TOTAL ---
    net_cash_change = op_cash + inv_cash + fin_cash
    _add_row(cf_rows, "KENAIKAN (PENURUNAN) BERSIH KAS", net_cash_change, level=0, type="grand_total", bold=True)
    
    # Saldo Awal Kas
    start_cash = 0
    for code, bal in map_start.items():
        if is_cash_account(code): start_cash += bal
    _add_row(cf_rows, "Saldo Kas Awal Periode", start_cash, level=0, bold=True)
    
    # Saldo Akhir Kas
    end_cash = start_cash + net_cash_change
    _add_row(cf_rows, "Saldo Kas Akhir Periode", end_cash, level=0, type="grand_total", bold=True)
    
    return pd.DataFrame(cf_rows)

# --- 3. ENDPOINTS ---

def generate_financial_reports(start_date, end_date):
    df_ws = get_data_for_worksheet(end_date)
    # Unpack 3 values
    df_is, df_bs, net_income = _process_financial_data(df_ws)
    
    # Generate Cash Flow
    df_cf = _process_cash_flow(start_date, end_date, net_income)
    
    df_journal = get_journal_detail(start_date, end_date)
    frontend_journal = []
    if not df_journal.empty:
        for _, row in df_journal.iterrows():
            frontend_journal.append({
                "journal_id": row['journal_id'],
                "transaction_date": row['DATE'],
                "invoice_number": "", 
                "description_entry": row['FILE'],
                "account_code": row['REF'],
                "account_name": row['DESCRIPTION'],
                "debit_amount": row['DEBET'],
                "credit_amount": row['CREDIT']
            })

    return {
        "IS": clean_for_json(df_is),
        "BS": clean_for_json(df_bs),
        "CF": clean_for_json(df_cf), # ADDED
        "Journal": frontend_journal
    }

def generate_excel_bytes(start_date, end_date):
    output = io.BytesIO()
    
    df_ws = get_data_for_worksheet(end_date)
    df_is, df_bs, net_income = _process_financial_data(df_ws)
    df_cf = _process_cash_flow(start_date, end_date, net_income)
    df_journal = get_journal_detail(start_date, end_date)
    
    with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
        workbook = writer.book
        rupiah_fmt = '_ "Rp"* #,##0_ ;_ "Rp"* -#,##0_ ;_ "Rp"* "-"_ ;_ @_ '
        
        fmt_title = workbook.add_format({'bold': True, 'font_size': 14, 'align': 'center', 'font_name': 'Calibri'})
        fmt_subtitle = workbook.add_format({'italic': True, 'align': 'center', 'font_name': 'Calibri'})
        
        fmt_rpt_header = workbook.add_format({'bold': True, 'bg_color': '#D9E1F2', 'border': 1, 'font_name': 'Calibri'})
        fmt_rpt_text = workbook.add_format({'border': 0, 'font_name': 'Calibri'})
        fmt_rpt_money = workbook.add_format({'border': 0, 'num_format': rupiah_fmt, 'font_name': 'Calibri'})
        fmt_rpt_total = workbook.add_format({'bold': True, 'top': 1, 'num_format': rupiah_fmt, 'font_name': 'Calibri'})
        fmt_rpt_grand = workbook.add_format({'bold': True, 'top': 1, 'bottom': 6, 'num_format': rupiah_fmt, 'bg_color': '#FFF2CC', 'font_name': 'Calibri'})

        fmt_ju_header = workbook.add_format({'bold': True, 'bg_color': '#BFBFBF', 'border': 1, 'align': 'center', 'valign': 'vcenter', 'font_name': 'Arial', 'font_size': 10})
        fmt_ju_date = workbook.add_format({'border': 1, 'num_format': 'dd/mm/yy', 'align': 'center', 'valign': 'top', 'font_name': 'Arial', 'font_size': 10})
        fmt_ju_text = workbook.add_format({'border': 1, 'valign': 'top', 'font_name': 'Arial', 'font_size': 10, 'text_wrap': True})
        fmt_ju_ref = workbook.add_format({'border': 1, 'align': 'center', 'valign': 'top', 'font_name': 'Arial', 'font_size': 10})
        fmt_ju_money = workbook.add_format({'border': 1, 'num_format': '#,##0', 'valign': 'top', 'font_name': 'Arial', 'font_size': 10})

        def write_financial_sheet(sheet_name, df_data, title):
            worksheet = workbook.add_worksheet(sheet_name)
            writer.sheets[sheet_name] = worksheet
            worksheet.merge_range('A1:C1', "KOPERASI TRISAKTI BHAKTI NUSANTARA", fmt_title)
            worksheet.merge_range('A2:C2', title, fmt_title)
            worksheet.merge_range('A3:C3', f"Periode: {start_date} s/d {end_date}", fmt_subtitle)
            worksheet.write(4, 0, "KETERANGAN", fmt_rpt_header)
            worksheet.write(4, 1, "", fmt_rpt_header)
            worksheet.write(4, 2, "JUMLAH", fmt_rpt_header)
            
            row_idx = 5
            for _, row in df_data.iterrows():
                desc = row['Deskripsi']
                amt = row['Jumlah']
                level = row.get('Level', 0)
                Type = row.get('Type', 'data')
                
                if Type == 'spacer':
                    row_idx += 1
                    continue
                
                indent = "    " * level
                worksheet.write(row_idx, 0, f"{indent}{desc}", fmt_rpt_text if not row.get('Bold') else workbook.add_format({'bold': True, 'font_name': 'Calibri'}))
                
                if pd.notnull(amt):
                    style = fmt_rpt_money
                    if Type == 'total': style = fmt_rpt_total
                    elif Type == 'grand_total': style = fmt_rpt_grand
                    elif row.get('Bold'): style = workbook.add_format({'bold': True, 'num_format': rupiah_fmt, 'font_name': 'Calibri'})
                    worksheet.write(row_idx, 2, amt, style)
                row_idx += 1
            
            worksheet.set_column('A:A', 50)
            worksheet.set_column('B:B', 2)
            worksheet.set_column('C:C', 20)

        write_financial_sheet("Laba Rugi", df_is, "LAPORAN LABA RUGI")
        write_financial_sheet("Neraca", df_bs, "LAPORAN POSISI KEUANGAN")
        write_financial_sheet("Arus Kas", df_cf, "LAPORAN ARUS KAS")

        ju_name = 'JURNAL UMUM'
        ws_ju = workbook.add_worksheet(ju_name)
        writer.sheets[ju_name] = ws_ju
        headers = ['DATE', 'FILE', 'DESCRIPTION', 'REF', 'DEBET', 'CREDIT']
        for col, h in enumerate(headers):
            ws_ju.write(0, col, h, fmt_ju_header)
            
        row_idx = 1
        if not df_journal.empty:
            current_journal_id = None
            for _, row in df_journal.iterrows():
                jid = row['journal_id']
                is_new_tx = (jid != current_journal_id)
                
                date_val = datetime.strptime(row['DATE'], '%Y-%m-%d') if is_new_tx else ""
                file_val = row['FILE'] if is_new_tx else ""
                
                if is_new_tx:
                    ws_ju.write_datetime(row_idx, 0, date_val, fmt_ju_date)
                    ws_ju.write(row_idx, 1, file_val, fmt_ju_text)
                else:
                    ws_ju.write(row_idx, 0, "", fmt_ju_date)
                    ws_ju.write(row_idx, 1, "", fmt_ju_text)

                desc_text = row['DESCRIPTION']
                if row['CREDIT'] > 0:
                    desc_text = f"      {desc_text}"
                ws_ju.write(row_idx, 2, desc_text, fmt_ju_text)
                ws_ju.write(row_idx, 3, row['REF'], fmt_ju_ref)
                
                d_val = row['DEBET'] if row['DEBET'] > 0 else ""
                c_val = row['CREDIT'] if row['CREDIT'] > 0 else ""
                ws_ju.write(row_idx, 4, d_val, fmt_ju_money)
                ws_ju.write(row_idx, 5, c_val, fmt_ju_money)
                
                current_journal_id = jid
                row_idx += 1
                
        ws_ju.set_column('A:A', 12)
        ws_ju.set_column('B:B', 35)
        ws_ju.set_column('C:C', 35)
        ws_ju.set_column('D:D', 10)
        ws_ju.set_column('E:F', 18)

    output.seek(0)
    return output.read()