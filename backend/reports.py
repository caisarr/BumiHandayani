import pandas as pd
import io
import json
import logging
from database import supabase
from datetime import datetime, timedelta

# Setup Logging agar error terlihat di terminal
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# --- HELPER: PEMBERSIH JSON ---
def clean_for_json(df):
    if df.empty: return []
    # Mengatasi error NaN/Infinity saat convert ke JSON
    json_str = df.to_json(orient='records', date_format='iso')
    return json.loads(json_str)

# --- HELPER: PAGINATION ---
def fetch_all_pagination(query_builder, batch_size=1000):
    all_records = []
    start = 0
    while True:
        try:
            res = query_builder.range(start, start + batch_size - 1).execute()
            data = res.data
            if not data: break
            all_records.extend(data)
            if len(data) < batch_size: break
            start += batch_size
        except Exception as e:
            logger.error(f"Pagination Error: {e}")
            break
    return all_records

# --- 1. CORE DATA FETCHING ---
def get_data_for_worksheet(end_date):
    try:
        # 1. Ambil Master Akun
        q_acc = supabase.table("chart_of_accounts").select("*").order("account_code")
        accounts = fetch_all_pagination(q_acc)
        df_acc = pd.DataFrame(accounts)
        
        # 2. Ambil Transaksi Jurnal
        query_lines = supabase.table("journal_lines").select(
            "account_code, debit_amount, credit_amount, journal_entries!inner(transaction_date)"
        ).lte("journal_entries.transaction_date", end_date)
        
        lines_data = fetch_all_pagination(query_lines)
        df_lines = pd.DataFrame(lines_data)

        if df_acc.empty: 
            return pd.DataFrame()

        # --- FIX UTAMA: PASTIKAN TIPE DATA STRING AGAR BISA DI-MERGE ---
        df_acc['account_code'] = df_acc['account_code'].astype(str)
        
        # 3. Hitung Saldo
        if not df_lines.empty:
            # Pastikan account_code di jurnal juga string
            df_lines['account_code'] = df_lines['account_code'].astype(str)
            
            grouped = df_lines.groupby('account_code')[['debit_amount', 'credit_amount']].sum().reset_index()
            df_merged = pd.merge(df_acc, grouped, on='account_code', how='left').fillna(0)
        else:
            df_merged = df_acc.copy()
            df_merged['debit_amount'] = 0.0
            df_merged['credit_amount'] = 0.0

        worksheet_rows = []
        for _, row in df_merged.iterrows():
            code = str(row['account_code'])
            name = row.get('account_name', 'Unknown')
            
            # Cek kolom account_type, jika tidak ada, tebak dari prefix
            acc_type = row.get('account_type', '')
            if not acc_type:
                if code.startswith('1'): acc_type = 'Asset'
                elif code.startswith('2'): acc_type = 'Liability'
                elif code.startswith('3'): acc_type = 'Equity'
                elif code.startswith('4'): acc_type = 'Revenue'
                else: acc_type = 'Expense'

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
        logger.error(f"Error in get_data_for_worksheet: {e}")
        return pd.DataFrame() # Return empty DF biar gak 500

def get_journal_detail(start_date, end_date):
    try:
        query_journal = supabase.table("journal_lines").select(
            "*, journal_entries!inner(id, transaction_date, invoice_number, description)"
        ).gte("journal_entries.transaction_date", start_date)\
         .lte("journal_entries.transaction_date", end_date)\
         .order("journal_entries(transaction_date)", desc=False)
         
        data_journal = fetch_all_pagination(query_journal)
        if not data_journal: return pd.DataFrame()
        
        data = []
        for row in data_journal:
            inv = row['journal_entries'].get('invoice_number')
            desc = row['journal_entries'].get('description', '')
            file_col = f"{desc} (#{inv})" if inv else desc

            data.append({
                "journal_id": row['journal_id'],
                "DATE": row['journal_entries']['transaction_date'],
                "FILE": file_col,
                "account_code": str(row['account_code']),
                "REF": str(row['account_code']),
                "DEBET": float(row.get('debit_amount', 0)),
                "CREDIT": float(row.get('credit_amount', 0))
            })
        
        df_j = pd.DataFrame(data)
        if not df_j.empty:
            q_acc = supabase.table("chart_of_accounts").select("account_code, account_name")
            accs = fetch_all_pagination(q_acc)
            df_acc = pd.DataFrame(accs)
            
            if not df_acc.empty:
                df_acc['account_code'] = df_acc['account_code'].astype(str)
                df_j = pd.merge(df_j, df_acc, on="account_code", how="left")
                df_j.rename(columns={'account_name': 'DESCRIPTION'}, inplace=True)
            else:
                df_j['DESCRIPTION'] = df_j['account_code']
        
        return df_j
    except Exception as e:
        logger.error(f"Error in get_journal_detail: {e}")
        return pd.DataFrame()

# --- 2. PROCESSORS ---

def _add_row(rows, desc, amount=None, level=0, type="data", bold=False):
    rows.append({"Deskripsi": desc, "Jumlah": amount, "Level": level, "Type": type, "Bold": bold})

def _process_financial_data(df_ws):
    if df_ws.empty: return pd.DataFrame(), pd.DataFrame(), 0

    # Pastikan kolom code adalah string agar startswith tidak error
    df_ws['code'] = df_ws['code'].astype(str)

    def get_rows(prefix): return df_ws[df_ws['code'].str.startswith(str(prefix), na=False)].sort_values('code')

    # IS (Laba Rugi)
    is_rows = []
    _add_row(is_rows, "PENDAPATAN", level=0, type="header", bold=True)
    rev_total = 0
    for _, r in get_rows('4').iterrows():
        if r['balance'] != 0: 
            _add_row(is_rows, r['name'], r['balance'], level=1)
            rev_total += r['balance']
            
    # Include Pendapatan Lain (8) di total Revenue jika perlu, atau pisah
    other_rev = 0
    for _, r in get_rows('8').iterrows():
        if r['balance'] != 0:
            _add_row(is_rows, r['name'], r['balance'], level=1)
            other_rev += r['balance']
    
    total_revenue = rev_total + other_rev
    _add_row(is_rows, "Total Pendapatan", total_revenue, level=0, type="total", bold=True)
    _add_row(is_rows, "", type="spacer")

    _add_row(is_rows, "BEBAN & HPP", level=0, type="header", bold=True)
    exp_total = 0
    # Gabungkan 5 (HPP), 6 (Beban), 9 (Lain2)
    for prefix in ['5', '6', '9']:
        for _, r in get_rows(prefix).iterrows():
            if r['balance'] != 0:
                _add_row(is_rows, r['name'], r['balance'], level=1)
                exp_total += r['balance']
                
    _add_row(is_rows, "Total Beban", exp_total, level=0, type="total", bold=True)
    _add_row(is_rows, "", type="spacer")

    net_income = total_revenue - exp_total
    _add_row(is_rows, "LABA BERSIH", net_income, level=0, type="grand_total", bold=True)

    # BS (Neraca)
    bs_rows = []
    _add_row(bs_rows, "ASET", level=0, type="header", bold=True)
    assets_total = 0
    for _, r in get_rows('1').iterrows():
        if r['balance'] != 0:
            _add_row(bs_rows, r['name'], r['balance'], level=1)
            assets_total += r['balance']
    _add_row(bs_rows, "Total Aset", assets_total, level=0, type="grand_total", bold=True)
    _add_row(bs_rows, "", type="spacer")

    _add_row(bs_rows, "KEWAJIBAN & EKUITAS", level=0, type="header", bold=True)
    liab_total = 0
    for _, r in get_rows('2').iterrows():
        if r['balance'] != 0:
            _add_row(bs_rows, r['name'], r['balance'], level=1)
            liab_total += r['balance']
    
    equity_total = 0
    for _, r in get_rows('3').iterrows():
        if r['balance'] != 0:
            _add_row(bs_rows, r['name'], r['balance'], level=1)
            equity_total += r['balance']
            
    _add_row(bs_rows, "Laba Tahun Berjalan", net_income, level=1)
    equity_total += net_income
    
    _add_row(bs_rows, "Total Kewajiban & Ekuitas", liab_total + equity_total, level=0, type="grand_total", bold=True)

    return pd.DataFrame(is_rows), pd.DataFrame(bs_rows), net_income

def _process_cash_flow(start_date, end_date, net_income):
    # Simplified placeholder to prevent crash if data missing
    cf_rows = []
    _add_row(cf_rows, "Saldo Awal Kas", 0, bold=True)
    _add_row(cf_rows, "Perubahan Kas (Net Income)", net_income)
    _add_row(cf_rows, "Saldo Akhir Kas", net_income, type="grand_total", bold=True)
    return pd.DataFrame(cf_rows)

# --- 3. EXPORT FUNCTIONS ---

def generate_financial_reports(start_date, end_date):
    logger.info(f"Generating reports for {start_date} to {end_date}")
    try:
        df_ws = get_data_for_worksheet(end_date)
        df_is, df_bs, net_income = _process_financial_data(df_ws)
        df_cf = _process_cash_flow(start_date, end_date, net_income)
        df_journal = get_journal_detail(start_date, end_date)
        
        journal_json = []
        if not df_journal.empty:
            journal_json = df_journal.rename(columns={
                'DATE': 'transaction_date', 'FILE': 'description_entry',
                'REF': 'account_code', 'DESCRIPTION': 'account_name',
                'DEBET': 'debit_amount', 'CREDIT': 'credit_amount'
            }).to_dict(orient='records')

        return {
            "IS": clean_for_json(df_is),
            "BS": clean_for_json(df_bs),
            "CF": clean_for_json(df_cf),
            "Journal": journal_json
        }
    except Exception as e:
        logger.error(f"FATAL REPORT ERROR: {e}", exc_info=True)
        # Return empty structure to prevent Frontend Crash
        return {"IS": [], "BS": [], "CF": [], "Journal": []}

def generate_excel_bytes(start_date, end_date):
    output = io.BytesIO()
    try:
        df_ws = get_data_for_worksheet(end_date)
        df_is, df_bs, _ = _process_financial_data(df_ws)
        
        with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
            if not df_is.empty: df_is.to_excel(writer, sheet_name='Laba Rugi', index=False)
            if not df_bs.empty: df_bs.to_excel(writer, sheet_name='Neraca', index=False)
            
        output.seek(0)
        return output.getvalue() # Fixed: use getvalue() for BytesIO
    except Exception as e:
        logger.error(f"Excel Error: {e}")
        return b""