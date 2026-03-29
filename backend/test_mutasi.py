import PyPDF2
import pdfplumber
import re
import json

file_path = "mutasi.pdf"

is_rekening_koran = False
first_page_text = ""
with pdfplumber.open(file_path) as pdf:
    if len(pdf.pages) > 0:
        first_page_text = pdf.pages[0].extract_text()
        if first_page_text and ("Rekening Koran" in first_page_text or "Account Statement" in first_page_text):
            is_rekening_koran = True

full_extracted_text = ""
raw_text_fallback = ""

with pdfplumber.open(file_path) as pdf:
    for page in pdf.pages:
        page_text = page.extract_text(layout=is_rekening_koran) or page.extract_text()
        if page_text:
            full_extracted_text += page_text + "\n"
            raw_text_fallback += page_text + "\n"

print("is_rekening_koran:", is_rekening_koran)
text = full_extracted_text
print("Text length:", len(text))
print("Contains 'Transaction Ticket No':", "Transaction Ticket No" in text)
print("Contains 'Debit':", "Debit" in text)
print("Contains 'Credit':", "Credit" in text)
print("Contains 'Balance':", "Balance" in text)

extracted_transactions = []
# FORMAT 1
if "Transaction Ticket No" not in text and "Debit" in text and "Credit" in text and "Balance" in text:
    print("MATCHED FORMAT 1")
    text_fixed = re.sub(r'(\.\d{2})(\d{2}/\d{2}/\d{4})', r'\1\n\2', text)
    blocks = re.split(r'\n(?=\d{2}/\d{2}/\d{4})', "\n" + text_fixed)
    print("Number of blocks:", len(blocks))
else:
    print("MATCHED FORMAT 2 (ELSE)")
    text_clean = text.replace('"', '')
    blocks = re.split(r'(?i)Posting Date', text_clean)
    print("Number of blocks:", len(blocks))
    count = 0
    for block in blocks:
        if "Amount" not in block or "Transaction Description" not in block:
            continue
        count += 1
    print("Blocks with Amount & Transaction Description:", count)
