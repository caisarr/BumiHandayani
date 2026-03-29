import re

with open("pdf_dump.txt", "r", encoding="utf-8") as f:
    text = f.read()

text_fixed = re.sub(r'(\.\d{2})(\d{2}/\d{2}/\d{4})', r'\1\n\2', text)
blocks = re.split(r'\n(?=\s*\d{2}/\d{2}/\d{4})', "\n" + text_fixed)

print("Number of blocks:", len(blocks))
extracted = 0
for block in blocks:
    if "Balance" in block and "Debit" in block: continue 
    date_match = re.search(r'^(\d{2})/(\d{2})/(\d{4})', block.strip())
    if not date_match: continue
    
    amounts = re.findall(r'(?<!\d)[0-9]{1,3}(?:,[0-9]{3})*\.\d{2}(?!\d)', block)
    if len(amounts) >= 2:
        extracted += 1

print("Number of extracted valid transactions:", extracted)
