from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uuid
import copy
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
)

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Kopi Bumi Handayani API",
    description="Backend API untuk Company Profile, Katalog Produk, Peta Kebun, Cerita Kopi & Profil Petani Kopi Bumi Handayani",
    version="1.0.0",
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
}


# =========================================================================
# PYDANTIC SCHEMAS (Sesuai Bagian 16 & 17 PRD)
# =========================================================================
class ProductSchema(BaseModel):
    nama: str
    harga: float
    kategori: str  # Arabika, Robusta, Liberika
    berat: int = 250
    stok: int = 25
    origin: str
    roast_level: str  # Light, Medium, Dark
    processing: str  # Natural, Full Washed, Honey, Wine Process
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
    lokasi_kebun: Optional[str] = "Gunungkidul, Bumi Handayani"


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
    kategori: str  # Kisah Kelompok, Asal Kopi, Proses Panen
    konten: str
    thumbnail: str
    ringkasan: Optional[str] = ""
    daerah_asal: Optional[str] = ""
    varietas: Optional[str] = ""
    karakter_rasa: Optional[str] = ""
    urutan: Optional[int] = 1


class UserLoginSchema(BaseModel):
    email: str
    password: str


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
        "version": "1.0.0",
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
    sort: Optional[str] = Query(None),  # terbaru, terlaris, harga_rendah, harga_tinggi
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
    else:  # terbaru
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
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=900&q=80",
            "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80",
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

    before_len = len(_store["products"])
    _store["products"] = [p for p in _store["products"] if p["id"] != product_id]
    if len(_store["products"]) == before_len:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")
    return {"message": "Produk berhasil dihapus", "id": product_id}


# =========================================================================
# 2. FARMER API (GET /farmers, GET /farmers/{id}, POST, PUT, DELETE)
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


@app.get("/farmers/{farmer_id}")
def get_farmer_detail(farmer_id: str):
    farmer = None
    if supabase:
        try:
            res = supabase.table("farmers").select("*").eq("id", farmer_id).execute()
            if res.data:
                farmer = res.data[0]
        except Exception:
            pass

    if not farmer:
        for f in _store["farmers"]:
            if f["id"] == farmer_id:
                farmer = f
                break

    if not farmer:
        raise HTTPException(status_code=404, detail="Profil petani tidak ditemukan")

    # Sertakan produk dari petani ini
    farmer_products = [
        p for p in _store["products"] if p.get("farmer_id") == farmer_id
    ]
    return {**farmer, "products": farmer_products}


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
    for idx, f in enumerate(_store["farmers"]):
        if f["id"] == farmer_id:
            _store["farmers"][idx] = {**f, **data}
            return _store["farmers"][idx]
    raise HTTPException(status_code=404, detail="Petani tidak ditemukan")


@app.delete("/farmers/{farmer_id}")
def delete_farmer(farmer_id: str):
    _store["farmers"] = [f for f in _store["farmers"] if f["id"] != farmer_id]
    return {"message": "Data petani berhasil dihapus", "id": farmer_id}


# =========================================================================
# 3. LOCATION API (GET /locations, GET /locations/{id}, POST, PUT, DELETE)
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


@app.get("/locations/{location_id}")
def get_location_detail(location_id: str):
    for loc in _store["locations"]:
        if loc["id"] == location_id:
            return loc
    raise HTTPException(status_code=404, detail="Lokasi kebun tidak ditemukan")


@app.post("/locations")
def create_location(payload: LocationSchema):
    new_loc = {
        "id": str(uuid.uuid4()),
        **payload.model_dump(),
    }
    _store["locations"].append(new_loc)
    return new_loc


@app.put("/locations/{location_id}")
def update_location(location_id: str, payload: LocationSchema):
    data = payload.model_dump()
    for idx, loc in enumerate(_store["locations"]):
        if loc["id"] == location_id:
            _store["locations"][idx] = {**loc, **data}
            return _store["locations"][idx]
    raise HTTPException(status_code=404, detail="Lokasi kebun tidak ditemukan")


@app.delete("/locations/{location_id}")
def delete_location(location_id: str):
    _store["locations"] = [
        loc for loc in _store["locations"] if loc["id"] != location_id
    ]
    return {"message": "Lokasi kebun berhasil dihapus", "id": location_id}


# =========================================================================
# 4. STORY API (GET /stories, GET /stories/{id}, POST, PUT, DELETE)
# =========================================================================
@app.get("/stories")
def get_stories(kategori: Optional[str] = Query(None)):
    items = _store["stories"]
    if supabase:
        try:
            res = supabase.table("stories").select("*").execute()
            if res.data:
                items = res.data
        except Exception:
            pass

    if kategori and kategori.lower() != "semua":
        return [
            s for s in items if s.get("kategori", "").lower() == kategori.lower()
        ]
    return items


@app.get("/stories/{story_id}")
def get_story_detail(story_id: str):
    for s in _store["stories"]:
        if s["id"] == story_id:
            return s
    raise HTTPException(status_code=404, detail="Cerita kopi tidak ditemukan")


@app.post("/stories")
def create_story(payload: StorySchema):
    new_story = {
        "id": str(uuid.uuid4()),
        **payload.model_dump(),
    }
    _store["stories"].append(new_story)
    return new_story


@app.put("/stories/{story_id}")
def update_story(story_id: str, payload: StorySchema):
    data = payload.model_dump()
    for idx, s in enumerate(_store["stories"]):
        if s["id"] == story_id:
            _store["stories"][idx] = {**s, **data}
            return _store["stories"][idx]
    raise HTTPException(status_code=404, detail="Cerita kopi tidak ditemukan")


@app.delete("/stories/{story_id}")
def delete_story(story_id: str):
    _store["stories"] = [s for s in _store["stories"] if s["id"] != story_id]
    return {"message": "Cerita berhasil dihapus", "id": story_id}


# =========================================================================
# 5. USER, AUTH & FAVORITE API
# =========================================================================
@app.post("/auth/login")
def login_user(payload: UserLoginSchema):
    for u in _store["users"]:
        if (
            u["email"].lower() == payload.email.lower()
            and u["password"] == payload.password
        ):
            user_safe = {k: v for k, v in u.items() if k != "password"}
            return {
                "token": f"kbh-token-{u['id']}",
                "user": user_safe,
            }
    raise HTTPException(status_code=401, detail="Email atau password salah")


@app.post("/auth/register")
def register_user(payload: UserRegisterSchema):
    for u in _store["users"]:
        if u["email"].lower() == payload.email.lower():
            raise HTTPException(status_code=400, detail="Email sudah terdaftar")

    new_user = {
        "id": str(uuid.uuid4()),
        "nama": payload.nama,
        "email": payload.email,
        "password": payload.password,
        "foto": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
        "no_hp": payload.no_hp or "",
        "alamat": payload.alamat or "",
        "role": "customer",
    }
    _store["users"].append(new_user)
    user_safe = {k: v for k, v in new_user.items() if k != "password"}
    return {
        "token": f"kbh-token-{new_user['id']}",
        "user": user_safe,
    }


@app.get("/users")
def get_users():
    return [{k: v for k, v in u.items() if k != "password"} for u in _store["users"]]


@app.put("/users/{user_id}")
def update_user_profile(user_id: str, payload: UserUpdateSchema):
    for idx, u in enumerate(_store["users"]):
        if u["id"] == user_id:
            updates = {
                k: v for k, v in payload.model_dump().items() if v is not None and v != ""
            }
            _store["users"][idx] = {**u, **updates}
            return {
                k: v for k, v in _store["users"][idx].items() if k != "password"
            }
    raise HTTPException(status_code=404, detail="Pengguna tidak ditemukan")


@app.delete("/users/{user_id}")
def delete_user(user_id: str):
    _store["users"] = [u for u in _store["users"] if u["id"] != user_id]
    return {"message": "User berhasil dihapus", "id": user_id}


@app.get("/favorites/{user_id}")
def get_user_favorites(user_id: str):
    favs = [f for f in _store["favorites"] if f["user_id"] == user_id]
    enriched = []
    for f in favs:
        prod = next(
            (p for p in _store["products"] if p["id"] == f["product_id"]), None
        )
        if prod:
            enriched.append({**f, "product": prod})
    return enriched


@app.post("/favorites")
def add_favorite(payload: FavoriteCreateSchema):
    existing = next(
        (
            f
            for f in _store["favorites"]
            if f["user_id"] == payload.user_id
            and f["product_id"] == payload.product_id
        ),
        None,
    )
    if existing:
        return existing

    new_fav = {
        "id": str(uuid.uuid4()),
        "user_id": payload.user_id,
        "product_id": payload.product_id,
    }
    _store["favorites"].append(new_fav)
    return new_fav


@app.delete("/favorites/{favorite_id}")
def remove_favorite(favorite_id: str):
    _store["favorites"] = [
        f
        for f in _store["favorites"]
        if f["id"] != favorite_id and f["product_id"] != favorite_id
    ]
    return {"message": "Dihapus dari favorit", "id": favorite_id}


# =========================================================================
# 6. SELLERS / WHATSAPP API
# =========================================================================
@app.get("/sellers")
def get_sellers():
    return _store["sellers"]
