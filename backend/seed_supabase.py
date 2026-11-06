"""
Script Otomatis untuk Mengisi Data Awal (Seeding) ke Supabase
Kelompok Petani Kopi Merapi Bumi Handayani
"""

import os
import sys
import json
from dotenv import load_dotenv

load_dotenv()

from database import supabase
from seed_data import (
    INITIAL_FARMERS,
    INITIAL_PRODUCTS,
    INITIAL_LOCATIONS,
    INITIAL_STORIES,
    INITIAL_SELLERS,
    INITIAL_USERS,
    INITIAL_SITE_SETTINGS,
)


def seed():
    if not supabase:
        print("\n[ERROR] Supabase belum terhubung!")
        sys.exit(1)

    print("\n=======================================================")
    print("  MEMULAI PENGISIAN DATA (SEEDING) KE DATABASE SUPABASE")
    print("=======================================================\n")

    # 1. Farmers
    try:
        print("[1/7] Mengisi tabel 'farmers'...")
        for farmer in INITIAL_FARMERS:
            supabase.table("farmers").upsert(farmer).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_FARMERS)} data petani.")
    except Exception as e:
        print(f"      [X] Gagal memasukkan data farmers: {e}")

    # 2. Products
    try:
        print("[2/7] Mengisi tabel 'products'...")
        for product in INITIAL_PRODUCTS:
            supabase.table("products").upsert(product).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_PRODUCTS)} data produk kopi.")
    except Exception as e:
        print(f"      [X] Gagal memasukkan data products: {e}")

    # 3. Locations
    try:
        print("[3/7] Mengisi tabel 'locations'...")
        for loc in INITIAL_LOCATIONS:
            supabase.table("locations").upsert(loc).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_LOCATIONS)} data lokasi kebun.")
    except Exception as e:
        print(f"      [X] Gagal memasukkan data locations: {e}")

    # 4. Stories
    try:
        print("[4/7] Mengisi tabel 'stories'...")
        for story in INITIAL_STORIES:
            supabase.table("stories").upsert(story).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_STORIES)} data cerita kopi.")
    except Exception as e:
        print(f"      [X] Gagal memasukkan data stories: {e}")

    # 5. Sellers
    try:
        print("[5/7] Mengisi tabel 'sellers'...")
        for seller in INITIAL_SELLERS:
            supabase.table("sellers").upsert(seller).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_SELLERS)} data kontak penjual.")
    except Exception as e:
        print(f"      [-] Catatan tabel sellers: {e}")

    # 6. Users
    try:
        print("[6/7] Mengisi tabel 'users'...")
        for user in INITIAL_USERS:
            supabase.table("users").upsert(user).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_USERS)} data pengguna/admin.")
    except Exception as e:
        print(f"      [X] Gagal memasukkan data users: {e}")

    # 7. Site Settings & Storage Bucket
    try:
        print("[7/7] Menyiapkan Storage Bucket 'images' & Konfigurasi Layout...")
        buckets = [b.name for b in supabase.storage.list_buckets()]
        if "images" not in buckets:
            supabase.storage.create_bucket("images", options={"public": True})
        json_bytes = json.dumps(INITIAL_SITE_SETTINGS, ensure_ascii=False, indent=2).encode("utf-8")
        supabase.storage.from_("images").upload(
            "site_layout_config.json",
            json_bytes,
            file_options={"content-type": "application/json", "upsert": "true"},
        )
        print("      [V] Konfigurasi layout berhasil disimpan di Supabase Storage!")
    except Exception as e:
        print(f"      [-] Catatan konfigurasi layout: {e}")

    print("\n=======================================================")
    print("  [SELESAI] Data awal berhasil disinkronkan ke Supabase!")
    print("=======================================================\n")


if __name__ == "__main__":
    seed()
