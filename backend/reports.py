import pandas as pd
import numpy as np
from database import supabase
from io import BytesIO
from datetime import date

# --- 1. DATA FETCHING (Robust Version) ---
def get_accounting_data(start_date: str, end_date: str):
    try:
        # 1. Ambil COA (Chart of Accounts)
        coa_res = supabase.table("chart_of_accounts").select("*").execute()
        coa = pd.DataFrame(coa_res.data)

        if coa.empty:
            return pd.DataFrame(), pd.DataFrame(), pd.DataFrame()

        # 2. Ambil Jurnal Header
        entries_res = supabase.table("journal_entries")\
            .select("*")\
            .gte("transaction_date", start_date)\
            .lte("transaction_date", end_date)\
            .execute()
        entries = pd.DataFrame(entries_res.data)

        if entries.empty:
            return pd.DataFrame(), coa, pd.DataFrame()

        # 3. Ambil Lines
        entry_ids = entries['id'].tolist()
        if not entry_ids:
             return pd.DataFrame(), coa, entries

        lines_res = supabase.table("journal_lines").select("*").in_("journal_id", entry_ids).execute()
        lines = pd.DataFrame(lines_res.data)

        if lines.empty:
            return pd.DataFrame(), coa, entries

        # 4. Gabungkan (Merge)
        if 'description' in entries.columns:
            entries.rename(columns={'description': 'description_entry'}, inplace=True)
        if 'invoice_number' not in entries.columns: 
             entries['invoice_number'] = "-"

        merged = lines.merge(entries, left_on='journal_id', right_on='id', suffixes=('_line', '_entry'))

        # Pastikan account_code string agar match
        merged['account_code'] = merged['account_code'].astype(str).str.strip()
        coa['account_code'] = coa['account_code'].astype(str).str.strip()

        final_df = merged.merge(coa, on='account_code', how='left')
        final_df = final_df.sort_values(['transaction_date', 'journal_id', 'debit_amount'], ascending=[True, True, False])

        return final_df, coa, entries

    except Exception as e:
        print(f"Error fetching data: {e}")
        return pd.DataFrame(), pd.DataFrame(), pd.DataFrame()

# --- 2. LOGIKA PERHITUNGAN ---
def calc_tb(df, coa):
    if df.empty:
        tb = coa[['account_code', 'account_name', 'account_type']].copy()
        tb['Debit'] = 0.0
        tb['Kredit'] = 0.0
    else:
        tb_grouped = df.groupby('account_code').agg(D=('debit_amount', 'sum'), C=('credit_amount', 'sum')).reset_index()
        tb = tb_grouped.merge(coa, on='account_code', how='right').fillna(0)
        tb['Net'] = tb['D'] - tb['C']
        tb['Debit'] = tb['Net'].apply(lambda x: x if x > 0 else 0)
        tb['Kredit'] = tb['Net'].apply(lambda x: abs(x) if x < 0 else 0)

    tb['Tipe_Num'] = tb['account_code'].astype(str).str[0].apply(lambda x: int(x) if x.isdigit() else 0)
    return tb[['account_code', 'account_name', 'account_type', 'Debit', 'Kredit', 'Tipe_Num']]\
             .rename(columns={'account_code':'Kode Akun', 'account_name':'Nama Akun', 'account_type':'Tipe'})

def generate_financial_reports(start_date: str, end_date: str):
    df, coa, raw_entries = get_accounting_data(start_date, end_date)

    # Trial Balance
    if not df.empty and 'entry_type' in df.columns:
        pre = df[df['entry_type'] != 'AJP']
        ajp = df[df['entry_type'] == 'AJP']
    else:
        pre = df; ajp = pd.DataFrame()

    tb_pre = calc_tb(pre, coa)
    tb_ajp = calc_tb(ajp, coa)

    # Worksheet
    ws = tb_pre[['Kode Akun', 'Nama Akun', 'Tipe', 'Tipe_Num', 'Debit', 'Kredit']].copy()
    ws.rename(columns={'Debit':'TB D', 'Kredit':'TB K'}, inplace=True)
    
    if not tb_ajp.empty:
        ws = ws.merge(tb_ajp[['Kode Akun', 'Debit', 'Kredit']], on='Kode Akun', how='left', suffixes=('', '_ajp')).fillna(0)
        ws.rename(columns={'Debit':'AJP D', 'Kredit':'AJP K'}, inplace=True)
    else:
        ws['AJP D'] = 0.0; ws['AJP K'] = 0.0

    ws['Net_Temp'] = (ws['TB D'] - ws['TB K']) + (ws['AJP D'] - ws['AJP K'])
    ws['Adj D'] = ws['Net_Temp'].apply(lambda x: x if x > 0 else 0)
    ws['Adj K'] = ws['Net_Temp'].apply(lambda x: abs(x) if x < 0 else 0)

    is_codes = [4, 5, 6, 8, 9]; bs_codes = [1, 2, 3]
    ws['IS D'] = ws.apply(lambda r: r['Adj D'] if r['Tipe_Num'] in is_codes else 0, axis=1)
    ws['IS K'] = ws.apply(lambda r: r['Adj K'] if r['Tipe_Num'] in is_codes else 0, axis=1)
    ws['BS D'] = ws.apply(lambda r: r['Adj D'] if r['Tipe_Num'] in bs_codes else 0, axis=1)
    ws['BS K'] = ws.apply(lambda r: r['Adj K'] if r['Tipe_Num'] in bs_codes else 0, axis=1)

    total_rev = ws['IS K'].sum(); total_exp = ws['IS D'].sum()
    net_income = total_rev - total_exp

    # Laba Rugi Report
    is_report = []
    rev_rows = ws[ws['Tipe_Num'].isin([4, 8])].copy()
    is_report.append({"Deskripsi": "PENDAPATAN", "Jumlah": None})
    for _, row in rev_rows.iterrows():
        if row['IS K'] > 0: is_report.append({"Deskripsi": row['Nama Akun'], "Jumlah": row['IS K']})
    is_report.append({"Deskripsi": "TOTAL PENDAPATAN", "Jumlah": total_rev})
    is_report.append({"Deskripsi": "", "Jumlah": None})
    
    exp_rows = ws[ws['Tipe_Num'].isin([5, 6, 9])].copy()
    is_report.append({"Deskripsi": "BEBAN", "Jumlah": None})
    for _, row in exp_rows.iterrows():
        if row['IS D'] > 0: is_report.append({"Deskripsi": row['Nama Akun'], "Jumlah": row['IS D']})
    is_report.append({"Deskripsi": "TOTAL BEBAN", "Jumlah": total_exp})
    is_report.append({"Deskripsi": "", "Jumlah": None})
    is_report.append({"Deskripsi": "LABA BERSIH", "Jumlah": net_income})
    df_is = pd.DataFrame(is_report)

    # Neraca Report
    asset_rows = ws[ws['Tipe_Num'] == 1].copy()
    liability_rows = ws[ws['Tipe_Num'] == 2].copy()
    equity_rows = ws[ws['Tipe_Num'] == 3].copy()
    
    total_asset = asset_rows['BS D'].sum() - asset_rows['BS K'].sum()
    total_liab = liability_rows['BS K'].sum() - liability_rows['BS D'].sum()
    total_equity_origin = equity_rows['BS K'].sum() - equity_rows['BS D'].sum()
    total_equity_final = total_equity_origin + net_income
    
    bs_report = []
    bs_report.append({"Deskripsi": "ASET", "Jumlah": None})
    for _, row in asset_rows.iterrows():
        val = row['BS D'] - row['BS K']
        if val != 0: bs_report.append({"Deskripsi": row['Nama Akun'], "Jumlah": val})
    bs_report.append({"Deskripsi": "TOTAL ASET", "Jumlah": total_asset})
    bs_report.append({"Deskripsi": "", "Jumlah": None})
    
    bs_report.append({"Deskripsi": "KEWAJIBAN", "Jumlah": None})
    for _, row in liability_rows.iterrows():
        val = row['BS K'] - row['BS D']
        if val != 0: bs_report.append({"Deskripsi": row['Nama Akun'], "Jumlah": val})
    bs_report.append({"Deskripsi": "TOTAL KEWAJIBAN", "Jumlah": total_liab})
    bs_report.append({"Deskripsi": "", "Jumlah": None})
    
    bs_report.append({"Deskripsi": "MODAL", "Jumlah": None})
    for _, row in equity_rows.iterrows():
        val = row['BS K'] - row['BS D']
        if val != 0: bs_report.append({"Deskripsi": row['Nama Akun'], "Jumlah": val})
    bs_report.append({"Deskripsi": "Laba Tahun Berjalan", "Jumlah": net_income})
    bs_report.append({"Deskripsi": "TOTAL MODAL", "Jumlah": total_equity_final})
    bs_report.append({"Deskripsi": "", "Jumlah": None})
    bs_report.append({"Deskripsi": "TOTAL KEWAJIBAN & MODAL", "Jumlah": total_liab + total_equity_final})
    df_bs = pd.DataFrame(bs_report)

    # Jurnal Umum
    if not df.empty:
        cols = ['transaction_date', 'invoice_number', 'description_entry', 'account_code', 'account_name', 'debit_amount', 'credit_amount']
        existing_cols = [c for c in cols if c in df.columns]
        df_ju = df[existing_cols].copy()
    else:
        df_ju = pd.DataFrame(columns=['transaction_date', 'invoice_number', 'description_entry', 'account_code', 'account_name', 'debit_amount', 'credit_amount'])

    return {"JU": df_ju, "WS": ws, "IS": df_is, "BS": df_bs}

def generate_excel_bytes(start, end):
    reports = generate_financial_reports(start, end)
    output = BytesIO()

    # Menggunakan XlsxWriter sebagai engine agar bisa formatting
    with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
        workbook = writer.book
        
        # --- DEFINISI FORMAT RUPIAH ---
        # Format: Accounting dengan simbol Rp, tanpa desimal, warna merah jika negatif
        money_fmt = workbook.add_format({'num_format': '_([$Rp-421]* #,##0_);_([$Rp-421]* (#,##0);_([$Rp-421]* "-"_);_(@_)'})
        header_fmt = workbook.add_format({'bold': True, 'bg_color': '#D3D3D3', 'border': 1})
        
        # 1. Sheet Laba Rugi
        reports['IS'].to_excel(writer, sheet_name='Laba Rugi', index=False)
        ws_is = writer.sheets['Laba Rugi']
        ws_is.set_column('A:A', 40) # Lebar Deskripsi
        ws_is.set_column('B:B', 20, money_fmt) # Lebar Jumlah + Format Uang

        # 2. Sheet Neraca
        reports['BS'].to_excel(writer, sheet_name='Neraca', index=False)
        ws_bs = writer.sheets['Neraca']
        ws_bs.set_column('A:A', 40)
        ws_bs.set_column('B:B', 20, money_fmt)

        # 3. Sheet Worksheet
        reports['WS'].to_excel(writer, sheet_name='Worksheet', index=False)
        ws_ws = writer.sheets['Worksheet']
        ws_ws.set_column('A:D', 15) # Info Akun
        ws_ws.set_column('E:N', 18, money_fmt) # Semua kolom angka (TB, AJP, Adj, IS, BS)

        # 4. Sheet Jurnal Umum
        reports['JU'].to_excel(writer, sheet_name='Jurnal Umum', index=False)
        ws_ju = writer.sheets['Jurnal Umum']
        ws_ju.set_column('A:B', 15)
        ws_ju.set_column('C:C', 30)
        ws_ju.set_column('F:G', 18, money_fmt) # Debit & Kredit

    return output.getvalue()