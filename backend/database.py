import os
from supabase import create_client, Client
from dotenv import load_dotenv

# 1. Load kunci rahasia dari file .env
load_dotenv()

# 2. Ambil URL dan KEY
url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_KEY")

# 3. Cek apakah kunci ditemukan
if not url or not key:
    raise ValueError("[ERROR] File .env belum dibuat atau isinya kosong!")

# 4. Buat koneksi ke Supabase
supabase: Client = create_client(url, key)

print("[OK] Koneksi Supabase Berhasil Diinisialisasi!")