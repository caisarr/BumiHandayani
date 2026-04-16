import pandas as pd
import io
import json
from database import supabase
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

# --- HELPER: PEMBERSIH JSON ---
def clean_for_json(df):
    if df.empty: return []
    # Mengatasi error NaN/Infinity saat convert ke JSON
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
        
        try:
            res = query_builder.range(start, end).execute()
            data = res.data
        except Exception as e:
            print(f"Pagination Error at {start}-{end}: {e}")
            break
            
        if not data:
            break
            
        all_records.extend(data)
        
        if len(data) < batch_size:
            break
            
        start += batch_size
        
    return all_records

# --- HELPER: DETEKSI TIPE AKUN AMAN ---
def get_safe_account_type(row):
    # Coba ambil dari kolom database jika ada
    if 'account_type' in row and row['account_type']:
        return str(row['account_type']).strip()
    
    # Fallback: Deteksi otomatis berdasarkan Prefix Kode Akun
    code = str(row.get('account_code', ''))
    if code.startswith('1'): return 'Asset'
    if code.startswith('2'): return 'Liability'
    if code.startswith('3'): return 'Equity'
    if code.startswith('4'): return 'Revenue'
    if code.startswith('5'): return 'Expense' # HPP
    if code.startswith('6'): return 'Expense'
    if code.startswith('8'): return 'Revenue' # Pendapatan Lain
    if code.startswith('9'): return 'Expense' # Beban Lain
    return 'Other'

# --- 1. CORE DATA FETCHING ---
def get_data_for_worksheet(end_date, start_date=None):
    """Mengambil saldo akhir semua akun per end_date (opsional difilter dari start_date untuk periodik)."""
    try:
        # 1. Ambil Master Akun
        q_acc = supabase.table("chart_of_accounts").select("*").order("account_code")
        accounts = fetch_all_pagination(q_acc)
        df_acc = pd.DataFrame(accounts)
        
        # 2. Ambil Transaksi Jurnal (akumulatif sampai end_date)
        query_lines = supabase.table("journal_lines").select(
            "account_code, debit_amount, credit_amount, journal_entries!inner(transaction_date)"
        ).lte("journal_entries.transaction_date", end_date)
        
        # JIKA start_date ADA, FILTER UNTUK LABA RUGI PERIODIK
        if start_date:
            query_lines = query_lines.gte("journal_entries.transaction_date", start_date)
        
        lines_data = fetch_all_pagination(query_lines)
        df_lines = pd.DataFrame(lines_data)

        if df_acc.empty: return pd.DataFrame()

        # 3. Hitung Saldo
        if not df_lines.empty:
            grouped = df_lines.groupby('account_code')[['debit_amount', 'credit_amount']].sum().reset_index()
            # Pastikan tipe data sama untuk merge (string vs string)
            df_acc['account_code'] = df_acc['account_code'].astype(str)
            grouped['account_code'] = grouped['account_code'].astype(str)
            
            df_merged = pd.merge(df_acc, grouped, on='account_code', how='left').fillna(0)
        else:
            df_merged = df_acc.copy()
            df_merged['debit_amount'] = 0.0
            df_merged['credit_amount'] = 0.0

        worksheet_rows = []
        for _, row in df_merged.iterrows():
            code = str(row['account_code'])
            name = row.get('account_name', 'Unknown Account')
            
            # SAFE GUARD: Handle nama kosong
            if name is None: name = "Unknown"

            # FIX REQUEST 5: Ubah nama akun jika mengandung teks spesifik
            if "saldo awal kas 2026" in str(name).lower():
                name = "Saldo Awal Modal"

            # SAFE GUARD: Tentukan tipe akun dengan aman
            acc_type = get_safe_account_type(row)

            # Logika Saldo Normal
            is_debit_normal = acc_type in ['Asset', 'Expense']
            debit = float(row.get('debit_amount', 0))
            credit = float(row.get('credit_amount', 0))
            
            balance = (debit - credit) if is_debit_normal else (credit - debit)
                
            worksheet_rows.append({
                "code": code,
                "name": name,
                "type": acc_type,
                "balance": balance
            })
            
        return pd.DataFrame(worksheet_rows)
    except Exception as e:
        print(f"Error di get_data_for_worksheet: {e}")
        return pd.DataFrame()

def get_journal_detail(start_date, end_date):
    """Mengambil detail jurnal."""
    try:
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
            desc_header = row['journal_entries'].get('description', '') or ''
            
            if "saldo awal kas 2026" in desc_header.lower():
                desc_header = "Saldo Awal"

            file_col = desc_header
            if inv and inv != '-':
                file_col = f"{desc_header} (#{inv})"

            data.append({
                "journal_id": row['journal_id'],
                "DATE": row['journal_entries']['transaction_date'],
                "FILE": file_col,
                "account_code": str(row['account_code']),
                "REF": str(row['account_code']),
                "DEBET": float(row['debit_amount'] or 0),
                "CREDIT": float(row['credit_amount'] or 0)
            })
        
        df_j = pd.DataFrame(data)
        if not df_j.empty:
            q_acc_names = supabase.table("chart_of_accounts").select("account_code, account_name")
            accs = fetch_all_pagination(q_acc_names)
            
            df_acc = pd.DataFrame(accs)
            if not df_acc.empty:
                df_acc['account_code'] = df_acc['account_code'].astype(str)
                df_j = pd.merge(df_j, df_acc, on="account_code", how="left")
                df_j.rename(columns={'account_name': 'DESCRIPTION'}, inplace=True)
            else:
                df_j['DESCRIPTION'] = "Unknown"
            
        return df_j
    except Exception as e:
        print(f"Error di get_journal_detail: {e}")
        return pd.DataFrame()

# --- 2. LOGIKA LAPORAN KEUANGAN ---

def _add_row(rows, desc, amount=None, level=0, type="data", bold=False):
    rows.append({
        "Deskripsi": desc, "Jumlah": amount, "Level": level, 
        "Type": type, "Bold": bold
    })

def _process_financial_data(df_ws):
    if df_ws.empty: return pd.DataFrame(), pd.DataFrame(), 0

    # Helper aman untuk filter prefix
    def get_rows(prefix): 
        return df_ws[df_ws['code'].str.startswith(str(prefix), na=False)].sort_values('code')

    # ==========================
    # 1. LABA RUGI (INCOME STATEMENT)
    # ==========================
    is_rows = []
    
    # --- PENDAPATAN ---
    _add_row(is_rows, "PENDAPATAN", level=0, type="header", bold=True)
    rev_total = 0
    
    _add_row(is_rows, "Pendapatan Usaha", level=1, type="sub_header", bold=True)
    op_rev = 0
    for _, r in get_rows('4').iterrows():
        if r['balance'] != 0: 
            _add_row(is_rows, r['name'], r['balance'], level=2)
            op_rev += r['balance']
    _add_row(is_rows, "Total Pendapatan Usaha", op_rev, level=1, type="total", bold=True)
    rev_total += op_rev

    other_rev_rows = get_rows('8')
    has_other_rev = not other_rev_rows.empty and other_rev_rows['balance'].sum() != 0
    if has_other_rev:
        _add_row(is_rows, "Pendapatan Lain-lain", level=1, type="sub_header", bold=True)
        oth_rev = 0
        for _, r in other_rev_rows.iterrows():
            if r['balance'] != 0:
                _add_row(is_rows, r['name'], r['balance'], level=2)
                oth_rev += r['balance']
        _add_row(is_rows, "Total Pendapatan Lainnya", oth_rev, level=1, type="total", bold=True)
        rev_total += oth_rev

    _add_row(is_rows, "Total Seluruh Pendapatan", rev_total, level=0, type="grand_total", bold=True)
    _add_row(is_rows, "", type="spacer")

    # --- BEBAN & HPP ---
    _add_row(is_rows, "BEBAN & HPP", level=0, type="header", bold=True)
    exp_total = 0

    cogs_total = 0
    cogs_rows = get_rows('5')
    if not cogs_rows.empty and cogs_rows['balance'].sum() != 0:
        _add_row(is_rows, "Harga Pokok Penjualan", level=1, type="sub_header", bold=True)
        for _, r in cogs_rows.iterrows():
            if r['balance'] != 0:
                _add_row(is_rows, r['name'], r['balance'], level=2)
                cogs_total += r['balance']
        _add_row(is_rows, "Total HPP", cogs_total, level=1, type="total", bold=True)
        exp_total += cogs_total

    opex_total = 0
    opex_rows = get_rows('6')
    if not opex_rows.empty and opex_rows['balance'].sum() != 0:
        _add_row(is_rows, "Beban Operasional", level=1, type="sub_header", bold=True)
        for _, r in opex_rows.iterrows():
            if r['balance'] != 0:
                _add_row(is_rows, r['name'], r['balance'], level=2)
                opex_total += r['balance']
        _add_row(is_rows, "Total Beban Operasional", opex_total, level=1, type="total", bold=True)
        exp_total += opex_total

    other_exp_total = 0
    other_exp_rows = get_rows('9')
    if not other_exp_rows.empty and other_exp_rows['balance'].sum() != 0:
        _add_row(is_rows, "Beban Lain-Lain", level=1, type="sub_header", bold=True)
        for _, r in other_exp_rows.iterrows():
            if r['balance'] != 0:
                _add_row(is_rows, r['name'], r['balance'], level=2)
                other_exp_total += r['balance']
        _add_row(is_rows, "Total Beban Lainnya", other_exp_total, level=1, type="total", bold=True)
        exp_total += other_exp_total

    _add_row(is_rows, "Total Seluruh Beban", exp_total, level=0, type="grand_total", bold=True)
    _add_row(is_rows, "", type="spacer")

    # --- LABA BERSIH ---
    net_income = rev_total - exp_total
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
    for _, r in get_rows('1-1').iterrows():
        if r['balance'] != 0: 
            _add_row(bs_rows, r['name'], r['balance'], level=2)
            curr_asset += r['balance']
    _add_row(bs_rows, "Total Aset Lancar", curr_asset, level=1, type="total", bold=True)
    
    # Aset Tetap (1-2xxx)
    fixed_asset = 0
    fixed_rows = get_rows('1-2')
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
    cf_rows = []
    
    try:
        start_dt = datetime.strptime(start_date, "%Y-%m-%d")
        prev_date_str = (start_dt - timedelta(days=1)).strftime("%Y-%m-%d")
    except:
        prev_date_str = start_date

    df_start = get_data_for_worksheet(prev_date_str)
    df_end = get_data_for_worksheet(end_date)
    
    if df_start.empty and df_end.empty: return pd.DataFrame()

    def to_map(df): return df.set_index('code')['balance'].to_dict() if not df.empty else {}
    map_start = to_map(df_start)
    map_end = to_map(df_end)
    
    def get_diff(code): return map_end.get(code, 0) - map_start.get(code, 0)
    
    all_codes = sorted(list(set(list(map_start.keys()) + list(map_end.keys()))))
    
    def is_cash_account(code):
        return code.startswith('1-11') or code.startswith('1-12')

    # --- 1. ARUS KAS DARI AKTIVITAS OPERASI ---
    _add_row(cf_rows, "AKTIVITAS OPERASI", level=0, type="header", bold=True)
    _add_row(cf_rows, "Laba Bersih", net_income, level=1)
    op_cash = net_income
    
    depreciation_total = 0
    for code in all_codes:
        name_row = df_end[df_end['code'] == code]
        if name_row.empty: name_row = df_start[df_start['code'] == code]
        name = name_row.iloc[0]['name'] if not name_row.empty else ""

        if "akumulasi" in str(name).lower() or "penyusutan" in str(name).lower():
            if code.startswith('1-2'): 
                diff = get_diff(code)
                if diff != 0:
                    amt = -diff 
                    depreciation_total += amt

    if depreciation_total != 0:
         _add_row(cf_rows, "Penyesuaian: Beban Penyusutan", depreciation_total, level=1)
         op_cash += depreciation_total

    _add_row(cf_rows, "Perubahan Modal Kerja:", level=1, type="sub_header")
    
    for code in all_codes:
        name_row = df_end[df_end['code'] == code]
        if name_row.empty: name_row = df_start[df_start['code'] == code]
        name = name_row.iloc[0]['name'] if not name_row.empty else code

        diff = get_diff(code)
        if diff == 0: continue

        if code.startswith('1-1') and not is_cash_account(code):
            cash_effect = -diff
            _add_row(cf_rows, f"Kenaikan/Penurunan {name}", cash_effect, level=2)
            op_cash += cash_effect
            
        elif code.startswith('2'):
            cash_effect = diff
            _add_row(cf_rows, f"Kenaikan/Penurunan {name}", cash_effect, level=2)
            op_cash += cash_effect

    _add_row(cf_rows, "Arus Kas Bersih dari Aktivitas Operasi", op_cash, level=0, type="total", bold=True)
    _add_row(cf_rows, "", type="spacer")

    # --- 2. ARUS KAS DARI AKTIVITAS INVESTASI ---
    _add_row(cf_rows, "AKTIVITAS INVESTASI", level=0, type="header", bold=True)
    inv_cash = 0
    for code in all_codes:
        if code.startswith('1-2'):
            name_row = df_end[df_end['code'] == code]
            if name_row.empty: name_row = df_start[df_start['code'] == code]
            name = name_row.iloc[0]['name'] if not name_row.empty else ""
            
            if "akumulasi" in str(name).lower() or "penyusutan" in str(name).lower(): continue
            
            diff = get_diff(code)
            if diff != 0:
                cash_effect = -diff
                _add_row(cf_rows, f"Perolehan/Pelepasan {name}", cash_effect, level=1)
                inv_cash += cash_effect

    _add_row(cf_rows, "Arus Kas Bersih dari Aktivitas Investasi", inv_cash, level=0, type="total", bold=True)
    _add_row(cf_rows, "", type="spacer")

    # --- 3. ARUS KAS DARI AKTIVITAS PENDANAAN ---
    _add_row(cf_rows, "AKTIVITAS PENDANAAN", level=0, type="header", bold=True)
    fin_cash = 0
    for code in all_codes:
        if code.startswith('3'):
            name_row = df_end[df_end['code'] == code]
            name = name_row.iloc[0]['name'] if not name_row.empty else ""
            
            if "laba" in str(name).lower(): continue 
            
            diff = get_diff(code)
            if diff != 0:
                cash_effect = diff
                _add_row(cf_rows, f"Perubahan {name}", cash_effect, level=1)
                fin_cash += cash_effect

    _add_row(cf_rows, "Arus Kas Bersih dari Aktivitas Pendanaan", fin_cash, level=0, type="total", bold=True)
    _add_row(cf_rows, "", type="spacer")

    net_cash_change = op_cash + inv_cash + fin_cash
    _add_row(cf_rows, "KENAIKAN (PENURUNAN) BERSIH KAS", net_cash_change, level=0, type="grand_total", bold=True)
    
    start_cash = 0
    for code, bal in map_start.items():
        if is_cash_account(code): start_cash += bal
    _add_row(cf_rows, "Saldo Kas Awal Periode", start_cash, level=0, bold=True)
    
    end_cash = start_cash + net_cash_change
    _add_row(cf_rows, "Saldo Kas Akhir Periode", end_cash, level=0, type="grand_total", bold=True)
    
    return pd.DataFrame(cf_rows)

# --- 3. ENDPOINTS ---

# GANTI KEDUA FUNGSI INI DI backend/reports.py

def generate_financial_reports(start_date, end_date):
    # Laba Rugi & Neraca (Periodik)
    df_ws_period = get_data_for_worksheet(end_date, start_date)
    df_is, df_bs_period, net_income_period = _process_financial_data(df_ws_period)
    
    # Neraca (Akumulatif - Standar Akuntansi)
    df_ws_accum = get_data_for_worksheet(end_date)
    _, df_bs_accum, _ = _process_financial_data(df_ws_accum)
    
    df_cf = _process_cash_flow(start_date, end_date, net_income_period)
    
    df_journal = get_journal_detail(start_date, end_date)
    frontend_journal = []
    if not df_journal.empty:
        for _, row in df_journal.iterrows():
            frontend_journal.append({
                "journal_id": row['journal_id'],
                "transaction_date": row['DATE'],
                "invoice_number": "", 
                "description_entry": row['FILE'],
                "account_code": str(row['account_code']),
                "account_name": row.get('DESCRIPTION', 'Unknown'),
                "debit_amount": row['DEBET'],
                "credit_amount": row['CREDIT']
            })

    return {
        "IS": clean_for_json(df_is),
        "BS": clean_for_json(df_bs_accum),           # Mode Akumulatif
        "BS_Periodic": clean_for_json(df_bs_period), # Mode Periodik
        "CF": clean_for_json(df_cf), 
        "Journal": frontend_journal
    }

def generate_excel_bytes(start_date, end_date):
    output = io.BytesIO()
    try:
        # Ambil Data
        df_ws_period = get_data_for_worksheet(end_date, start_date)
        df_is, df_bs_period, _ = _process_financial_data(df_ws_period)
        
        df_ws_accum = get_data_for_worksheet(end_date)
        _, df_bs_accum, _ = _process_financial_data(df_ws_accum)
        
        df_journal = get_journal_detail(start_date, end_date)
        
        with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
            workbook  = writer.book

            # --- FORMATTING STYLES ---
            header_format = workbook.add_format({
                'bold': True, 'bg_color': '#1E293B', 'font_color': 'white',
                'border': 1, 'align': 'center', 'valign': 'vcenter'
            })
            
            title_format = workbook.add_format({
                'bold': True, 'font_size': 14, 'align': 'left'
            })
            
            bold_text = workbook.add_format({'bold': True})
            
            # Format Rupiah (Akuntansi)
            money_format = workbook.add_format({'num_format': '_-Rp* #,##0_-;-Rp* #,##0_-;_-Rp* "-"_-;_-@_-'})
            money_bold = workbook.add_format({'num_format': '_-Rp* #,##0_-;-Rp* #,##0_-;_-Rp* "-"_-;_-@_-', 'bold': True})
            money_grand_total = workbook.add_format({
                'num_format': '_-Rp* #,##0_-;-Rp* #,##0_-;_-Rp* "-"_-;_-@_-', 
                'bold': True, 'top': 1, 'bottom': 6 # Double underline bottom
            })
            
            text_format = workbook.add_format({'align': 'left'})

            # --- HELPER WRITER UNTUK IS & BS ---
            def write_financial_sheet(df, sheet_name, title):
                if df.empty: return
                
                sheet = workbook.add_worksheet(sheet_name)
                
                # Setup Column Widths
                sheet.set_column('A:A', 40) # Deskripsi
                sheet.set_column('B:B', 20) # Jumlah
                
                # Write Title
                sheet.write(0, 0, title, title_format)
                sheet.write(1, 0, f"Periode: {start_date} s/d {end_date}")
                
                # Write Headers
                sheet.write(3, 0, "Keterangan Akun", header_format)
                sheet.write(3, 1, "Jumlah (IDR)", header_format)
                
                # Tracking formula row start
                section_start = None
                totals_rows = {}
                
                # Write Data Rows
                row_idx = 4
                for _, r in df.iterrows():
                    desc = str(r.get('Deskripsi', ''))
                    amount = r.get('Jumlah')
                    lvl = r.get('Level', 0)
                    r_type = r.get('Type', 'data')
                    
                    if r_type == 'spacer':
                        row_idx += 1
                        continue
                        
                    # Indentasi manual (tambah spasi di depan teks)
                    indent = "    " * int(lvl)
                    display_desc = indent + desc
                    
                    # Tentukan Format Teks & Angka
                    current_text_fmt = bold_text if r.get('Bold') else text_format
                    current_money_fmt = money_format
                    
                    if r_type in ['header', 'sub_header']:
                        section_start = row_idx + 1 # excel index next row
                        current_money_fmt = money_bold
                    elif r_type in ['total', 'grand_total']:
                        current_money_fmt = money_grand_total if r_type == 'grand_total' else money_bold
                        
                    # Write Desc
                    sheet.write(row_idx, 0, display_desc, current_text_fmt)
                    
                    # Write Number / Formula
                    if pd.notnull(amount) and amount != "":
                        desc_key = desc.strip()
                        if r_type == 'total':
                            start_excel = section_start + 1
                            end_excel = row_idx # previous row exactly matches 'row_idx' index in excel 1-base
                            if section_start and start_excel <= end_excel:
                                sheet.write_formula(row_idx, 1, f"=SUM(B{start_excel}:B{end_excel})", current_money_fmt, amount)
                            else:
                                sheet.write_number(row_idx, 1, float(amount), current_money_fmt)
                            totals_rows[desc_key] = row_idx + 1
                        elif r_type == 'grand_total':
                            if desc_key == "Total Seluruh Pendapatan":
                                refs = [totals_rows.get("Total Pendapatan Usaha"), totals_rows.get("Total Pendapatan Lainnya")]
                                parts = [f"B{v}" for v in refs if v]
                                sheet.write_formula(row_idx, 1, "=" + ("+".join(parts) if parts else "0"), current_money_fmt, amount)
                            elif desc_key == "Total Seluruh Beban":
                                refs = [totals_rows.get("Total HPP"), totals_rows.get("Total Beban Operasional"), totals_rows.get("Total Beban Lainnya")]
                                parts = [f"B{v}" for v in refs if v]
                                sheet.write_formula(row_idx, 1, "=" + ("+".join(parts) if parts else "0"), current_money_fmt, amount)
                            elif desc_key == "LABA BERSIH TAHUN BERJALAN":
                                ref_rev = totals_rows.get("Total Seluruh Pendapatan")
                                ref_exp = totals_rows.get("Total Seluruh Beban")
                                if ref_rev and ref_exp:
                                    sheet.write_formula(row_idx, 1, f"=B{ref_rev}-B{ref_exp}", current_money_fmt, amount)
                                else:
                                    sheet.write_number(row_idx, 1, float(amount), current_money_fmt)
                            elif desc_key == "TOTAL ASET":
                                refs = [totals_rows.get("Total Aset Lancar"), totals_rows.get("Total Aset Tetap")]
                                parts = [f"B{v}" for v in refs if v]
                                sheet.write_formula(row_idx, 1, "=" + ("+".join(parts) if parts else "0"), current_money_fmt, amount)
                            elif desc_key == "TOTAL KEWAJIBAN & EKUITAS":
                                refs = [totals_rows.get("Total Kewajiban"), totals_rows.get("Total Ekuitas")]
                                parts = [f"B{v}" for v in refs if v]
                                sheet.write_formula(row_idx, 1, "=" + ("+".join(parts) if parts else "0"), current_money_fmt, amount)
                            else:
                                sheet.write_number(row_idx, 1, float(amount), current_money_fmt)
                            totals_rows[desc_key] = row_idx + 1
                        else:
                            sheet.write_number(row_idx, 1, float(amount), current_money_fmt)
                            
                    row_idx += 1

            # --- 1. SHEET LABA RUGI ---
            write_financial_sheet(df_is, 'Laba Rugi', 'LAPORAN LABA RUGI')
            
            # --- 2. SHEET NERACA DIBUAT DUA TAB ---
            write_financial_sheet(df_bs_accum, 'Neraca (Standar)', 'LAPORAN NERACA (AKUMULATIF)')
            write_financial_sheet(df_bs_period, 'Neraca (Periodik)', 'LAPORAN NERACA (MUTASI PERIODE)')
            
            # --- 3. SHEET JURNAL UMUM (OLD EXCEL STYLE) ---
            if not df_journal.empty:
                sheet_j = workbook.add_worksheet('Jurnal Umum')
                
                # Title
                sheet_j.write(0, 0, "BUKU JURNAL UMUM", title_format)
                sheet_j.write(1, 0, f"Periode: {start_date} s/d {end_date}")
                
                # Headers Jurnal
                headers_j = ['DATE', 'FILE', 'DESCRIPTION', 'REF', 'DEBET', 'CREDIT']
                for col_num, data in enumerate(headers_j):
                    sheet_j.write(3, col_num, data, header_format)
                    
                # Lebar Kolom Jurnal
                sheet_j.set_column('A:A', 12) # DATE
                sheet_j.set_column('B:B', 35) # FILE
                sheet_j.set_column('C:C', 30) # DESCRIPTION
                sheet_j.set_column('D:D', 10) # REF
                sheet_j.set_column('E:F', 18) # DEBET & CREDIT
                
                row_idx = 4
                for _, r in df_journal.iterrows():
                    sheet_j.write(row_idx, 0, str(r.get('DATE', '')))
                    sheet_j.write(row_idx, 1, str(r.get('FILE', '')))
                    
                    # Logika indentasi Jurnal: Jika Kredit, geser sedikit teksnya
                    desc_j = str(r.get('DESCRIPTION', ''))
                    credit_val = float(r.get('CREDIT', 0))
                    if credit_val > 0:
                        desc_j = "    " + desc_j
                    
                    sheet_j.write(row_idx, 2, desc_j)
                    sheet_j.write(row_idx, 3, str(r.get('REF', '')))
                    
                    # Debet
                    debet_val = float(r.get('DEBET', 0))
                    if debet_val > 0:
                        sheet_j.write_number(row_idx, 4, debet_val, money_format)
                    else:
                        sheet_j.write(row_idx, 4, "-", text_format) # Pakai strip jika kosong
                        
                    # Credit
                    if credit_val > 0:
                        sheet_j.write_number(row_idx, 5, credit_val, money_format)
                    else:
                        sheet_j.write(row_idx, 5, "-", text_format)
                        
                    row_idx += 1

        output.seek(0)
        return output.getvalue()
    except Exception as e:
        logger.error(f"Excel Error: {e}", exc_info=True)
        return b""