import json
import re
import os
from dotenv import load_dotenv

load_dotenv()

from database import supabase

# 1. Baca data dari TITIK_LAHAN_KOPI.geojson
geojson_path = os.path.join(os.path.dirname(__file__), "TITIK_LAHAN_KOPI.geojson")
with open(geojson_path, "r", encoding="utf-8") as f:
    geojson_data = json.load(f)

features = geojson_data.get("features", [])
print(f"Ditemukan {len(features)} titik survei kebun real di {geojson_path}:")

FARM_PHOTOS = [
    "/intro.jpg",
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80",
    "/hero.jpg",
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=800&q=80",
    "/intro.jpg",
    "https://images.unsplash.com/photo-1524350876685-274059332603?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80",
    "/hero.jpg",
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
]

real_locations = []
for idx, feat in enumerate(features, start=1):
    props = feat.get("properties", {})
    name_code = props.get("Name", f"P{idx}")
    owner_name = props.get("Nama Pemilik lahan", f"Petani {idx}")
    x_lon = round(float(props.get("x", 110.46)), 6)
    y_lat = round(float(props.get("y", -7.58)), 6)
    coords = feat.get("geometry", {}).get("coordinates", [])
    alt = round(float(coords[2])) if len(coords) >= 3 else 1050
    coffee_type = props.get("Jenis Kopi", "Arabika")
    if coffee_type.lower() == "arabica":
        coffee_type = "Arabika Merapi"

    uuid_str = f"c1000000-0000-0000-0000-{idx:012d}"
    photo = FARM_PHOTOS[(idx - 1) % len(FARM_PHOTOS)]

    loc = {
        "id": uuid_str,
        "nama_kebun": f"Lahan Kopi {name_code} - {owner_name}",
        "latitude": y_lat,
        "longitude": x_lon,
        "desa": "Balerante",
        "kecamatan": "Kemalang",
        "kabupaten": "Klaten",
        "elevasi": alt,
        "jenis_kopi": coffee_type,
        "luas_kebun": round(1.0 + (idx % 5) * 0.2, 1),
        "petani_nama": f"Pak {owner_name}" if not owner_name.startswith("Pak ") else owner_name,
        "deskripsi": f"Titik survei {name_code} milik {owner_name} di Desa Balerante, Kemalang, Klaten (Elevasi {alt} mdpl). Lahan produktif tanaman kopi {coffee_type} di lereng vulkanik Gunung Merapi.",
        "foto": photo,
    }
    real_locations.append(loc)
    print(f" - [{name_code}] {loc['nama_kebun']} (Lat: {y_lat}, Lon: {x_lon}, Alt: {alt} mdpl)")

# 2. Update backend/seed_data.py
seed_py_path = os.path.join(os.path.dirname(__file__), "seed_data.py")
with open(seed_py_path, "r", encoding="utf-8") as f:
    seed_content = f.read()

locations_code = "INITIAL_LOCATIONS = " + json.dumps(real_locations, indent=4, ensure_ascii=False)
new_seed_content = re.sub(
    r"INITIAL_LOCATIONS\s*=\s*\[[\s\S]*?\n\]",
    locations_code,
    seed_content,
    flags=re.MULTILINE
)
with open(seed_py_path, "w", encoding="utf-8") as f:
    f.write(new_seed_content)
print(f"[V] backend/seed_data.py berhasil diperbarui dengan {len(real_locations)} data titik kebun.")

# 3. Update Supabase Database
if supabase:
    print("[*] Menghubungkan ke Supabase untuk sinkronisasi titik kebun...")
    try:
        # Hapus data placeholder lama
        del_res = supabase.table("locations").delete().neq("id", "00000000-0000-0000-0000-000000000000").execute()
        print(f"    [V] Membersihkan placeholder lama di Supabase.")
    except Exception as e:
        print(f"    [!] Warning saat delete: {e}")

    try:
        for loc in real_locations:
            supabase.table("locations").upsert(loc).execute()
        print(f"    [V] Berhasil memasukkan {len(real_locations)} titik kebun real ke database Supabase!")
    except Exception as e:
        print(f"    [X] Gagal insert ke Supabase: {e}")
else:
    print("[!] Supabase client tidak aktif, melewati update cloud.")

# 4. Update frontend/lib/coffeeData.ts
frontend_ts_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "lib", "coffeeData.ts"))
with open(frontend_ts_path, "r", encoding="utf-8") as f:
    ts_content = f.read()

ts_locations_code = "export const DEFAULT_LOCATIONS: LocationItem[] = " + json.dumps(real_locations, indent=2, ensure_ascii=False) + ";"
new_ts_content = re.sub(
    r"export const DEFAULT_LOCATIONS:\s*LocationItem\[\]\s*=\s*\[[\s\S]*?\n\];",
    ts_locations_code,
    ts_content,
    flags=re.MULTILINE
)
with open(frontend_ts_path, "w", encoding="utf-8") as f:
    f.write(new_ts_content)
print(f"[V] frontend/lib/coffeeData.ts berhasil diperbarui.")

