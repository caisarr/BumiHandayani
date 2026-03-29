import csv
from io import StringIO
from datetime import datetime
import json

# Dummy variables to match main.py context
bank_account_code = "1-1101"
koperasi_mapping = {
    "BAHARI BERDIKARI": "1-1101",   
    "SATU ASA": "1-1105",           
    "PERSATUAN BHAKTI": "1-1103",   
    "BERSATU MAKMUR": "1-1106",     
    "BHAKTI SENTOSA": "1-1104"      
}
nama_transportasi = ["SUNGKAR SURYO SAPUTRO", "RISDIANTO", "JUMAWAN", "IKHWAN ANGGORO"]
nama_produksi_susu = ["AMANDA ODIVIANI", "ANDINA LUN FELITA"]
nama_penipuan = ["MOHAMMAD ANGGA"]

seen_keys = set()
extracted_transactions = []

with open("mutasi.csv", "rb") as f:
    content = f.read()
    try:
        text = content.decode('utf-8-sig')
    except UnicodeDecodeError:
        text = content.decode('latin-1')

reader = csv.reader(StringIO(text), delimiter=';')
for row in reader:
    if not row or len(row) < 8: continue
    if "AccountNo" in row[0] or "PostDate" in row[2]: continue
    
    try:
        dt = datetime.strptime(row[2].strip(), "%d %B %Y %H:%M:%S")
        formatted_date = dt.strftime("%Y-%m-%d")
    except:
        continue
        
    description = row[3].strip()
    try:
        credit_val = float(row[5].replace(',', '')) if row[5].strip() else 0.0
    except:
        credit_val = 0.0
        
    try:
        debit_val = float(row[6].replace(',', '')) if row[6].strip() else 0.0
    except:
        debit_val = 0.0
        
    amount = credit_val if credit_val > 0 else debit_val
    if amount == 0: continue
    
    is_credit = credit_val > 0
    desc_upper = description.upper()
    
    unique_key = f"{formatted_date}_{amount}_{desc_upper}"
    if unique_key in seen_keys: continue
    seen_keys.add(unique_key)
    
    debit_acc = ""
    credit_acc = ""
    
    # LOGIKA PENENTUAN AKUN ASLI DARI PYTHON
    if is_credit: 
        debit_acc = bank_account_code 
        keyword_modal = ["SETOR TUNAI", "SETOR ATM", "CASH DEPOSIT", "CDM", "SETORAN TUNAI"]
        if any(k in desc_upper for k in keyword_modal):
            credit_acc = "3-1100"
        else:
            credit_acc = "4-1100" 
            for keyword, acc_code in koperasi_mapping.items():
                if keyword in desc_upper:
                    credit_acc = acc_code
                    break
    else: 
        credit_acc = bank_account_code
        keyword_cicilan_mobil = ["CICILAN", "ANGSURAN", "MOBIL", "LEASING", "FIF", "ACC ", " OTO ", "KREDITPLUS", "BAF "]
        is_cicilan_mobil = any(k in desc_upper for k in keyword_cicilan_mobil)
        keyword_pembelian = ["PEMBAYARAN", "PEMBELIAN", "PAYMENT", "PAY ", "BAYAR", "BELI", "PURCHASE"]
        is_pembayaran = any(k in desc_upper for k in keyword_pembelian)
        keyword_admin = ["ADMIN", "FEE", "ADM ", "PAJAK", "BIAYA BANK", "TAX"]
        is_admin_desc = any(k in desc_upper for k in keyword_admin)

        if any(nama in desc_upper for nama in nama_penipuan):
            debit_acc = "6-3100"
        elif any(nama in desc_upper for nama in nama_produksi_susu):
            debit_acc = "5-1200"
        elif any(nama in desc_upper for nama in nama_transportasi):
            debit_acc = "6-2500"
        elif "GAJI" in desc_upper or "SALARY" in desc_upper:
            debit_acc = "6-1500"
        elif "TALAN" in desc_upper or "TALANGAN" in desc_upper:
            debit_acc = "5-1100"
        elif "SEWA MOBIL" in desc_upper or "RENTAL MOBIL" in desc_upper:
            debit_acc = "6-1700"
        elif is_cicilan_mobil:
            debit_acc = "6-2700"
        elif "TOLL" in desc_upper or "TOL " in desc_upper or "E-TOLL" in desc_upper:
            debit_acc = "6-2300"
        elif is_admin_desc or amount in (1, 2500, 3000, 6200):
            if amount in (1, 2500, 3000, 6200):
                debit_acc = "9-1100"
            else:
                debit_acc = ""
        elif is_pembayaran and not is_cicilan_mobil:
            debit_acc = "5-1100"
        else:
            debit_acc = ""
            
    extracted_transactions.append({
        "transaction_date": formatted_date,
        "description": description.strip()[:40] + "...", # trunkated for display
        "debit_account_code": debit_acc,
        "credit_account_code": credit_acc,
        "amount": amount
    })

print(f"Total Transactions Parsed: {len(extracted_transactions)}")
print(f"Sample First 5:")
print(json.dumps(extracted_transactions[:5], indent=2))

identified = sum(1 for t in extracted_transactions if t['debit_account_code'] and t['credit_account_code'])
print(f"Identified by Python rules: {identified}")
print(f"Needs AI fallback: {len(extracted_transactions) - identified}")
