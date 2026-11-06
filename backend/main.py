from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid
import copy
import json
import logging
from dotenv import load_dotenv

from database import supabase
from seed_data import (
    INITIAL_PRODUCTS,
    INITIAL_FARMERS,
    INITIAL_LOCATIONS,
    INITIAL_STORIES,
    INITIAL_SELLERS,
    INITIAL_USERS,
    INITIAL_SITE_SETTINGS,
)

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Kopi Bumi Handayani API",
    description="Backend API untuk Company Profile, Katalog Produk, Peta Kebun, Cerita Kopi & Layout CMS Kopi Bumi Handayani",
    version="1.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================================================================
# IN-MEMORY / HYBRID DATA STORE (Sinkron dengan Supabase jika aktif)
# =========================================================================
_store = {
    "products": copy.deepcopy(INITIAL_PRODUCTS),
    "farmers": copy.deepcopy(INITIAL_FARMERS),
    "locations": copy.deepcopy(INITIAL_LOCATIONS),
    "stories": copy.deepcopy(INITIAL_STORIES),
    "sellers": copy.deepcopy(INITIAL_SELLERS),
    "users": copy.deepcopy(INITIAL_USERS),
    "favorites": [],
    "site_settings": copy.deepcopy(INITIAL_SITE_SETTINGS),
}


# =========================================================================
# PYDANTIC SCHEMAS
# =========================================================================
class ProductSchema(BaseModel):
    nama: str
    harga: float
    kategori: str
    berat: int = 250
    stok: int = 25
    origin: str
    roast_level: str
    processing: str
    deskripsi: str
    foto: List[str] = []
    rating: float = 4.8
    terjual: Optional[int] = 0
    featured: Optional[bool] = False
    farmer_id: Optional[str] = None


class FarmerSchema(BaseModel):
    nama: str
    foto: str
    umur: int
    luas_lahan: float
    jenis_kopi: str
    biografi: str
    kontak: str
    lokasi_kebun: Optional[str] = "Balerante, Lereng Merapi"


class LocationSchema(BaseModel):
    nama_kebun: str
    latitude: float
    longitude: float
    desa: str
    kecamatan: str
    kabupaten: str
    elevasi: int
    foto: str
    jenis_kopi: Optional[str] = "Arabika & Robusta"
    luas_kebun: Optional[float] = 2.5
    petani_nama: Optional[str] = "Kelompok Tani Bumi Handayani"
    deskripsi: Optional[str] = ""


class StorySchema(BaseModel):
    judul: str
    kategori: str
    konten: str
    thumbnail: str
    ringkasan: Optional[str] = ""
    daerah_asal: Optional[str] = ""
    varietas: Optional[str] = ""
    karakter_rasa: Optional[str] = ""
    urutan: Optional[int] = 1


class SellerSchema(BaseModel):
    nama: str
    role: str
    whatsapp: str
    area: Optional[str] = "Balerante & Yogyakarta"
    jam_operasional: Optional[str] = "07.00 - 20.00 WIB"
    foto: Optional[str] = "/logo-kbh.jpg"


class UserLoginSchema(BaseModel):
    email: str
    password: str


class AdminPasswordChangeSchema(BaseModel):
    current_email: str
    current_password: str
    new_email: Optional[str] = None
    new_password: str
    new_nama: Optional[str] = None


class UserRegisterSchema(BaseModel):
    nama: str
    email: str
    password: str
    no_hp: Optional[str] = ""
    alamat: Optional[str] = ""


class UserUpdateSchema(BaseModel):
    nama: Optional[str] = None
    foto: Optional[str] = None
    no_hp: Optional[str] = None
    alamat: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None


class FavoriteCreateSchema(BaseModel):
    user_id: str
    product_id: str


# =========================================================================
# ROOT & HEALTHCHECK
# =========================================================================
@app.get("/")
def root():
    return {
        "name": "Kopi Bumi Handayani API",
        "version": "1.1.0",
        "status": "online",
        "database": "supabase" if supabase else "local_seed_store",
    }


# =========================================================================
# 1. PRODUCT API (GET, GET/{id}, POST, PUT/{id}, DELETE/{id})
# =========================================================================
@app.get("/products")
def get_products(
    kategori: Optional[str] = Query(None),
    roast_level: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    min_rating: Optional[float] = Query(None),
    search: Optional[str] = Query(None),
    sort: Optional[str] = Query(None),
    featured: Optional[bool] = Query(None),
):
    items = _store["products"]
    if supabase:
        try:
            res = supabase.table("products").select("*").execute()
            if res.data:
                items = res.data
        except Exception as e:
            logger.warning(f"Fallback ke local store untuk /products: {e}")

    filtered = list(items)

    if kategori and kategori.lower() != "semua":
        kat_list = [k.strip().lower() for k in kategori.split(",")]
        filtered = [p for p in filtered if p.get("kategori", "").lower() in kat_list]

    if roast_level and roast_level.lower() != "semua":
        roast_list = [r.strip().lower() for r in roast_level.split(",")]
        filtered = [p for p in filtered if p.get("roast_level", "").lower() in roast_list]

    if min_price is not None:
        filtered = [p for p in filtered if float(p.get("harga", 0)) >= min_price]

    if max_price is not None:
        filtered = [p for p in filtered if float(p.get("harga", 0)) <= max_price]

    if min_rating is not None:
        filtered = [p for p in filtered if float(p.get("rating", 0)) >= min_rating]

    if featured is not None:
        filtered = [p for p in filtered if bool(p.get("featured", False)) == featured]

    if search:
        q = search.lower().strip()
        filtered = [
            p
            for p in filtered
            if q in p.get("nama", "").lower()
            or q in p.get("origin", "").lower()
            or q in p.get("kategori", "").lower()
            or q in p.get("deskripsi", "").lower()
        ]

    if sort == "harga_rendah":
        filtered.sort(key=lambda x: float(x.get("harga", 0)))
    elif sort == "harga_tinggi":
        filtered.sort(key=lambda x: float(x.get("harga", 0)), reverse=True)
    elif sort == "terlaris":
        filtered.sort(key=lambda x: int(x.get("terjual", 0)), reverse=True)
    else:
        filtered.sort(key=lambda x: x.get("created_at", ""), reverse=True)

    return filtered


@app.get("/products/{product_id}")
def get_product_detail(product_id: str):
    if supabase:
        try:
            res = supabase.table("products").select("*").eq("id", product_id).execute()
            if res.data:
                return res.data[0]
        except Exception:
            pass

    for p in _store["products"]:
        if p["id"] == product_id:
            return p
    raise HTTPException(status_code=404, detail="Produk kopi tidak ditemukan")


@app.post("/products")
def create_product(payload: ProductSchema):
    new_item = {
        "id": str(uuid.uuid4()),
        **payload.model_dump(),
        "created_at": datetime.utcnow().isoformat() + "Z",
    }
    if not new_item["foto"]:
        new_item["foto"] = [
            "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
        ]

    if supabase:
        try:
            res = supabase.table("products").insert(new_item).execute()
            if res.data:
                return res.data[0]
        except Exception as e:
            logger.warning(f"Insert local fallback: {e}")

    _store["products"].insert(0, new_item)
    return new_item


@app.put("/products/{product_id}")
def update_product(product_id: str, payload: ProductSchema):
    updated_data = payload.model_dump()
    if supabase:
        try:
            res = (
                supabase.table("products")
                .update(updated_data)
                .eq("id", product_id)
                .execute()
            )
            if res.data:
                return res.data[0]
        except Exception:
            pass

    for idx, p in enumerate(_store["products"]):
        if p["id"] == product_id:
            _store["products"][idx] = {**p, **updated_data}
            return _store["products"][idx]

    raise HTTPException(status_code=404, detail="Produk tidak ditemukan")


@app.delete("/products/{product_id}")
def delete_product(product_id: str):
    if supabase:
        try:
            supabase.table("products").delete().eq("id", product_id).execute()
        except Exception:
            pass

    _store["products"] = [p for p in _store["products"] if p["id"] != product_id]
    return {"message": "Produk berhasil dihapus", "id": product_id}


# =========================================================================
# 2. FARMER API
# =========================================================================
@app.get("/farmers")
def get_farmers():
    if supabase:
        try:
            res = supabase.table("farmers").select("*").execute()
            if res.data:
                return res.data
        except Exception:
            pass
    return _store["farmers"]


@app.post("/farmers")
def create_farmer(payload: FarmerSchema):
    new_farmer = {
        "id": str(uuid.uuid4()),
        **payload.model_dump(),
        "created_at": datetime.utcnow().isoformat() + "Z",
    }
    if supabase:
        try:
            res = supabase.table("farmers").insert(new_farmer).execute()
            if res.data:
                return res.data[0]
        except Exception:
            pass
    _store["farmers"].append(new_farmer)
    return new_farmer


@app.put("/farmers/{farmer_id}")
def update_farmer(farmer_id: str, payload: FarmerSchema):
    data = payload.model_dump()
    if supabase:
        try:
            res = (
                supabase.table("farmers")
                .update(data)
                .eq("id", farmer_id)
                .execute()
            )
            if res.data:
                return res.data[0]
        except Exception:
            pass
    for idx, f in enumerate(_store["farmers"]):
        if f["id"] == farmer_id:
            _store["farmers"][idx] = {**f, **data}
            return _store["farmers"][idx]
    raise HTTPException(status_code=404, detail="Data petani tidak ditemukan")


@app.delete("/farmers/{farmer_id}")
def delete_farmer(farmer_id: str):
    if supabase:
        try:
            supabase.table("farmers").delete().eq("id", farmer_id).execute()
        except Exception:
            pass
    _store["farmers"] = [f for f in _store["farmers"] if f["id"] != farmer_id]
    return {"message": "Data petani berhasil dihapus", "id": farmer_id}


# =========================================================================
# 3. LOCATION API (GET, POST, PUT, DELETE)
# =========================================================================
@app.get("/locations")
def get_locations(
    kabupaten: Optional[str] = Query(None),
    kecamatan: Optional[str] = Query(None),
    desa: Optional[str] = Query(None),
):
    items = _store["locations"]
    if supabase:
        try:
            res = supabase.table("locations").select("*").execute()
            if res.data:
                items = res.data
        except Exception:
            pass

    filtered = list(items)
    if kabupaten and kabupaten.lower() != "semua":
        filtered = [
            loc
            for loc in filtered
            if loc.get("kabupaten", "").lower() == kabupaten.lower()
        ]
    if kecamatan and kecamatan.lower() != "semua":
        filtered = [
            loc
            for loc in filtered
            if loc.get("kecamatan", "").lower() == kecamatan.lower()
        ]
    if desa and desa.lower() != "semua":
        filtered = [
            loc for loc in filtered if loc.get("desa", "").lower() == desa.lower()
        ]

    return filtered


@app.post("/locations")
def create_location(payload: LocationSchema):
    new_loc = {
        "id": str(uuid.uuid4()),
        **payload.model_dump(),
    }
    if supabase:
        try:
            res = supabase.table("locations").insert(new_loc).execute()
            if res.data:
                return res.data[0]
        except Exception:
            pass
    _store["locations"].append(new_loc)
    return new_loc


@app.put("/locations/{location_id}")
def update_location(location_id: str, payload: LocationSchema):
    data = payload.model_dump()
    if supabase:
        try:
            res = (
                supabase.table("locations")
                .update(data)
                .eq("id", location_id)
                .execute()
            )
            if res.data:
                return res.data[0]
        except Exception:
            pass
    for idx, loc in enumerate(_store["locations"]):
        if loc["id"] == location_id:
            _store["locations"][idx] = {**loc, **data}
            return _store["locations"][idx]
    raise HTTPException(status_code=404, detail="Lokasi kebun tidak ditemukan")


@app.delete("/locations/{location_id}")
def delete_location(location_id: str):
    if supabase:
        try:
            supabase.table("locations").delete().eq("id", location_id).execute()
        except Exception:
            pass
    _store["locations"] = [
        loc for loc in _store["locations"] if loc["id"] != location_id
    ]
    return {"message": "Lokasi kebun berhasil dihapus", "id": location_id}


# =========================================================================
# 4. STORY API (GET, POST, PUT, DELETE)
# =========================================================================
@app.get("/stories")
def get_stories(kategori: Optional[str] = Query(None)):
    items = _store["stories"]
    if supabase:
        try:
            res = supabase.table("stories").select("*").order("urutan").execute()
            if res.data:
                items = res.data
        except Exception:
            pass

    if kategori and kategori.lower() != "semua":
        return [
            s for s in items if s.get("kategori", "").lower() == kategori.lower()
        ]
    return items


@app.post("/stories")
def create_story(payload: StorySchema):
    new_story = {
        "id": str(uuid.uuid4()),
        **payload.model_dump(),
    }
    if supabase:
        try:
            res = supabase.table("stories").insert(new_story).execute()
            if res.data:
                return res.data[0]
        except Exception:
            pass
    _store["stories"].append(new_story)
    return new_story


@app.put("/stories/{story_id}")
def update_story(story_id: str, payload: StorySchema):
    data = payload.model_dump()
    if supabase:
        try:
            res = (
                supabase.table("stories")
                .update(data)
                .eq("id", story_id)
                .execute()
            )
            if res.data:
                return res.data[0]
        except Exception:
            pass
    for idx, s in enumerate(_store["stories"]):
        if s["id"] == story_id:
            _store["stories"][idx] = {**s, **data}
            return _store["stories"][idx]
    raise HTTPException(status_code=404, detail="Cerita kopi tidak ditemukan")


@app.delete("/stories/{story_id}")
def delete_story(story_id: str):
    if supabase:
        try:
            supabase.table("stories").delete().eq("id", story_id).execute()
        except Exception:
            pass
    _store["stories"] = [s for s in _store["stories"] if s["id"] != story_id]
    return {"message": "Cerita berhasil dihapus", "id": story_id}


# =========================================================================
# 5. SELLERS / WHATSAPP API (GET, POST, PUT, DELETE)
# =========================================================================
@app.get("/sellers")
def get_sellers():
    if supabase:
        try:
            res = supabase.table("sellers").select("*").execute()
            if res.data:
                return res.data
        except Exception:
            pass
    return _store["sellers"]


@app.post("/sellers")
def create_seller(payload: SellerSchema):
    new_seller = {
        "id": f"seller-{uuid.uuid4().hex[:8]}",
        **payload.model_dump(),
    }
    if supabase:
        try:
            res = supabase.table("sellers").insert(new_seller).execute()
            if res.data:
                return res.data[0]
        except Exception:
            pass
    _store["sellers"].append(new_seller)
    return new_seller


@app.put("/sellers/{seller_id}")
def update_seller(seller_id: str, payload: SellerSchema):
    data = payload.model_dump()
    if supabase:
        try:
            res = (
                supabase.table("sellers")
                .update(data)
                .eq("id", seller_id)
                .execute()
            )
            if res.data:
                return res.data[0]
        except Exception:
            pass
    for idx, s in enumerate(_store["sellers"]):
        if s["id"] == seller_id:
            _store["sellers"][idx] = {**s, **data}
            return _store["sellers"][idx]
    raise HTTPException(status_code=404, detail="Kontak penjual tidak ditemukan")


@app.delete("/sellers/{seller_id}")
def delete_seller(seller_id: str):
    if supabase:
        try:
            supabase.table("sellers").delete().eq("id", seller_id).execute()
        except Exception:
            pass
    _store["sellers"] = [s for s in _store["sellers"] if s["id"] != seller_id]
    return {"message": "Kontak penjual berhasil dihapus", "id": seller_id}


# =========================================================================
# 6. SITE SETTINGS & LAYOUT CMS API (GET & PUT /site-settings)
# =========================================================================
@app.get("/site-settings")
def get_site_settings():
    if supabase:
        # 1. Try reading from site_settings table if it exists
        try:
            res = supabase.table("site_settings").select("*").eq("id", "main").execute()
            if res.data and res.data[0].get("config"):
                _store["site_settings"] = res.data[0]["config"]
                return _store["site_settings"]
        except Exception:
            pass

        # 2. Try reading from Supabase Storage 'images/site_layout_config.json'
        try:
            raw_bytes = supabase.storage.from_("images").download("site_layout_config.json")
            if raw_bytes:
                parsed = json.loads(raw_bytes.decode("utf-8"))
                _store["site_settings"] = parsed
                return _store["site_settings"]
        except Exception:
            pass

    return _store["site_settings"]


@app.put("/site-settings")
def update_site_settings(payload: Dict[str, Any]):
    _store["site_settings"] = payload
    if supabase:
        # 1. Try upserting into site_settings table
        try:
            supabase.table("site_settings").upsert({
                "id": "main",
                "config": payload,
                "updated_at": datetime.utcnow().isoformat() + "Z",
            }).execute()
        except Exception:
            pass

        # 2. Also persist into Supabase Storage 'images/site_layout_config.json'
        try:
            json_bytes = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
            supabase.storage.from_("images").upload(
                "site_layout_config.json",
                json_bytes,
                file_options={"content-type": "application/json", "upsert": "true"},
            )
        except Exception as e:
            logger.warning(f"Storage config save fallback: {e}")

    return _store["site_settings"]


# =========================================================================
# 7. AUTHENTICATION & ADMIN ACCOUNT API
# =========================================================================
@app.post("/auth/login")
def login_user(payload: UserLoginSchema):
    email_clean = payload.email.strip().lower()
    users_list = _store["users"]

    if supabase:
        try:
            res = supabase.table("users").select("*").execute()
            if res.data:
                users_list = res.data
        except Exception:
            pass

    for u in users_list:
        if (
            u.get("email", "").lower() == email_clean
            and u.get("password") == payload.password
        ):
            user_safe = {k: v for k, v in u.items() if k != "password"}
            return {
                "token": f"kbh-token-{u['id']}",
                "user": user_safe,
            }

    raise HTTPException(status_code=401, detail="Email atau kata sandi salah")


@app.put("/auth/change-password")
def change_admin_password(payload: AdminPasswordChangeSchema):
    email_clean = payload.current_email.strip().lower()
    users_list = _store["users"]

    if supabase:
        try:
            res = supabase.table("users").select("*").execute()
            if res.data:
                users_list = res.data
        except Exception:
            pass

    target_user = None
    for u in users_list:
        if (
            u.get("email", "").lower() == email_clean
            and u.get("password") == payload.current_password
        ):
            target_user = u
            break

    if not target_user:
        raise HTTPException(status_code=401, detail="Kata sandi saat ini tidak sesuai")

    updates: Dict[str, Any] = {"password": payload.new_password}
    if payload.new_email:
        updates["email"] = payload.new_email.strip().lower()
    if payload.new_nama:
        updates["nama"] = payload.new_nama.strip()

    if supabase:
        try:
            supabase.table("users").update(updates).eq("id", target_user["id"]).execute()
        except Exception as e:
            logger.warning(f"Failed to update password in supabase: {e}")

    for idx, u in enumerate(_store["users"]):
        if u["id"] == target_user["id"]:
            _store["users"][idx] = {**u, **updates}

    updated_user = {**target_user, **updates}
    user_safe = {k: v for k, v in updated_user.items() if k != "password"}
    return {"message": "Kredensial admin berhasil diperbarui", "user": user_safe}
