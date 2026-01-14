import pandas as pd
import io
import json
from database import supabase
from datetime import datetime

# --- HELPER: PEMBERSIH JSON ---
def clean_for_json(df):
    if df.empty: return []
    # Mengonversi DataFrame ke JSON string lalu ke List of Dicts
    # date_format='iso' memastikan tanggal format YYYY-MM-DD
    json_str = df.to_json(orient='records', date_format='iso')
    return json.loads(json_str)

# --- 1. CORE DATA FETCHING ---

def get_data_for_worksheet(end_date):
    """Mengambil saldo akhir semua akun per end_date."""
    # 1. Ambil Master Akun
    accounts = supabase.table("chart_of_accounts").select("*").order("account_code").execute().data
    df_acc = pd.DataFrame(accounts)
    
    # 2. Ambil Transaksi Jurnal
    lines_res = supabase.table("journal_lines").select(
        "account_code, debit_amount, credit_amount, journal_entries!inner(transaction_date)"
    ).lte("journal_entries.transaction_date", end_date).execute()
    
    df_lines = pd.DataFrame(lines_res.data)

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
        # Logika Saldo Normal: Aset & Beban bertambah di Debit
        is_debit_normal = row['account_type'] in ['Asset', 'Expense']
        debit = row['debit_amount']
        credit = row['credit_amount']
        
        balance = (debit - credit) if is_debit_normal else (credit - debit)
            
        worksheet_rows.append({
            "code": code,
            "name": row['account_name'],
            "type": row['account_type'],
            "balance": balance
        })
        
    return pd.DataFrame(worksheet_rows)

def get_journal_detail(start_date, end_date):
    """Mengambil detail jurnal untuk Excel Jurnal Umum."""
    # Menambahkan 'journal_id' untuk grouping
    res = supabase.table("journal_lines").select(
        "*, journal_entries!inner(id, transaction_date, invoice_number, description)"
    ).gte("journal_entries.transaction_date", start_date)\
     .lte("journal_entries.transaction_date", end_date)\
     .order("journal_entries(transaction_date)", desc=False)\
     .order("journal_id", desc=False)\
     .order("id", desc=False).execute()
    
    if not res.data: return pd.DataFrame()
    
    data = []
    for row in res.data:
        # Mapping agar sesuai Excel Lama:
        # DATE = Transaction Date
        # FILE = Deskripsi Transaksi (Header) / Invoice Number
        # DESCRIPTION = Nama Akun
        # REF = Kode Akun
        
        inv = row['journal_entries'].get('invoice_number')
        desc_header = row['journal_entries']['description']
        
        # Kolom FILE diisi Deskripsi Transaksi Utama
        file_col = desc_header
        if inv and inv != '-':
            file_col = f"{desc_header} (#{inv})"

        data.append({
            "journal_id": row['journal_id'], # Penting untuk grouping
            "DATE": row['journal_entries']['transaction_date'],
            "FILE": file_col,
            "account_code": row['account_code'], # Untuk merge nama akun
            "REF": row['account_code'],
            "DEBET": row['debit_amount'],
            "CREDIT": row['credit_amount']
        })
    
    df_j = pd.DataFrame(data)
    if not df_j.empty:
        accs = supabase.table("chart_of_accounts").select("account_code, account_name").execute().data
        df_acc = pd.DataFrame(accs)
        # Merge untuk dapat DESCRIPTION (Nama Akun)
        df_j = pd.merge(df_j, df_acc, on="account_code", how="left")
        df_j.rename(columns={'account_name': 'DESCRIPTION'}, inplace=True)
        
    return df_j

# --- 2. LOGIKA LAPORAN KEUANGAN (STRUKTUR) ---

def _add_row(rows, desc, amount=None, level=0, type="data", bold=False):
    rows.append({
        "Deskripsi": desc, "Jumlah": amount, "Level": level, 
        "Type": type, "Bold": bold
    })

def _process_financial_data(df_ws):
    if df_ws.empty: return pd.DataFrame(), pd.DataFrame()

    def get_sum(prefix): return df_ws[df_ws['code'].str.startswith(prefix, na=False)]['balance'].sum()
    def get_rows(prefix): return df_ws[df_ws['code'].str.startswith(prefix, na=False)].sort_values('code')

    # --- LABA RUGI ---
    is_rows = []
    _add_row(is_rows, "PENDAPATAN USAHA", level=0, type="header", bold=True)
    rev_total = 0
    for _, r in get_rows('4').iterrows():
        if r['balance'] != 0: 
            _add_row(is_rows, r['name'], r['balance'], level=1)
            rev_total += r['balance']
    _add_row(is_rows, "Total Pendapatan", rev_total, level=0, type="total", bold=True)
    _add_row(is_rows, "", type="spacer")

    _add_row(is_rows, "HARGA POKOK PENJUALAN", level=0, type="header", bold=True)
    cogs_total = 0
    for _, r in get_rows('5').iterrows():
        if r['balance'] != 0:
            _add_row(is_rows, r['name'], r['balance'], level=1)
            cogs_total += r['balance']
    _add_row(is_rows, "Total HPP", cogs_total, level=0, type="total", bold=True)
    _add_row(is_rows, "", type="spacer")

    gross_profit = rev_total - cogs_total
    _add_row(is_rows, "LABA KOTOR", gross_profit, level=0, type="grand_total", bold=True)
    _add_row(is_rows, "", type="spacer")

    _add_row(is_rows, "BEBAN OPERASIONAL", level=0, type="header", bold=True)
    opex_total = 0
    for _, r in get_rows('6').iterrows():
        if r['balance'] != 0:
            _add_row(is_rows, r['name'], r['balance'], level=1)
            opex_total += r['balance']
    _add_row(is_rows, "Total Beban", opex_total, level=0, type="total", bold=True)
    _add_row(is_rows, "", type="spacer")

    op_income = gross_profit - opex_total
    _add_row(is_rows, "LABA OPERASIONAL", op_income, level=0, type="grand_total", bold=True)
    
    other_net = get_sum('8') - get_sum('9')
    if other_net != 0:
        _add_row(is_rows, "", type="spacer")
        _add_row(is_rows, "PENDAPATAN & BEBAN LAINNYA", other_net, level=0, type="total", bold=True)

    net_income = op_income + other_net
    _add_row(is_rows, "", type="spacer")
    _add_row(is_rows, "LABA BERSIH TAHUN BERJALAN", net_income, level=0, type="grand_total", bold=True)

    # --- NERACA ---
    bs_rows = []
    _add_row(bs_rows, "ASET", level=0, type="header", bold=True)
    
    _add_row(bs_rows, "Aset Lancar", level=1, type="sub_header", bold=True)
    curr_asset = 0
    for _, r in df_ws[df_ws['code'].str.startswith('1-1', na=False)].iterrows():
        if r['balance'] != 0: 
            _add_row(bs_rows, r['name'], r['balance'], level=2)
            curr_asset += r['balance']
    _add_row(bs_rows, "Total Aset Lancar", curr_asset, level=1, type="total", bold=True)
    
    fixed_asset = 0
    fixed_rows = df_ws[df_ws['code'].str.startswith('1-2', na=False)]
    if not fixed_rows.empty and fixed_rows['balance'].sum() != 0:
        _add_row(bs_rows, "Aset Tidak Lancar", level=1, type="sub_header", bold=True)
        for _, r in fixed_rows.iterrows():
            if r['balance'] != 0: 
                _add_row(bs_rows, r['name'], r['balance'], level=2)
                fixed_asset += r['balance']
        _add_row(bs_rows, "Total Aset Tidak Lancar", fixed_asset, level=1, type="total", bold=True)
            
    _add_row(bs_rows, "", type="spacer")
    _add_row(bs_rows, "TOTAL ASET", curr_asset + fixed_asset, level=0, type="grand_total", bold=True)
    _add_row(bs_rows, "", type="spacer")

    _add_row(bs_rows, "KEWAJIBAN & EKUITAS", level=0, type="header", bold=True)
    liab = 0
    for _, r in get_rows('2').iterrows():
        if r['balance'] != 0:
            _add_row(bs_rows, r['name'], r['balance'], level=1)
            liab += r['balance']
            
    equity = 0
    for _, r in get_rows('3').iterrows():
        if r['balance'] != 0:
            _add_row(bs_rows, r['name'], r['balance'], level=1)
            equity += r['balance']
            
    _add_row(bs_rows, "Laba Tahun Berjalan", net_income, level=1)
    equity += net_income
    
    _add_row(bs_rows, "TOTAL PASIVA", liab + equity, level=0, type="grand_total", bold=True)

    return pd.DataFrame(is_rows), pd.DataFrame(bs_rows)

# --- 3. ENDPOINTS ---

def generate_financial_reports(start_date, end_date):
    df_ws = get_data_for_worksheet(end_date)
    df_is, df_bs = _process_financial_data(df_ws)
    
    # Perlu mapping untuk frontend journal juga (walau yang diminta excel)
    # Kita pakai fungsi excel untuk data mentahnya
    df_journal = get_journal_detail(start_date, end_date)
    # Mapping untuk frontend (karena nama kolom beda dengan excel lama)
    frontend_journal = []
    if not df_journal.empty:
        for _, row in df_journal.iterrows():
            frontend_journal.append({
                "journal_id": row['journal_id'],
                "transaction_date": row['DATE'],
                "invoice_number": "", # Sudah masuk FILE
                "description_entry": row['FILE'],
                "account_code": row['REF'],
                "account_name": row['DESCRIPTION'],
                "debit_amount": row['DEBET'],
                "credit_amount": row['CREDIT']
            })

    return {
        "IS": clean_for_json(df_is),
        "BS": clean_for_json(df_bs),
        "Journal": frontend_journal
    }

def generate_excel_bytes(start_date, end_date):
    """
    Membuat Excel Laporan Keuangan Lengkap (Pro Version).
    Format Sheet Jurnal Umum disesuaikan dengan permintaan (Old Excel Style).
    """
    output = io.BytesIO()
    
    df_ws = get_data_for_worksheet(end_date)
    df_is, df_bs = _process_financial_data(df_ws)
    df_journal = get_journal_detail(start_date, end_date)
    
    with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
        workbook = writer.book
        
        # --- STYLES ---
        rupiah_fmt = '_ "Rp"* #,##0_ ;_ "Rp"* -#,##0_ ;_ "Rp"* "-"_ ;_ @_ '
        
        # Style Judul & Header Laporan
        fmt_title = workbook.add_format({'bold': True, 'font_size': 14, 'align': 'center', 'font_name': 'Calibri'})
        fmt_subtitle = workbook.add_format({'italic': True, 'align': 'center', 'font_name': 'Calibri'})
        
        # Style Tabel Laporan (IS/BS)
        fmt_rpt_header = workbook.add_format({'bold': True, 'bg_color': '#D9E1F2', 'border': 1, 'font_name': 'Calibri'}) # Biru Muda
        fmt_rpt_text = workbook.add_format({'border': 0, 'font_name': 'Calibri'})
        fmt_rpt_money = workbook.add_format({'border': 0, 'num_format': rupiah_fmt, 'font_name': 'Calibri'})
        fmt_rpt_total = workbook.add_format({'bold': True, 'top': 1, 'num_format': rupiah_fmt, 'font_name': 'Calibri'})
        fmt_rpt_grand = workbook.add_format({'bold': True, 'top': 1, 'bottom': 6, 'num_format': rupiah_fmt, 'bg_color': '#FFF2CC', 'font_name': 'Calibri'}) # Kuning

        # Style Jurnal Umum (Old Excel)
        fmt_ju_header = workbook.add_format({'bold': True, 'bg_color': '#BFBFBF', 'border': 1, 'align': 'center', 'valign': 'vcenter', 'font_name': 'Arial', 'font_size': 10}) # Abu-abu
        fmt_ju_date = workbook.add_format({'border': 1, 'num_format': 'dd/mm/yy', 'align': 'center', 'valign': 'top', 'font_name': 'Arial', 'font_size': 10})
        fmt_ju_text = workbook.add_format({'border': 1, 'valign': 'top', 'font_name': 'Arial', 'font_size': 10, 'text_wrap': True})
        fmt_ju_ref = workbook.add_format({'border': 1, 'align': 'center', 'valign': 'top', 'font_name': 'Arial', 'font_size': 10})
        fmt_ju_money = workbook.add_format({'border': 1, 'num_format': '#,##0', 'valign': 'top', 'font_name': 'Arial', 'font_size': 10}) # Angka standar tanpa Rp di jurnal biasanya

        # --- FUNGSI PRINT LAPORAN (IS / BS) ---
        def write_financial_sheet(sheet_name, df_data, title):
            worksheet = workbook.add_worksheet(sheet_name)
            writer.sheets[sheet_name] = worksheet
            
            # Judul
            worksheet.merge_range('A1:C1', "KOPERASI TRISAKTI BHAKTI NUSANTARA", fmt_title)
            worksheet.merge_range('A2:C2', title, fmt_title)
            worksheet.merge_range('A3:C3', f"Periode: {start_date} s/d {end_date}", fmt_subtitle)
            
            # Header Tabel
            worksheet.write(4, 0, "KETERANGAN", fmt_rpt_header)
            worksheet.write(4, 1, "", fmt_rpt_header) # Spacer column
            worksheet.write(4, 2, "JUMLAH", fmt_rpt_header)
            
            row_idx = 5
            for _, row in df_data.iterrows():
                desc = row['Deskripsi']
                amt = row['Jumlah']
                level = row.get('Level', 0)
                Type = row.get('Type', 'data')
                
                # Spacer
                if Type == 'spacer':
                    row_idx += 1
                    continue
                
                # Indentasi
                indent = "    " * level
                worksheet.write(row_idx, 0, f"{indent}{desc}", fmt_rpt_text if not row.get('Bold') else workbook.add_format({'bold': True, 'font_name': 'Calibri'}))
                
                # Kolom Jumlah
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

        # 1. Sheet Laba Rugi
        write_financial_sheet("Laba Rugi", df_is, "LAPORAN LABA RUGI")
        
        # 2. Sheet Neraca
        write_financial_sheet("Neraca", df_bs, "LAPORAN POSISI KEUANGAN (NERACA)")

        # 3. Sheet Jurnal Umum (Old Excel Style)
        ju_name = 'JURNAL UMUM'
        ws_ju = workbook.add_worksheet(ju_name)
        writer.sheets[ju_name] = ws_ju
        
        # Header Jurnal
        headers = ['DATE', 'FILE', 'DESCRIPTION', 'REF', 'DEBET', 'CREDIT']
        for col, h in enumerate(headers):
            ws_ju.write(0, col, h, fmt_ju_header)
            
        row_idx = 1
        if not df_journal.empty:
            current_journal_id = None
            
            for _, row in df_journal.iterrows():
                jid = row['journal_id']
                is_new_tx = (jid != current_journal_id)
                
                # Kolom 1 & 2 (DATE, FILE) hanya diisi jika transaksi baru (Grouping)
                date_val = datetime.strptime(row['DATE'], '%Y-%m-%d') if is_new_tx else ""
                file_val = row['FILE'] if is_new_tx else ""
                
                if is_new_tx:
                    ws_ju.write_datetime(row_idx, 0, date_val, fmt_ju_date)
                    ws_ju.write(row_idx, 1, file_val, fmt_ju_text)
                else:
                    ws_ju.write(row_idx, 0, "", fmt_ju_date) # Empty cell with border
                    ws_ju.write(row_idx, 1, "", fmt_ju_text)

                # DESCRIPTION (Nama Akun)
                # Indentasi manual untuk Kredit (agar menjorok)
                desc_text = row['DESCRIPTION']
                if row['CREDIT'] > 0:
                    desc_text = f"      {desc_text}"
                ws_ju.write(row_idx, 2, desc_text, fmt_ju_text)
                
                # REF
                ws_ju.write(row_idx, 3, row['REF'], fmt_ju_ref)
                
                # DEBET & CREDIT
                d_val = row['DEBET'] if row['DEBET'] > 0 else ""
                c_val = row['CREDIT'] if row['CREDIT'] > 0 else ""
                
                ws_ju.write(row_idx, 4, d_val, fmt_ju_money)
                ws_ju.write(row_idx, 5, c_val, fmt_ju_money)
                
                current_journal_id = jid
                row_idx += 1
                
        # Atur Lebar Kolom Jurnal
        ws_ju.set_column('A:A', 12) # Date
        ws_ju.set_column('B:B', 35) # File
        ws_ju.set_column('C:C', 35) # Description
        ws_ju.set_column('D:D', 10) # Ref
        ws_ju.set_column('E:F', 18) # Debet/Credit

    output.seek(0)
    return output.read()