import pandas as pd
import numpy as np
from database import supabase
from io import BytesIO
from datetime import date

# --- 1. DATA FETCHING (Adaptasi dari kode lama) ---
def get_accounting_data(start_date: str, end_date: str):
    try:
        # Ambil Jurnal Header berdasarkan tanggal
        entries_res = supabase.table("journal_entries")\
            .select("*")\
            .gte("transaction_date", start_date)\
            .lte("transaction_date", end_date)\
            .execute()
            
        entries = pd.DataFrame(entries_res.data)
        
        # Jika tidak ada data, kembalikan kosong
        if entries.empty:
            return pd.DataFrame(), pd.DataFrame(), pd.DataFrame()

        # Ambil Jurnal Detail (Lines)
        entry_ids = entries['id'].tolist()
        lines_res = supabase.table("journal_lines").select("*").in_("journal_id", entry_ids).execute()
        lines = pd.DataFrame(lines_res.data)

        # Ambil COA (Daftar Akun)
        coa_res = supabase.table("chart_of_accounts").select("*").execute()
        coa = pd.DataFrame(coa_res.data)

        # Gabungkan Data (Merge)
        if 'description' in entries.columns: 
            entries.rename(columns={'description': 'description_entry'}, inplace=True)
        
        # Gabungkan Lines + Entries
        merged = lines.merge(entries, left_on='journal_id', right_on='id', suffixes=('_line', '_entry'))
        # Gabungkan dengan COA untuk dapat Nama Akun
        merged = merged.merge(coa, on='account_code', how='left')
        
        # Urutkan
        final_df = merged.sort_values(['transaction_date', 'journal_id', 'debit_amount'], ascending=[True, True, False])
        
        return final_df, coa, entries

    except Exception as e:
        print(f"Error fetching data: {e}")
        return pd.DataFrame(), pd.DataFrame(), pd.DataFrame()

# --- 2. LOGIKA PERHITUNGAN (Sama persis dengan kode lama) ---
def calc_tb(df, coa):
    """Menghitung Neraca Saldo"""
    if df.empty:
        tb = coa[['account_code', 'account_name', 'account_type']].copy()
        tb['Debit'] = 0.0; tb['Kredit'] = 0.0
    else:
        tb = df.groupby('account_code').agg(D=('debit_amount', 'sum'), C=('credit_amount', 'sum')).reset_index()
        tb = tb.merge(coa, on='account_code', how='right').fillna(0)
        tb['Net'] = tb['D'] - tb['C']
        
        tb['Debit'] = tb['Net'].apply(lambda x: x if x > 0 else 0)
        tb['Kredit'] = tb['Net'].apply(lambda x: abs(x) if x < 0 else 0)
    
    # Tambahkan kolom Tipe_Num untuk logika grouping (1=Aset, 4=Pendapatan, dll)
    tb['Tipe_Num'] = tb['account_code'].str[0].apply(lambda x: int(x) if str(x).isdigit() else 0)
    
    return tb[['account_code', 'account_name', 'account_type', 'Debit', 'Kredit', 'Tipe_Num']]\
             .rename(columns={'account_code':'Kode Akun', 'account_name':'Nama Akun', 'account_type':'Tipe'})\
             .sort_values('Kode Akun')

def generate_financial_reports(start_date: str, end_date: str):
    df, coa, raw_entries = get_accounting_data(start_date, end_date)
    
    # Pisahkan Regular vs AJP (Jika ada)
    if not df.empty and 'entry_type' in df.columns:
        pre = df[df['entry_type'] == 'REGULAR']
        ajp = df[df['entry_type'] == 'AJP']
    else:
        pre = df; ajp = pd.DataFrame()

    # Hitung Neraca Saldo (TB)
    tb_pre = calc_tb(pre, coa)
    tb_ajp = calc_tb(ajp, coa)

    # Buat Worksheet
    ws = coa[['account_code', 'account_name', 'account_type', 'normal_balance']].copy()
    ws.columns = ['Kode Akun', 'Nama Akun', 'Tipe', 'Normal']
    ws = ws.merge(tb_pre[['Kode Akun', 'Debit', 'Kredit']], on='Kode Akun', how='left').fillna(0).rename(columns={'Debit':'TB D', 'Kredit':'TB K'})
    ws = ws.merge(tb_ajp[['Kode Akun', 'Debit', 'Kredit']], on='Kode Akun', how='left').fillna(0).rename(columns={'Debit':'MJ D', 'Kredit':'MJ K'})
    
    # Hitung Adjusted TB
    def calc_adj(row):
        net_tb = row['TB D'] - row['TB K']
        net_mj = row['MJ D'] - row['MJ K']
        net_final = net_tb + net_mj
        return (net_final, 0) if net_final >= 0 else (0, abs(net_final))
        
    ws[['Adj D', 'Adj K']] = ws.apply(lambda x: pd.Series(calc_adj(x)), axis=1)
    
    # Persiapan Dataframe untuk Laporan Akhir
    df_calc = ws[['Kode Akun', 'Nama Akun', 'Tipe', 'Adj D', 'Adj K']].rename(columns={'Adj D':'Debit', 'Adj K':'Kredit'})
    df_calc['Tipe_Num'] = df_calc['Kode Akun'].str[0].apply(lambda x: int(x) if str(x).isdigit() else 0)

    # --- HITUNG LABA RUGI & NERACA ---
    # Sesuaikan kode akun Modal & Prive dengan Database Anda
    # Default: 3-1100 (Modal), 3-1200 (Prive)
    
    Total_Revenue = df_calc[df_calc['Tipe_Num'].isin([4, 8])]['Kredit'].sum()
    Total_Expense = df_calc[df_calc['Tipe_Num'].isin([5, 6, 9])]['Debit'].sum()
    Net_Income = Total_Revenue - Total_Expense
    
    # Modal Awal (Ambil dari saldo awal akun modal di Trial Balance)
    # Catatan: Untuk sistem sederhana, kita anggap TB Awal adalah Modal Awal
    modal_awal = df_calc[df_calc['Kode Akun'] == '3-1100']['Kredit'].sum()
    prive_val = df_calc[df_calc['Kode Akun'] == '3-1200']['Debit'].sum()
    Modal_Baru = modal_awal + Net_Income - prive_val

    # Pisahkan Akun IS (Laba Rugi) dan BS (Neraca)
    df_ws_final = df_calc.copy()
    IS_mask = df_ws_final['Tipe_Num'].isin([4, 5, 6, 8, 9])
    BS_mask = df_ws_final['Tipe_Num'].isin([1, 2, 3])
    
    df_ws_final['IS Debit'] = np.where(IS_mask, df_ws_final['Debit'], 0)
    df_ws_final['IS Kredit'] = np.where(IS_mask, df_ws_final['Kredit'], 0)
    df_ws_final['BS Debit'] = np.where(BS_mask, df_ws_final['Debit'], 0)
    df_ws_final['BS Kredit'] = np.where(BS_mask, df_ws_final['Kredit'], 0)

    # --- FORMATTING OUTPUT ---
    # Laba Rugi Sederhana
    df_is = pd.DataFrame([
        {'Deskripsi': 'TOTAL PENDAPATAN', 'Jumlah': Total_Revenue},
        {'Deskripsi': 'TOTAL BEBAN', 'Jumlah': Total_Expense},
        {'Deskripsi': 'LABA BERSIH', 'Jumlah': Net_Income}
    ])

    # Neraca Sederhana
    df_bs = pd.DataFrame([
        {'Deskripsi': 'TOTAL ASET', 'Jumlah': df_ws_final['BS Debit'].sum()},
        {'Deskripsi': 'TOTAL KEWAJIBAN + MODAL', 'Jumlah': df_ws_final['BS Kredit'].sum() + Net_Income} 
    ])
    
    # Jurnal Umum (Untuk Sheet JU)
    df_ju = df[['transaction_date', 'journal_id', 'account_code', 'account_name', 'description_entry', 'debit_amount', 'credit_amount']].copy()

    return {
        "JU": df_ju,
        "WS": df_ws_final,
        "IS": df_is,
        "BS": df_bs
    }

def generate_excel_bytes(start, end):
    """Membuat File Excel (Bytes)"""
    reports = generate_financial_reports(start, end)
    
    output = BytesIO()
    with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
        reports['JU'].to_excel(writer, sheet_name='Jurnal Umum', index=False)
        reports['WS'].to_excel(writer, sheet_name='Worksheet', index=False)
        reports['IS'].to_excel(writer, sheet_name='Laba Rugi', index=False)
        reports['BS'].to_excel(writer, sheet_name='Neraca', index=False)
        
    return output.getvalue()