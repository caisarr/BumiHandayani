import sys

with open('main.py', 'r', encoding='utf-8') as f:
    lines = f.readlines()

start_idx = -1
end_idx = -1

for i, line in enumerate(lines):
    if line.strip() == 'with pdfplumber.open(file.file) as pdf:' and 'if len(pdf.pages) > 0:' in lines[i+1]:
        start_idx = i + 1
        break

if start_idx != -1:
    for i in range(start_idx, len(lines)):
        rem_line = lines[i].replace(' ', '').replace('\t', '')
        if rem_line.startswith('iflen(extracted_transactions)>0:'):
            # Check indentation - it should be 12 spaces originally
            space_count = len(lines[i]) - len(lines[i].lstrip(' '))
            if space_count == 12:
                end_idx = i
                break

    if end_idx != -1:
        for i in range(start_idx, end_idx):
            if lines[i].strip():
                lines[i] = '    ' + lines[i]
                
        with open('main.py', 'w', encoding='utf-8') as f:
            f.writelines(lines)
        print(f"Indentation fixed from line {start_idx+1} to {end_idx}.")
    else:
        print("End idx not found")
else:
    print("Start idx not found")
