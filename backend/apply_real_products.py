import json
import re
import os
from dotenv import load_dotenv

load_dotenv()

from database import supabase

REAL_PRODUCTS = [
    {
        "id": "b1000000-0000-0000-0000-000000000001",
        "nama": "Kopi Arabika Merapi Balerante — Roast Bean",
        "harga": 85000,
        "kategori": "Roast Bean",
        "berat": 250,
        "stok": 120,
        "origin": "Desa Balerante, Kemalang, Klaten (1.000–1.200 mdpl)",
        "roast_level": "Medium",
        "processing": "Full Washed",
        "deskripsi": "Biji kopi sangrai (roast bean) dan bubuk segar hasil petik merah 100% petani lereng vulkanik Gunung Merapi, Desa Balerante, Klaten. Memiliki aroma floral semerbak, acidity segar seimbang, sentuhan manis karamel dan gula aren alami dengan clean aftertaste yang lembut.",
        "foto": [
            "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
            "/hero.jpg"
        ],
        "rating": 4.9,
        "terjual": 380,
        "featured": True,
        "farmer_id": "f1000000-0000-0000-0000-000000000001",
        "created_at": "2026-03-01T10:00:00Z"
    },
    {
        "id": "b1000000-0000-0000-0000-000000000002",
        "nama": "Kopi Arabika Merapi Balerante — Green Bean",
        "harga": 125000,
        "kategori": "Green Bean",
        "berat": 1000,
        "stok": 500,
        "origin": "Desa Balerante, Kemalang, Klaten (1.000–1.200 mdpl)",
        "roast_level": "Mentah",
        "processing": "Full Washed / Dry Hull",
        "deskripsi": "Beras kopi mentah (green bean) kualitas Grade 1 hasil panen petik merah serentak petani lereng Merapi Desa Balerante. Biji tersortir rapi bebas cacat primer, kadar air stabil 11–12%, ideal untuk roastery artisan, kedai kopi, dan home roaster yang mendambakan karakter autentik vulkanik Merapi.",
        "foto": [
            "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80",
            "/intro.jpg"
        ],
        "rating": 4.9,
        "terjual": 540,
        "featured": True,
        "farmer_id": "f1000000-0000-0000-0000-000000000001",
        "created_at": "2026-03-01T10:00:00Z"
    }
]

print("Menyimpan 2 produk inti: Roast Bean & Green Bean...")

# 1. Update backend/seed_data.py
seed_py_path = os.path.join(os.path.dirname(__file__), "seed_data.py")
with open(seed_py_path, "r", encoding="utf-8") as f:
    seed_content = f.read()

prod_code = "INITIAL_PRODUCTS = " + json.dumps(REAL_PRODUCTS, indent=4, ensure_ascii=False)
new_seed_content = re.sub(
    r"INITIAL_PRODUCTS\s*=\s*\[[\s\S]*?\n\]\n\nINITIAL_LOCATIONS",
    prod_code + "\n\nINITIAL_LOCATIONS",
    seed_content,
    flags=re.MULTILINE
)
with open(seed_py_path, "w", encoding="utf-8") as f:
    f.write(new_seed_content)
print("[V] backend/seed_data.py berhasil diperbarui (2 produk).")

# 2. Update Supabase Database table 'products'
if supabase:
    print("[*] Menghubungkan ke Supabase untuk membersihkan 8 placeholder produk...")
    try:
        supabase.table("products").delete().neq("id", "00000000-0000-0000-0000-000000000000").execute()
        print("    [V] Seluruh 8 produk placeholder lama di Supabase berhasil dihapus.")
    except Exception as e:
        print(f"    [!] Warning saat delete: {e}")

    try:
        for p in REAL_PRODUCTS:
            supabase.table("products").upsert(p).execute()
        print(f"    [V] Berhasil memasukkan {len(REAL_PRODUCTS)} produk inti ke Supabase!")
    except Exception as e:
        print(f"    [X] Gagal insert ke Supabase: {e}")

# 3. Update frontend/lib/coffeeData.ts
frontend_ts_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "lib", "coffeeData.ts"))
with open(frontend_ts_path, "r", encoding="utf-8") as f:
    ts_content = f.read()

ts_prod_code = "export const DEFAULT_PRODUCTS: Product[] = " + json.dumps(REAL_PRODUCTS, indent=2, ensure_ascii=False) + ";"
new_ts_content = re.sub(
    r"export const DEFAULT_PRODUCTS:\s*Product\[\]\s*=\s*\[[\s\S]*?\n\];",
    ts_prod_code,
    ts_content,
    flags=re.MULTILINE
)
with open(frontend_ts_path, "w", encoding="utf-8") as f:
    f.write(new_ts_content)
print("[V] frontend/lib/coffeeData.ts berhasil diperbarui (2 produk).")

