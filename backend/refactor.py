with open("main.py", "r", encoding="utf-8") as f:
    text = f.read()

# Replace block 1
start_marker1 = "        # ==========================================\n        # VARIABEL MAPPING ASLI ANDA"
end_marker1 = 'nama_penipuan = ["MOHAMMAD ANGGA"]\n'
idx1 = text.find(start_marker1)
idx2 = text.find("nama_penipuan = [", idx1)
idx2 = text.find("]", idx2) + 2 # +2 for ]\n

if idx1 != -1 and idx2 != -1:
    text = text[:idx1] + "        from extract_pdf import extract_bank_statement\n" + text[idx2:]

# Replace block 2
start_marker2 = "            seen_keys = set()\n            raw_text_fallback = \"\""
end_trigger = '            if len(extracted_transactions) > 0:\n                parsed_json_input = extracted_transactions'
idx3 = text.find(start_marker2)
idx4 = text.find(end_trigger, idx3)

if idx3 != -1 and idx4 != -1:
    text = text[:idx3] + "            extracted_transactions, raw_text_fallback, total_pages = extract_bank_statement(file.file, bank_account_code)\n\n" + text[idx4:]

with open("main.py", "w", encoding="utf-8") as f:
    f.write(text)
print("Berhasil!")
