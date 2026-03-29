import pdfplumber
import re
import json
from collections import defaultdict

# ==========================================
# VARIABEL MAPPING ASLI ANDA
# ==========================================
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

def get_transaction_accounts(bank_account_code, is_credit, desc_upper, amount):
    """
    Logika Penentuan Akun Sesuai Aturan Asli.
    Returns: (debit_account_code, credit_account_code)
    """
    debit_acc = ""
    credit_acc = ""
    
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
            
    return debit_acc, credit_acc


def extract_bank_statement(file_obj, bank_account_code):
    """
    Fungsi utama mengekstrak PDF secara utuh menggunakan Regular Expression dan mengelompokkan kode akun.
    Returns: (extracted_transactions, raw_text_fallback, total_pages)
    """
    seen_keys = set()
    raw_text_fallback = ""
    extracted_transactions = []
    
    is_rekening_koran = False
    
    file_obj.seek(0)
    with pdfplumber.open(file_obj) as pdf:
        if len(pdf.pages) > 0:
            first_page_text = pdf.pages[0].extract_text()
            if first_page_text and ("Rekening Koran" in first_page_text or "Account Statement" in first_page_text):
                is_rekening_koran = True

    file_obj.seek(0)
    with pdfplumber.open(file_obj) as pdf:
        total_pages = len(pdf.pages)
        
        full_extracted_text = ""
        for page in pdf.pages:
            page_text = page.extract_text(layout=is_rekening_koran) or page.extract_text()
            if page_text:
                full_extracted_text += page_text + "\n"
                raw_text_fallback += page_text + "\n"
        
        # Memproses teks gabungan dari SEMUA halaman sekaligus
        text = full_extracted_text
        if not text: 
            return extracted_transactions, raw_text_fallback, total_pages
            
        if "Transaction Ticket No" not in text and "Debit" in text and "Credit" in text and "Balance" in text:
            # FORMAT 1 (Contoh: BCA IDR / Statement Standar)
            text_fixed = re.sub(r'(\.\d{2})(\d{2}/\d{2}/\d{4})', r'\1\n\2', text)
            
            # Tambahkan \s* karena layout=True dari pdfplumber melempar banyak spasi kosong sebelum tanggal
            blocks = re.split(r'\n(?=\s*\d{2}/\d{2}/\d{4})', "\n" + text_fixed)
            for block in blocks:
                if "Balance" in block and "Debit" in block: continue 
                
                date_match = re.search(r'^(\d{2})/(\d{2})/(\d{4})', block.strip())
                if not date_match: continue
                
                day, month, year = date_match.groups()
                formatted_date = f"{year}-{month}-{day}"
                
                amounts = re.findall(r'(?<!\d)[0-9]{1,3}(?:,[0-9]{3})*\.\d{2}(?!\d)', block)
                if len(amounts) < 2: continue
                
                balance_str = amounts[-1]
                
                if len(amounts) >= 3:
                    debit_val = float(amounts[-3].replace(',', ''))
                    credit_val = float(amounts[-2].replace(',', ''))
                else:
                    debit_val = float(amounts[-2].replace(',', ''))
                    credit_val = float(amounts[-1].replace(',', ''))
                    
                amount = credit_val if credit_val > 0 else debit_val
                if amount == 0: continue
                
                is_credit = credit_val > 0 
                
                lines = block.strip().split('\n')
                lines = [l.strip() for l in lines if l.strip()]
                start_idx = 0
                for i, l in enumerate(lines):
                    if not (re.match(r'^\d{2}/\d{2}/\d{4}$', l) or re.match(r'^\d{2}:\d{2}:\d{2}$', l)):
                        start_idx = i
                        break
                
                end_idx = len(lines)
                for i in range(len(lines)-1, -1, -1):
                    if re.match(r'^[0-9]{1,3}(?:,[0-9]{3})*\.\d{2}$', lines[i]):
                        end_idx = i
                    else:
                        break
                
                desc_parts = lines[start_idx:end_idx]
                description = " ".join(desc_parts) if desc_parts else "Transaksi Bank"
                
                # Bersihkan page headers/footers yang terselip
                description = re.sub(r'(?i)(page\s*\d+\s*of\s*\d+|halaman\s*\d+\s*dari\s*\d+|account statement|rekening koran|tanggal cetak.*|lanjutan\.\.\.)', '', description).strip()
                # Rapatkan spasi ganda
                description = re.sub(r'\s+', ' ', description).strip()
                desc_upper = description.upper()
                
                unique_key = f"{formatted_date}_{amount}_{balance_str}"
                if unique_key in seen_keys:
                    continue
                seen_keys.add(unique_key)
                
                debit_acc, credit_acc = get_transaction_accounts(bank_account_code, is_credit, desc_upper, amount)
                
                extracted_transactions.append({
                    "transaction_date": formatted_date,
                    "description": description.strip(),
                    "debit_account_code": debit_acc,
                    "credit_account_code": credit_acc,
                    "amount": amount
                })
                
        else:
            # FORMAT 2 (Posting Date)
            text_clean = text.replace('"', '')
            blocks = re.split(r'(?i)Posting Date', text_clean)
            
            for block in blocks:
                if "Amount" not in block or "Transaction Description" not in block:
                    continue
                    
                date_match = re.search(r'(\d{2}/\d{2}/\d{4})', block)
                amount_match = re.search(r'IDR\s*([0-9,]+\.\d{2})', block)
                
                if not (date_match and amount_match): 
                    continue
                    
                day, month, year = date_match.groups()
                formatted_date = f"{year}-{month}-{day}"
                amount = int(float(amount_match.group(1).replace(',', '')))
                
                is_credit = "Credit Account No" in block
                
                desc_lines = block.split('\n')
                description = "Transaksi Bank"
                desc_parts = []
                desc_started = False
                ref_no = None
                
                for line in desc_lines:
                    if "Reference No" in line:
                        ref_no = line.replace("Reference No", "").strip()
                    
                    if "Transaction Description" in line:
                        desc_started = True
                        desc_parts.append(line.replace("Transaction Description", "").strip())
                    elif desc_started:
                        if any(x in line for x in ["Reference No", "Cheque Number", "Transaction Ticket", "Details:", "Posting Date", "Effective Date"]):
                            desc_started = False
                        elif line.strip():
                            desc_parts.append(line.strip())
                
                if desc_parts:
                    description = " ".join(desc_parts)
                    
                desc_upper = description.upper()
                
                if ref_no and ref_no != "-":
                    if ref_no in seen_keys:
                        continue
                    seen_keys.add(ref_no)
                
                if not ref_no or ref_no == "-":
                    unique_key = f"{formatted_date}_{amount}_{desc_upper}" 
                    if unique_key in seen_keys: continue
                    seen_keys.add(unique_key)
                
                debit_acc, credit_acc = get_transaction_accounts(bank_account_code, is_credit, desc_upper, amount)
                
                extracted_transactions.append({
                    "transaction_date": formatted_date,
                    "description": description.strip(),
                    "debit_account_code": debit_acc,
                    "credit_account_code": credit_acc,
                    "amount": amount
                })

    return extracted_transactions, raw_text_fallback, total_pages