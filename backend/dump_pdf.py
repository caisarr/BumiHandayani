import pdfplumber

with pdfplumber.open("mutasi.pdf") as pdf:
    text = pdf.pages[0].extract_text(layout=True)
    with open("pdf_dump.txt", "w", encoding="utf-8") as f:
        f.write(text)
