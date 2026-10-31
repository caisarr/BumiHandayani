"""
Script Otomatis untuk Mengisi Data Awal (Seeding) ke Supabase
Kelompok Petani Kopi Merapi Bumi Handayani

Cara Penggunaan:
1. Pastikan file backend/.env sudah diisi dengan SUPABASE_URL dan SUPABASE_KEY (service_role atau anon key).
2. Jalankan:
   python seed_supabase.py
"""

import os
import sys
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
)


def seed():
    if not supabase:
        print("\n[ERROR] Supabase belum terhubung!")
        print("Silakan buka file 'backend/.env' dan isi:")
        print("SUPABASE_URL=https://xxxxxxxxxxxxxxxxxxxx.supabase.co")
        print("SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...")
        print("\nSetelah itu, jalankan kembali script ini: python seed_supabase.py\n")
        sys.exit(1)

    print("\n=======================================================")
    print("  MEMULAI PENGISIAN DATA (SEEDING) KE DATABASE SUPABASE")
    print("=======================================================\n")

    # 1. Farmers
    try:
        print("[1/6] Mengisi tabel 'farmers'...")
        for farmer in INITIAL_FARMERS:
            supabase.table("farmers").upsert(farmer).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_FARMERS)} data petani.")
    except Exception as e:
        print(f"      [X] Gagal memasukkan data farmers: {e}")

    # 2. Products
    try:
        print("[2/6] Mengisi tabel 'products'...")
        for product in INITIAL_PRODUCTS:
            supabase.table("products").upsert(product).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_PRODUCTS)} data produk kopi.")
    except Exception as e:
        print(f"      [X] Gagal memasukkan data products: {e}")

    # 3. Locations
    try:
        print("[3/6] Mengisi tabel 'locations'...")
        for loc in INITIAL_LOCATIONS:
            supabase.table("locations").upsert(loc).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_LOCATIONS)} data lokasi kebun.")
    except Exception as e:
        print(f"      [X] Gagal memasukkan data locations: {e}")

    # 4. Stories
    try:
        print("[4/6] Mengisi tabel 'stories'...")
        for story in INITIAL_STORIES:
            supabase.table("stories").upsert(story).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_STORIES)} data cerita kopi.")
    except Exception as e:
        print(f"      [X] Gagal memasukkan data stories: {e}")

    # 5. Sellers (jika tabel sellers dibuat)
    try:
        print("[5/6] Mengisi tabel 'sellers' (jika tersedia)...")
        for seller in INITIAL_SELLERS:
            supabase.table("sellers").upsert(seller).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_SELLERS)} data kontak penjual.")
    except Exception as e:
        print(f"      [-] Catatan tabel sellers: {e}")

    # 6. Users
    try:
        print("[6/6] Mengisi tabel 'users'...")
        for user in INITIAL_USERS:
            supabase.table("users").upsert(user).execute()
        print(f"      [V] Berhasil memasukkan {len(INITIAL_USERS)} data pengguna/admin.")
    except Exception as e:
        print(f"      [X] Gagal memasukkan data users: {e}")

    print("\n=======================================================")
    print("  [SELESAI] Data awal berhasil disinkronkan ke Supabase!")
    print("=======================================================\n")


if __name__ == "__main__":
    seed()

