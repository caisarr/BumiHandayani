import os
import logging
from typing import Optional
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

url = os.environ.get("SUPABASE_URL")
if url:
    url = url.split("/rest/v1")[0].rstrip("/")
key = os.environ.get("SUPABASE_KEY")

supabase: Optional[Client] = None

if url and key and not url.startswith("YOUR_"):
    try:
        supabase = create_client(url, key)
        print("[OK] Koneksi Supabase Kopi Bumi Handayani Berhasil Diinisialisasi!")
    except Exception as e:
        logger.warning(f"[WARN] Gagal inisialisasi Supabase, menggunakan penyimpanan lokal: {e}")
        supabase = None
else:
    print("[INFO] SUPABASE_URL / SUPABASE_KEY belum diatur di .env. Menggunakan Local Data Store (Seed Data) otomatis.")
