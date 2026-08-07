from fastapi import FastAPI, HTTPException, Query, Depends, File, UploadFile, Form
import PyPDF2
import pdfplumber
import re
import asyncio
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from typing import List, Optional
from database import supabase
from datetime import date
from decimal import Decimal
import logging
import os
import json
import time
from dotenv import load_dotenv

from google import genai
from google.genai import types

from reports import generate_excel_bytes, generate_financial_reports 

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================================================================
# INISIALISASI AI CLIENT (GOOGLE AI STUDIO)
# =========================================================================
API_KEY = os.getenv("GEMINI_API_KEY") 

ai_client = None
if API_KEY:
    ai_client = genai.Client(api_key=API_KEY)
    logger.info(f"[OK] AI API Key terdeteksi. Sistem AI siap digunakan!")
else:
    logger.error("[ERROR] GEMINI_API_KEY tidak ditemukan di .env!")

# MENGGUNAKAN GEMINI 3.1 FLASH-LITE (Paling hemat & aktif)
TARGET_AI_MODEL = "gemini-3.1-flash-lite"

# =========================================================================
# CACHE KATALOG PRODUK (5 menit TTL)
# Menghindari query Supabase berulang setiap kali AI Import dipanggil
# =========================================================================
_product_cache = {
    "data": None,
    "last_fetched": 0,
    "ttl": 300  # 5 menit dalam detik
}

def get_cached_products():
    """Ambil data produk dari cache. Jika cache expired, query ulang dari Supabase."""
    now = time.time()
    if _product_cache["data"] is None or (now - _product_cache["last_fetched"]) > _product_cache["ttl"]:
        logger.info("[Cache] Memperbarui cache katalog produk dari Supabase...")
        _product_cache["data"] = supabase.table("products").select("id, name, price, unit, category").eq("is_active", True).execute().data
        _product_cache["last_fetched"] = now
    else:
        logger.info(f"[Cache] Menggunakan cache katalog ({len(_product_cache['data'])} produk, umur {int(now - _product_cache['last_fetched'])}s)")
    return _product_cache["data"]

def invalidate_product_cache():
    """Reset cache ketika ada perubahan data produk (tambah/edit/hapus)."""
    _product_cache["data"] = None
    _product_cache["last_fetched"] = 0
    logger.info("[Cache] Cache katalog produk di-reset.")

ACC_SALES = "4-1100"       
ACC_COGS = "5-1100"        
ACC_INVENTORY = "5-1100"   
ACC_AR = "1-1999"          
ACC_STOCK_ADJUSTMENT = "8-1200" 

class AIParseRequest(BaseModel):
    raw_text: str

class InvoiceItemSchema(BaseModel):
    product_id: int
    quantity: float
    price: float
    cost: Optional[float] = 0 
    custom_name: Optional[str] = None
    custom_unit: Optional[str] = None

class InvoiceCreateSchema(BaseModel):
    contact_id: int
    issuer_name: str
    issuer_address: str
    issuer_phone: Optional[str] = ""
    invoice_number: str
    transaction_date: str
    invoice_category: Optional[str] = "BAHAN_BAKU" 
    items: List[InvoiceItemSchema]

class PurchaseItemSchema(BaseModel):
    product_id: int
    quantity: float
    cost: float
    cost_price: Optional[float] = None

class PurchaseCreateSchema(BaseModel):
    contact_id: Optional[int] = None 
    purchase_number: str
    transaction_date: str
    payment_account: str
    items: List[PurchaseItemSchema]

class ProductCreate(BaseModel):
    name: str
    category: Optional[str] = "Umum" 
    unit: str
    price: float
    cost_price: float
    stock: float
    opening_balance_account: str
    future_price: Optional[float] = 0 
    is_active: Optional[bool] = True

class ProductUpdate(BaseModel):
    name: str
    category: Optional[str] = "Umum"
    unit: str
    price: float
    cost_price: float
    future_price: Optional[float] = 0 

class PaymentSchema(BaseModel):
    payment_date: str
    payment_account: str

class JournalLineSchema(BaseModel):
    account_code: str
    debit: float
    credit: float

class ManualJournalSchema(BaseModel):
    transaction_date: str
    description: str
    lines: List[JournalLineSchema]

class ContactModel(BaseModel):
    name: str
    type: str  
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    pic_name: Optional[str] = None
    pic_phone: Optional[str] = None
    sales_account_code: Optional[str] = None      
    receivable_account_code: Optional[str] = None 

class StockOpnameSchema(BaseModel):
    product_id: int
    actual_stock: float
    description: str
    transaction_date: str

class ManualReceiptSchema(BaseModel):
    receipt_number: str
    transaction_date: str
    received_from: str
    amount: float
    description: str
    recipient_name: Optional[str] = "Admin Keuangan"

class AutoJournalRequest(BaseModel):
    bank_account_code: str
    mutation_text: str

@app.get("/")
def read_root():
    return {"message": "Koperasi Backend is Running", "ai_status": "Active" if API_KEY else "Inactive"}

@app.get("/products")
def get_products(limit: int = 1000, search: Optional[str] = None):
    try:
        query = supabase.table("products").select("*").eq("is_active", True).order("name")
        if search: query = query.ilike("name", f"%{search}%")
        return query.limit(limit).execute().data
    except Exception as e:
        logger.error(f"Products Error: {e}")
        return []

@app.post("/products")
def create_product(product: ProductCreate):
    try:
        new_prod = {
            "name": product.name,
            "category": product.category,
            "unit": product.unit,
            "price": product.price,
            "cost_price": product.cost_price,
            "stock": product.stock,
            "future_price": product.future_price,
            "is_active": True 
        }
        res_prod = supabase.table("products").insert(new_prod).execute()
        
        if not res_prod.data: raise HTTPException(status_code=500, detail="Gagal menyimpan produk")
        pid = res_prod.data[0]['id']

        total_value = product.stock * product.cost_price
        # if total_value > 0:
        #     je = {"transaction_date": str(date.today()), "description": f"Stok Awal: {product.name}", "entry_type": "OPENING_STOCK", "reference_id": pid}
        #     res_j = supabase.table("journal_entries").insert(je).execute()
        #     if res_j.data:
        #         jid = res_j.data[0]['id']
        #         lines = [
        #             {"journal_id": jid, "account_code": ACC_INVENTORY, "debit_amount": total_value, "credit_amount": 0},
        #             {"journal_id": jid, "account_code": product.opening_balance_account, "debit_amount": 0, "credit_amount": total_value}
        #         ]
        #         supabase.table("journal_lines").insert(lines).execute()
        return res_prod.data[0]
    except Exception as e:
        logger.error(f"Create Product Error: {e}") 
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        invalidate_product_cache()

@app.put("/products/{product_id}")
def update_product(product_id: int, payload: ProductUpdate):
    try:
        data = {
            "name": payload.name,
            "category": payload.category,
            "unit": payload.unit,
            "price": payload.price,
            "cost_price": payload.cost_price,
            "future_price": payload.future_price
        }
        res = supabase.table("products").update(data).eq("id", product_id).execute()
        invalidate_product_cache()
        return res.data
    except Exception as e:
        logger.error(f"Update Product Error: {e}")
        raise HTTPException(status_code=500, detail="Gagal mengupdate produk")

@app.delete("/products/{product_id}")
def delete_product(product_id: int):
    try:
        try:
            result = supabase.table("products").delete().eq("id", product_id).execute()
        except:
            result = supabase.table("products").update({"is_active": False}).eq("id", product_id).execute()
        invalidate_product_cache()
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Gagal menghapus produk: {str(e)}")

@app.get("/reports/trace-item")
def trace_item_by_name(name: str):
    try:
        res_prod = supabase.table("products")\
            .select("id, name, unit")\
            .ilike("name", f"%{name}%")\
            .limit(1)\
            .execute()
            
        if not res_prod.data:
            return {
                "found": False,
                "message": f"Produk dengan kata kunci '{name}' tidak ditemukan.",
                "sales_history": []
            }
            
        product = res_prod.data[0]
        pid = product['id']
        real_name = product['name']
        
        res_sales = supabase.table("invoice_items").select(
            "quantity, price, subtotal, cost_at_time, product_name_snapshot, product_unit_snapshot, \
             invoices!inner(id, invoice_number, transaction_date, \
             contacts(name))"
        ).eq("product_id", pid).order("invoices(transaction_date)", desc=True).execute()
        
        history = []
        total_sold = 0
        total_revenue = 0
        total_profit = 0

        if res_sales.data:
            for item in res_sales.data:
                inv = item.get('invoices', {})
                contact = inv.get('contacts', {})
                customer_name = contact.get('name') if contact else "Pelanggan Umum (Cash)"
                
                qty = item['quantity']
                price = item['price']
                subtotal = item['subtotal']
                
                cost_then = item.get('cost_at_time') or 0
                profit = (price - cost_then) * qty
                
                total_sold += qty
                total_revenue += subtotal
                total_profit += profit

                display_name = item.get('product_name_snapshot') or real_name
                display_unit = item.get('product_unit_snapshot') or product['unit']

                history.append({
                    "date": inv.get('transaction_date'),
                    "invoice_number": inv.get('invoice_number'),
                    "customer": customer_name,
                    "item_name": display_name,
                    "item_unit": display_unit,
                    "quantity": qty,
                    "price_per_unit": price,
                    "cost_per_unit": cost_then, 
                    "total": subtotal,
                    "profit": profit 
                })
        
        return {
            "found": True,
            "product_name": real_name,
            "product_unit": product['unit'],
            "summary": {
                "total_qty_sold": total_sold,
                "total_revenue": total_revenue,
                "total_profit": total_profit, 
                "transaction_count": len(history)
            },
            "sales_history": history
        }

    except Exception as e:
        logger.error(f"Trace Item Error: {e}")
        raise HTTPException(500, str(e))

@app.post("/ai/parse-order")
async def parse_order_with_ai(payload: AIParseRequest):
    if not ai_client:
        raise HTTPException(500, "API Key belum disetting di .env backend.")

    try:
        from rapidfuzz import process, fuzz
        
        products = get_cached_products()
        
        # ── KOMPRESI KATALOG (HEMAT TOKEN) ──
        # Daripada mengirim ID, Unit, dan Kategori, kita hanya mengirim daftar nama produk
        # dipisahkan dengan koma. Ini memangkas 70% token usage.
        product_names = [p['name'] for p in products]
        catalog_text = ", ".join(product_names)
        
        product_lookup = {p['name'].lower().strip(): p for p in products}
        

        
        # ── STRATEGI: AI mendapat DAFTAR LENGKAP PRODUK agar bisa mencocokan ──
        prompt = f"""Kamu adalah asisten parser pesanan untuk Koperasi. Tugasmu HANYA mengekstrak item pesanan dari teks user dan mencocokkannya dengan katalog produk yang tersedia.

KATALOG PRODUK YANG TERSEDIA:
{catalog_text}

TEKS PESANAN USER:
\"{payload.raw_text}\"

ATURAN KETAT:
1. Untuk SETIAP item yang disebutkan user, cocokkan dengan produk di katalog yang PALING MIRIP.
2. Gunakan "matched_name" untuk nama PERSIS dari katalog, dan "input_name" untuk teks asli user.
3. Jika user menulis singkatan (misal "bwg mrh" = "Bawang Merah", "myk grg" = "Minyak Goreng", "tlr" = "Telur"), cocokkan dengan produk yang paling logis.
4. Jika item user benar-benar TIDAK ADA padanannya di katalog, set matched_name ke null.
5. Ekstrak qty (jumlah). Jika tidak disebut, default 1.
6. Jika user menyebutkan harga spesifik, masukkan ke "price". Jika tidak, set null.
7. JANGAN mengarang produk yang tidak ada di katalog.

OUTPUT FORMAT (JSON array):
[
  {{"input_name": "teks asli user", "matched_name": "Nama Persis Dari Katalog atau null", "qty": 1, "price": null}}
]"""
        
        response = await asyncio.to_thread(
            ai_client.models.generate_content,
            model=TARGET_AI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.0,
                response_mime_type="application/json",
            )
        )
        
        if not response.text or not response.text.strip():
            raise ValueError("AI mengembalikan respons kosong. Coba lagi.")
        
        clean_json = response.text.replace("```json", "").replace("```", "").strip()
        start_idx = clean_json.find('[')
        end_idx = clean_json.rfind(']')
        
        if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
            clean_json = clean_json[start_idx:end_idx + 1]
        else:
            raise ValueError(f"AI tidak mengembalikan JSON array yang valid. Raw: {response.text[:200]}")

        extracted_items = json.loads(clean_json)
        logger.info(f"[AI Parse] Input: '{payload.raw_text[:100]}' → AI returned {len(extracted_items)} items")
        
        # ── MATCHING: Kombinasi AI match + Fuzzy fallback ──
        parsed_items = []
        
        for item in extracted_items:
            input_name = str(item.get("input_name", item.get("custom_name", ""))).strip()
            matched_name = item.get("matched_name", None)
            qty = item.get("qty", 1)
            price = item.get("price", None)
            
            matched_product = None
            confidence = 0.0
            
            # Strategi 1: Gunakan matched_name dari AI (exact lookup)
            if matched_name and matched_name.lower().strip() in product_lookup:
                matched_product = product_lookup[matched_name.lower().strip()]
                confidence = 100.0
                logger.info(f"  [MATCH-AI] '{input_name}' → '{matched_product['name']}' (exact)")
            
            # Strategi 2: Fuzzy match matched_name terhadap katalog
            if not matched_product and matched_name and product_names:
                best = process.extractOne(matched_name, product_names, scorer=fuzz.WRatio)
                if best and best[1] >= 80:
                    matched_product = products[best[2]]
                    confidence = best[1]
                    logger.info(f"  [MATCH-FUZZY-AI] '{input_name}' → '{matched_product['name']}' (score={best[1]:.0f})")
            
            # Strategi 3: Fuzzy match input_name asli terhadap katalog  
            if not matched_product and input_name and product_names:
                best = process.extractOne(input_name, product_names, scorer=fuzz.WRatio)
                if best and best[1] >= 75:
                    matched_product = products[best[2]]
                    confidence = best[1]
                    logger.info(f"  [MATCH-FUZZY-RAW] '{input_name}' → '{matched_product['name']}' (score={best[1]:.0f})")
            
            if matched_product:
                parsed_items.append({
                    "product_id": matched_product["id"],
                    "qty": qty,
                    "price": price,
                    "custom_name": input_name,
                    "matched_name": matched_product["name"],
                    "confidence": round(confidence, 2)
                })
            else:
                # Tidak ditemukan sama sekali → tetap masukkan tapi tandai unmatched
                logger.warning(f"  [NO MATCH] '{input_name}' tidak cocok dengan produk manapun")
                # Cari produk "Lain-lain" atau "Custom" sebagai fallback
                fallback_id = None
                for p in products:
                    if "lain" in p['name'].lower() or "custom" in p['name'].lower():
                        fallback_id = p['id']
                        break
                
                parsed_items.append({
                    "product_id": fallback_id,
                    "qty": qty,
                    "price": price,
                    "custom_name": input_name,
                    "matched_name": None,
                    "confidence": 0.0,
                    "unmatched": True
                })
        
        logger.info(f"[AI Parse] Result: {len(parsed_items)} items parsed, {sum(1 for x in parsed_items if x.get('confidence',0) >= 75)} high-confidence matches")
        return {"status": "success", "items": parsed_items, "model_used": f"{TARGET_AI_MODEL} + Catalog-Aware"}

    except Exception as e:
        logger.error(f"AI Critical Error: {e}")
        raise HTTPException(status_code=500, detail=f"Gagal memproses AI: {str(e)}")

@app.get("/invoices")
def get_invoices(limit: int = 2000, contact_id: Optional[int] = None, start_date: Optional[str] = None, end_date: Optional[str] = None, status: Optional[str] = None):
    try:
        query = supabase.table("invoices").select("*, contacts(name)").order("transaction_date", desc=True)
        if contact_id: query = query.eq("contact_id", contact_id)
        if start_date: query = query.gte("transaction_date", start_date)
        if end_date: query = query.lte("transaction_date", end_date)
        if status: query = query.eq("status", status)
        return query.limit(limit).execute().data
    except Exception as e:
        logger.error(f"Invoices Error: {e}")
        return []

@app.get("/invoices/grouped")
def get_grouped_invoices(start_date: Optional[str] = None, end_date: Optional[str] = None):
    try:
        query = supabase.table("invoices").select("*, contacts(name)")
        if start_date: query = query.gte("transaction_date", start_date)
        if end_date: query = query.lte("transaction_date", end_date)
        
        data = query.limit(5000).execute().data
        
        all_bahan_baku = 0
        all_operasional = 0
        all_susu = 0
        all_profit = 0
        
        grouped_map = {}
        
        for inv in data:
            profit = inv.get("total_profit") or 0
            amount = inv.get("total_amount") or 0
            
            all_profit += profit
            if inv.get("invoice_category") == "OPERASIONAL":
                all_operasional += amount
            elif inv.get("invoice_category") == "SUSU":
                all_susu += amount
            else:
                all_bahan_baku += amount
                
            contact = inv.get("contacts")
            name = contact.get("name") if contact else "Umum / Tanpa Nama"
            
            if name not in grouped_map:
                grouped_map[name] = []
            grouped_map[name].append(inv)
            
        group_array = []
        for key, invoices in grouped_map.items():
            total_amount = 0
            bahan_baku_amount = 0
            operasional_amount = 0
            susu_amount = 0
            total_profit = 0
            
            for inv in invoices:
                amount = inv.get("total_amount") or 0
                profit = inv.get("total_profit") or 0
                
                total_amount += amount
                total_profit += profit
                
                if inv.get("invoice_category") == "OPERASIONAL":
                    operasional_amount += amount
                elif inv.get("invoice_category") == "SUSU":
                    susu_amount += amount
                else:
                    bahan_baku_amount += amount
                    
            group_array.append({
                "contactName": key,
                "invoices": invoices,
                "totalAmount": total_amount,
                "bahanBakuAmount": bahan_baku_amount,
                "operasionalAmount": operasional_amount,
                "susuAmount": susu_amount,
                "totalProfit": total_profit,
                "isExpanded": False
            })
            
        group_array.sort(key=lambda x: x["totalAmount"], reverse=True)
        
        return {
            "groups": group_array,
            "grandTotal": {
                "bahanBaku": all_bahan_baku,
                "operasional": all_operasional,
                "susu": all_susu,
                "profit": all_profit
            }
        }
        
    except Exception as e:
        logger.error(f"Grouped Invoices Error: {e}")
        return {"groups": [], "grandTotal": {"bahanBaku": 0, "operasional": 0, "profit": 0}}

@app.post("/invoices")
def create_invoice(invoice: InvoiceCreateSchema):
    try:
        total_amount = 0
        total_profit = 0
        items_data = []

        for item in invoice.items:
            prod = supabase.table("products").select("id, name, unit, price, cost_price").eq("id", item.product_id).single().execute()
            if not prod.data: raise HTTPException(400, f"Produk ID {item.product_id} tidak ditemukan")
            
            p_data = prod.data
            
            if item.cost and item.cost > 0:
                current_cost = item.cost
            else:
                current_cost = p_data.get('cost_price', 0) or 0 
            
            line_total = item.quantity * item.price
            total_amount += line_total
            line_profit = (item.price - current_cost) * item.quantity
            total_profit += line_profit
            
            final_name = item.custom_name if item.custom_name and item.custom_name.strip() else p_data['name']
            final_unit = item.custom_unit if item.custom_unit and item.custom_unit.strip() else p_data['unit']

            items_data.append({
                "invoice_id": 0,
                "product_id": item.product_id,
                "product_name_snapshot": final_name,
                "product_unit_snapshot": final_unit,
                "quantity": item.quantity,
                "price": item.price,
                "cost_at_time": current_cost,
                "subtotal": line_total
            })

        invoice_data = {
            "contact_id": invoice.contact_id,
            "invoice_number": invoice.invoice_number,
            "transaction_date": invoice.transaction_date,
            "total_amount": total_amount,
            "total_profit": total_profit, 
            "status": "Unpaid",
            "issuer_name": invoice.issuer_name,
            "issuer_address": invoice.issuer_address,
            "issuer_phone": invoice.issuer_phone,
            "invoice_category": invoice.invoice_category
        }
        res_inv = supabase.table("invoices").insert(invoice_data).execute()
        
        if not res_inv.data: raise HTTPException(500, "Gagal membuat invoice header")
        invoice_id = res_inv.data[0]['id']

        for i in items_data: i["invoice_id"] = invoice_id
        supabase.table("invoice_items").insert(items_data).execute()

        return {"status": "success", "invoice_id": invoice_id}
    except Exception as e:
        logger.error(f"Create Invoice Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    
@app.get("/invoices/{id}/detail")
def get_invoice_detail(id: int):
    try:
        header = supabase.table("invoices").select("*, contacts(name, address)").eq("id", id).single().execute()
        items = supabase.table("invoice_items").select("*, products(name, unit, category)").eq("invoice_id", id).execute()
        return {"header": header.data, "items": items.data}
    except Exception as e: 
        raise HTTPException(404, f"Invoice tidak ditemukan: {str(e)}")

@app.put("/invoices/{invoice_id}")
def update_invoice(invoice_id: int, payload: InvoiceCreateSchema):
    try:
        old_items = supabase.table("invoice_items").select("*").eq("invoice_id", invoice_id).execute().data
        if not old_items: raise HTTPException(404, "Invoice tidak ditemukan")

        total_sales = 0
        total_profit = 0
        items_payload = []
        
        for item in payload.items:
            if not item.product_id:
                continue
            
            prod_res = supabase.table("products").select("name, unit, cost_price").eq("id", item.product_id).execute()
            if not prod_res.data: 
                continue
                
            p_data = prod_res.data[0]
            
            if item.cost and item.cost > 0:
                current_cost = item.cost
            else:
                current_cost = p_data.get('cost_price', 0) or 0
            
            qty = item.quantity
            price = item.price
            subtotal = qty * price
            
            total_sales += subtotal
            line_profit = (price - current_cost) * qty
            total_profit += line_profit
            
            final_name = item.custom_name if item.custom_name and item.custom_name.strip() else p_data['name']
            final_unit = item.custom_unit if item.custom_unit and item.custom_unit.strip() else p_data['unit']
            
            items_payload.append({
                "invoice_id": invoice_id,
                "product_id": item.product_id,
                "product_name_snapshot": final_name,
                "product_unit_snapshot": final_unit,
                "quantity": qty,
                "price": price,
                "cost_at_time": current_cost,
                "subtotal": subtotal
            })

        if not items_payload:
            raise HTTPException(400, "Tidak ada item valid untuk disimpan")

        # 1. Simpan salinan item lama untuk rollback
        old_items_backup = supabase.table("invoice_items").select("*").eq("invoice_id", invoice_id).execute().data
        
        try:
            # 2. Hapus item lama
            supabase.table("invoice_items").delete().eq("invoice_id", invoice_id).execute()
            
            # 3. Insert item baru
            supabase.table("invoice_items").insert(items_payload).execute()
        except Exception as e:
            # ROLLBACK: Kembalikan item lama jika insert baru gagal!
            logger.error(f"Insert items failed, rolling back! Error: {e}")
            if old_items_backup:
                # hapus apa pun yang mungkin sempat ter-insert (walau kecil kemungkinan)
                supabase.table("invoice_items").delete().eq("invoice_id", invoice_id).execute()
                # hilangkan 'id' agar auto-increment jalan lagi
                for old in old_items_backup:
                    old.pop('id', None)
                supabase.table("invoice_items").insert(old_items_backup).execute()
            raise HTTPException(500, f"Gagal menyimpan item, data dikembalikan ke semula. Error: {e}")

        # Update header
        supabase.table("invoices").update({
            "contact_id": payload.contact_id,
            "transaction_date": payload.transaction_date,
            "total_amount": total_sales,
            "total_profit": total_profit,
            "issuer_name": payload.issuer_name,
            "issuer_address": payload.issuer_address,
            "issuer_phone": payload.issuer_phone,
            "invoice_category": payload.invoice_category
        }).eq("id", invoice_id).execute()

        return {"status": "success", "message": "Revisi berhasil"}
    except Exception as e:
        logger.error(f"Update Error: {e}")
        raise HTTPException(500, str(e))
    
@app.delete("/invoices/{invoice_id}")
def delete_invoice(invoice_id: int):
    try:
        existing = supabase.table("invoices").select("id").eq("id", invoice_id).execute()
        if not existing.data: raise HTTPException(404, "Invoice tidak ditemukan")

        supabase.table("invoice_items").delete().eq("invoice_id", invoice_id).execute()

        # journals = supabase.table("journal_entries").select("id").eq("reference_id", invoice_id).execute().data
        # for j in journals:
        #     supabase.table("journal_lines").delete().eq("journal_id", j['id']).execute()
        #     supabase.table("journal_entries").delete().eq("id", j['id']).execute()

        res = supabase.table("invoices").delete().eq("id", invoice_id).execute()
        return {"status": "success", "message": "Invoice dan data terkait berhasil dihapus"}
    except Exception as e:
        logger.error(f"Delete Invoice Error: {e}")
        raise HTTPException(500, str(e))
    
class InvoiceStatusUpdateSchema(BaseModel):
    status: str

@app.put("/invoices/{invoice_id}/status")
def update_invoice_status(invoice_id: int, payload: InvoiceStatusUpdateSchema):
    try:
        supabase.table("invoices").update({"status": payload.status}).eq("id", invoice_id).execute()
        return {"status": "success", "new_status": payload.status}
    except Exception as e: 
        logger.error(f"Update Invoice Status Error: {e}")
        raise HTTPException(500, str(e))

@app.post("/invoices/{invoice_id}/pay")
def pay_invoice(invoice_id: int, payload: PaymentSchema):
    try:
        inv = supabase.table("invoices").select("*").eq("id", invoice_id).single().execute().data
        if not inv: raise HTTPException(404, "Invoice not found")
        
        # User requested to NOT generate journals for now, just update status
        supabase.table("invoices").update({"status": "Paid"}).eq("id", invoice_id).execute()
        return {"status": "paid"}
    except Exception as e: raise HTTPException(500, str(e))


# ---------- PDF Generation ----------
def _generate_invoice_pdf(inv_id: int) -> bytes:
    """Generate a single invoice PDF and return bytes."""
    from io import BytesIO
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.units import mm
    from reportlab.pdfgen import canvas as pdf_canvas
    from reportlab.lib import colors

    header = supabase.table("invoices").select("*, contacts(name)").eq("id", inv_id).single().execute()
    if not header.data:
        raise HTTPException(404, f"Invoice #{inv_id} tidak ditemukan")
    inv = header.data
    items = supabase.table("invoice_items").select("*, products(name, unit, category)").eq("invoice_id", inv_id).execute().data or []

    buf = BytesIO()
    c = pdf_canvas.Canvas(buf, pagesize=A4)
    w, h = A4

    # --- Header ---
    c.setFont("Helvetica-Bold", 18)
    c.drawString(25*mm, h - 25*mm, "INVOICE")
    c.setFont("Helvetica", 9)
    c.drawString(25*mm, h - 32*mm, "Koperasi Trisakti Bhakti Nusantara")

    c.setFont("Helvetica-Bold", 10)
    c.drawRightString(w - 25*mm, h - 25*mm, inv.get("invoice_number", "-"))
    c.setFont("Helvetica", 9)
    c.drawRightString(w - 25*mm, h - 32*mm, f"Tanggal: {inv.get('transaction_date', '-')}")
    due = inv.get("due_date", "-")
    c.drawRightString(w - 25*mm, h - 37*mm, f"Jatuh Tempo: {due if due else '-'}")
    status = inv.get("status", "Unpaid")
    c.drawRightString(w - 25*mm, h - 42*mm, f"Status: {status}")

    # --- Bill To ---
    contact = inv.get("contacts") or {}
    y = h - 55*mm
    c.setFont("Helvetica-Bold", 9)
    c.drawString(25*mm, y, "Kepada:")
    c.setFont("Helvetica", 9)
    c.drawString(25*mm, y - 5*mm, contact.get("name") or "-")

    # --- Table Header ---
    y = h - 80*mm
    c.setFillColor(colors.HexColor("#1e293b"))
    c.rect(25*mm, y - 1*mm, w - 50*mm, 7*mm, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 8)
    c.drawString(27*mm, y + 1*mm, "No")
    c.drawString(37*mm, y + 1*mm, "Nama Barang")
    c.drawRightString(115*mm, y + 1*mm, "Qty")
    c.drawRightString(135*mm, y + 1*mm, "Satuan")
    c.drawRightString(160*mm, y + 1*mm, "Harga")
    c.drawRightString(w - 27*mm, y + 1*mm, "Subtotal")

    # --- Table Rows ---
    c.setFillColor(colors.black)
    c.setFont("Helvetica", 8)
    row_y = y - 7*mm
    for idx, item in enumerate(items, 1):
        if row_y < 30*mm:
            c.showPage()
            row_y = h - 25*mm
            c.setFont("Helvetica", 8)

        prod = item.get("products") or {}
        name = item.get("product_name_snapshot") or prod.get("name") or f"Item #{item.get('product_id','?')}"
        qty = float(item.get("quantity") or 0)
        price = float(item.get("unit_price") or 0)
        sub = float(item.get("subtotal") or qty * price)
        unit = prod.get("unit") or "pcs"

        if idx % 2 == 0:
            c.setFillColor(colors.HexColor("#f8fafc"))
            c.rect(25*mm, row_y - 1*mm, w - 50*mm, 6*mm, fill=1, stroke=0)
            c.setFillColor(colors.black)

        c.drawString(27*mm, row_y + 1*mm, str(idx))
        c.drawString(37*mm, row_y + 1*mm, name[:40])
        c.drawRightString(115*mm, row_y + 1*mm, f"{qty:,.0f}")
        c.drawRightString(135*mm, row_y + 1*mm, unit)
        c.drawRightString(160*mm, row_y + 1*mm, f"Rp {price:,.0f}")
        c.drawRightString(w - 27*mm, row_y + 1*mm, f"Rp {sub:,.0f}")
        row_y -= 6*mm

    # --- Total ---
    row_y -= 4*mm
    c.setStrokeColor(colors.HexColor("#e2e8f0"))
    c.line(100*mm, row_y + 5*mm, w - 25*mm, row_y + 5*mm)
    c.setFont("Helvetica-Bold", 10)
    c.drawRightString(160*mm, row_y, "TOTAL")
    total = float(inv.get("total_amount") or 0)
    c.drawRightString(w - 27*mm, row_y, f"Rp {total:,.0f}")

    # --- Footer ---
    c.setFont("Helvetica", 7)
    c.setFillColor(colors.HexColor("#94a3b8"))
    c.drawString(25*mm, 15*mm, f"Dicetak oleh Sistem Koperasi · {inv.get('invoice_number', '')}")

    c.save()
    return buf.getvalue()

@app.get("/invoices/{inv_id}/pdf")
def download_invoice_pdf(inv_id: int):
    try:
        pdf_bytes = _generate_invoice_pdf(inv_id)
        inv = supabase.table("invoices").select("invoice_number").eq("id", inv_id).single().execute().data
        filename = f"{inv.get('invoice_number', f'INV-{inv_id}')}.pdf"
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'}
        )
    except HTTPException: raise
    except Exception as e:
        raise HTTPException(500, str(e))

class BulkPdfRequest(BaseModel):
    invoice_ids: List[int]

@app.post("/invoices/bulk-pdf")
def download_bulk_invoices_pdf(payload: BulkPdfRequest):
    import zipfile
    from io import BytesIO
    try:
        if not payload.invoice_ids:
            raise HTTPException(400, "Tidak ada invoice yang dipilih")
        if len(payload.invoice_ids) > 200:
            raise HTTPException(400, "Maksimal 200 invoice per download")

        import zipfile
        from io import BytesIO

        zip_buf = BytesIO()
        with zipfile.ZipFile(zip_buf, "w", zipfile.ZIP_DEFLATED) as zf:
            for inv_id in payload.invoice_ids:
                try:
                    pdf_bytes = _generate_invoice_pdf(inv_id)
                    inv = supabase.table("invoices").select("invoice_number").eq("id", inv_id).single().execute().data
                    filename = f"{inv.get('invoice_number', f'INV-{inv_id}')}.pdf"
                    zf.writestr(filename, pdf_bytes)
                except Exception as e:
                    logger.warning(f"Skip invoice {inv_id}: {e}")

        return Response(
            content=zip_buf.getvalue(),
            media_type="application/zip",
            headers={"Content-Disposition": 'attachment; filename="invoices.zip"'}
        )
    except HTTPException: raise
    except Exception as e:
        raise HTTPException(500, str(e))


@app.get("/chart-of-accounts")
def get_chart_of_accounts():
    res = supabase.table("chart_of_accounts").select("*").order("account_code").execute()
    return res.data

@app.get("/contacts")
def get_contacts(email: Optional[str] = None):
    try: 
        query = supabase.table("contacts").select("*").order("name")
        if email:
            query = query.ilike("email", email)
        return query.execute().data
    except: 
        return []
    
@app.post("/contacts")
def create_contact(payload: ContactModel):
    data = payload.dict() 
    if 'id' in data: del data['id']
    res = supabase.table("contacts").insert(data).execute()
    return res.data

@app.put("/contacts/{contact_id}")
def update_contact(contact_id: int, payload: ContactModel):
    data = payload.dict()
    if 'id' in data: del data['id']
    res = supabase.table("contacts").update(data).eq("id", contact_id).execute()
    return res.data

@app.get("/issuers")
def get_issuers():
    try: return supabase.table("issuers").select("*").order("id").execute().data
    except: return []

@app.get("/accounts")
def get_accounts():
    try: return supabase.table("chart_of_accounts").select("*").order("account_code").execute().data
    except: return []

@app.get("/purchases")
def get_purchases_list(limit: int = 50):
    try: return supabase.table("purchases").select("*").order("transaction_date", desc=True).limit(limit).execute().data
    except: return []

@app.get("/purchases/next-number")
def get_next_purchase_number():
    try:
        res = supabase.table("purchases").select("*", count="exact", head=True).execute()
        count = res.count if res.count is not None else 0
        return {"next_number": f"PUR-{count + 1:04d}"}
    except:
        return {"next_number": f"PUR-{date.today().strftime('%Y%m%d')}-?"}

@app.post("/purchases")
def create_purchase(payload: PurchaseCreateSchema):
    try:
        total_amount = sum(Decimal(str(i.quantity)) * Decimal(str(i.cost)) for i in payload.items)
        res_purch = supabase.table("purchases").insert({
            "purchase_number": payload.purchase_number, "transaction_date": payload.transaction_date, 
            "total_amount": float(total_amount)
        }).execute()
        
        pid = res_purch.data[0]['id']
        movements_data = []

        for item in payload.items:
            qty, cost = Decimal(str(item.quantity)), Decimal(str(item.cost))
            supabase.table("purchase_items").insert({"purchase_id": pid, "product_id": int(item.product_id), "quantity": float(qty), "cost": float(cost), "subtotal": float(qty * cost)}).execute()
            
            curr = supabase.table("products").select("stock, cost_price").eq("id", item.product_id).single().execute()
            old_stock = Decimal(str(curr.data.get('stock', 0) or 0))
            old_cost = Decimal(str(curr.data.get('cost_price', 0) or 0))
            
            new_total_stock = old_stock + qty
            new_avg_cost = cost
            if new_total_stock > 0:
                new_avg_cost = ((old_stock * old_cost) + (qty * cost)) / new_total_stock

            if item.cost_price is not None:
                new_avg_cost = item.cost_price

            supabase.table("products").update({"stock": float(new_total_stock), "cost_price": float(new_avg_cost)}).eq("id", item.product_id).execute()
            movements_data.append({"product_id": int(item.product_id), "movement_date": payload.transaction_date, "movement_type": "IN", "quantity": float(qty), "unit_cost": float(cost), "reference_id": f"PUR-{pid}"})

        if movements_data: supabase.table("inventory_movements").insert(movements_data).execute()

        je = {"transaction_date": payload.transaction_date, "description": f"Pembelian #{payload.purchase_number}", "entry_type": "PURCHASE", "reference_id": pid}
        res_je = supabase.table("journal_entries").insert(je).execute()
        jid = res_je.data[0]['id']
        lines = [
            {"journal_id": jid, "account_code": ACC_INVENTORY, "debit_amount": float(total_amount), "credit_amount": 0},
            {"journal_id": jid, "account_code": payload.payment_account, "debit_amount": 0, "credit_amount": float(total_amount)}
        ]
        supabase.table("journal_lines").insert(lines).execute()
        return {"status": "success"}
    except Exception as e: raise HTTPException(400, str(e))

@app.post("/manual-journals")
def create_manual_journal(payload: ManualJournalSchema):
    try:
        total_debit = sum(l.debit for l in payload.lines)
        total_credit = sum(l.credit for l in payload.lines)
        if abs(total_debit - total_credit) > 0.01: raise HTTPException(400, "Jurnal Tidak Balance!")
        
        je_data = {"transaction_date": payload.transaction_date, "description": payload.description, "entry_type": "MANUAL"}
        res_je = supabase.table("journal_entries").insert(je_data).execute()
        jid = res_je.data[0]['id']
        lines_data = []
        for line in payload.lines:
            if line.debit > 0 or line.credit > 0:
                lines_data.append({"journal_id": jid, "account_code": line.account_code, "debit_amount": line.debit, "credit_amount": line.credit})
        supabase.table("journal_lines").insert(lines_data).execute()
        return {"status": "success"}
    except Exception as e: raise HTTPException(400, str(e))

@app.put("/manual-journals/{id}")
def update_manual_journal(id: int, payload: ManualJournalSchema):
    try:
        total_debit = sum(l.debit for l in payload.lines)
        total_credit = sum(l.credit for l in payload.lines)
        if abs(total_debit - total_credit) > 0.01: 
            raise HTTPException(400, "Jurnal Tidak Balance!")
        
        update_data = {
            "transaction_date": payload.transaction_date, 
            "description": payload.description
        }
        res_je = supabase.table("journal_entries").update(update_data).eq("id", id).execute()
        if not res_je.data: 
            raise HTTPException(404, "Jurnal tidak ditemukan")
        
        lines_data = []
        for line in payload.lines:
            if line.debit > 0 or line.credit > 0:
                lines_data.append({
                    "journal_id": id, 
                    "account_code": line.account_code, 
                    "debit_amount": line.debit, 
                    "credit_amount": line.credit
                })
        
        if not lines_data:
            raise HTTPException(400, "Jurnal harus memiliki setidaknya 1 baris")

        supabase.table("journal_lines").delete().eq("journal_id", id).execute()
        supabase.table("journal_lines").insert(lines_data).execute()
        
        return {"status": "success"}
    except Exception as e: 
        logger.error(f"Update Journal Error: {e}")
        raise HTTPException(400, str(e))

@app.delete("/journal-entries/{id}")
def delete_journal_entry(id: int):
    try:
        supabase.table("journal_lines").delete().eq("journal_id", id).execute()
        res = supabase.table("journal_entries").delete().eq("id", id).execute()
        if not res.data: raise HTTPException(404, "Jurnal tidak ditemukan")
        return {"status": "success", "message": "Jurnal berhasil dihapus"}
    except Exception as e:
        logger.error(f"Delete Journal Error: {e}")
        raise HTTPException(500, detail=str(e))

@app.get("/manual-receipts")
def get_manual_receipts(limit: int = 100):
    try:
        return supabase.table("manual_receipts").select("*").order("transaction_date", desc=True).limit(limit).execute().data
    except Exception as e:
        logger.error(f"Manual Receipt Error: {e}")
        return []

@app.get("/manual-receipts/{id}")
def get_manual_receipt_detail(id: int):
    try:
        res = supabase.table("manual_receipts").select("*").eq("id", id).single().execute()
        return res.data
    except: raise HTTPException(404, "Kuitansi manual tidak ditemukan")

@app.post("/manual-receipts")
def create_manual_receipt(payload: ManualReceiptSchema):
    try:
        data = payload.dict()
        res = supabase.table("manual_receipts").insert(data).execute()
        return res.data[0]
    except Exception as e: raise HTTPException(500, str(e))

# =========================================================================================
# AUTO-JOURNAL HYBRID ENGINE (V17 - INSTA-KILL LIMIT, 0 DETIK LOADING JIKA LIMIT HABIS)
# =========================================================================================
@app.post("/auto-journal/analyze-file")
async def analyze_mutations_file(
    bank_account_code: str = Form(...),
    analysis_mode: str = Form("all"), 
    file: Optional[UploadFile] = File(None),
    mutation_text: Optional[str] = Form(None)
):
    print(f"DEBUG INCOMING FILE: filename={getattr(file, 'filename', None)}, type={type(file)}")
    try:
        # ==========================================
        # VARIABEL MAPPING ASLI ANDA
        # ==========================================
        koperasi_mapping = {
            "BAHARI BERDIKARI": "1-1101",   
            "SATU ASA": "1-1105",           
            "PERSATUAN BHAKTI": "1-1103",   
            "BERSATU MAKMUR": "1-1106",     
            "BHAKTI SENTOSA": "1-1104"      
        }
        nama_transportasi = ["SUNGKAR SURYO SAPUTRO", "RISDIANTO", "JUMAWAN", "IKHWAN ANGGORO"]
        nama_produksi_susu = ["AMANDA ODIVIANI", "ANDINA LUN FELITA"]
        nama_penipuan = ["MOHAMMAD ANGGA"]

        if mutation_text and mutation_text.strip():
            try:
                parsed_text = json.loads(mutation_text.strip())
                if isinstance(parsed_text, list) and len(parsed_text) > 0:
                    needs_ai = False
                    for item in parsed_text:
                        if not item.get("debit_account_code") or not item.get("credit_account_code"):
                            needs_ai = True
                            break
                    if not needs_ai:
                        return {"status": "success", "data": parsed_text, "total_pages_processed": 1, "source": "direct_json"}
            except json.JSONDecodeError:
                pass 
        
        full_text = ""
        total_pages = 1
        is_json_input = False
        parsed_json_input = None
        use_pdf_ai_fallback = False
        
        extracted_transactions = []
        
        if file and file.filename:
            seen_keys = set()
            raw_text_fallback = ""
            
            is_csv = False
            fname = getattr(file, 'filename', '').lower()
            ctype = getattr(file, 'content_type', '').lower()
            
            if fname.endswith('.csv') or 'csv' in ctype or 'excel' in ctype:
                is_csv = True
            else:
                file.file.seek(0)
                magic = file.file.read(5)
                file.file.seek(0)
                if magic != b"%PDF-":
                    is_csv = True

            if is_csv:
                import csv
                import locale
                from datetime import datetime
                from io import StringIO
                
                # Simpan locale asli dan set ke English untuk parsing nama bulan
                original_locale = locale.getlocale(locale.LC_TIME)
                try:
                    locale.setlocale(locale.LC_TIME, 'C')
                except:
                    try:
                        locale.setlocale(locale.LC_TIME, 'en_US.UTF-8')
                    except:
                        pass
                
                content = await file.read()
                print(f"DEBUG CSV: file read {len(content)} bytes")
                try:
                    text = content.decode('utf-8-sig')
                except UnicodeDecodeError:
                    text = content.decode('latin-1')
                    
                reader = csv.reader(StringIO(text), delimiter=';')
                row_count = 0
                parse_fail_count = 0
                for row in reader:
                    if not row or len(row) < 8: continue
                    if "AccountNo" in row[0] or "PostDate" in row[2]: continue
                    row_count += 1
                    
                    # Coba beberapa format tanggal
                    formatted_date = None
                    date_str = row[2].strip()
                    for fmt in ["%d %B %Y %H:%M:%S", "%d %B %Y", "%Y-%m-%d", "%d/%m/%Y"]:
                        try:
                            dt = datetime.strptime(date_str, fmt)
                            formatted_date = dt.strftime("%Y-%m-%d")
                            break
                        except ValueError:
                            continue
                    
                    if not formatted_date:
                        parse_fail_count += 1
                        if parse_fail_count <= 3:
                            print(f"DEBUG CSV: gagal parse tanggal: '{date_str}'")
                        continue
                        
                    description = row[3].strip()
                    try:
                        credit_val = float(row[5].replace(',', '')) if row[5].strip() else 0.0
                    except:
                        credit_val = 0.0
                        
                    try:
                        debit_val = float(row[6].replace(',', '')) if row[6].strip() else 0.0
                    except:
                        debit_val = 0.0
                        
                    amount = credit_val if credit_val > 0 else debit_val
                    if amount == 0: continue
                    
                    is_credit = credit_val > 0
                    desc_upper = description.upper()
                    
                    unique_key = f"{formatted_date}_{amount}_{desc_upper}"
                    if unique_key in seen_keys: continue
                    seen_keys.add(unique_key)
                    
                    debit_acc = ""
                    credit_acc = ""
                    
                    # LOGIKA PENENTUAN AKUN ASLI DARI PYTHON
                    if is_credit: 
                        debit_acc = bank_account_code 
                        keyword_modal = ["SETOR TUNAI", "SETOR ATM", "CASH DEPOSIT", "CDM", "SETORAN TUNAI"]
                        if any(k in desc_upper for k in keyword_modal):
                            credit_acc = "3-1100"
                        else:
                            credit_acc = "4-1100" 
                            for keyword, acc_code in koperasi_mapping.items():
                                if keyword in desc_upper:
                                    credit_acc = acc_code
                                    break
                    else: 
                        credit_acc = bank_account_code
                        keyword_cicilan_mobil = ["CICILAN", "ANGSURAN", "MOBIL", "LEASING", "FIF", "ACC ", " OTO ", "KREDITPLUS", "BAF "]
                        is_cicilan_mobil = any(k in desc_upper for k in keyword_cicilan_mobil)
                        keyword_pembelian = ["PEMBAYARAN", "PEMBELIAN", "PAYMENT", "PAY ", "BAYAR", "BELI", "PURCHASE"]
                        is_pembayaran = any(k in desc_upper for k in keyword_pembelian)
                        keyword_admin = ["ADMIN", "FEE", "ADM ", "PAJAK", "BIAYA BANK", "TAX"]
                        is_admin_desc = any(k in desc_upper for k in keyword_admin)

                        if any(nama in desc_upper for nama in nama_penipuan):
                            debit_acc = "6-3100"
                        elif any(nama in desc_upper for nama in nama_produksi_susu):
                            debit_acc = "5-1200"
                        elif any(nama in desc_upper for nama in nama_transportasi):
                            debit_acc = "6-2500"
                        elif "GAJI" in desc_upper or "SALARY" in desc_upper:
                            debit_acc = "6-1500"
                        elif "TALAN" in desc_upper or "TALANGAN" in desc_upper:
                            debit_acc = "5-1100"
                        elif "SEWA MOBIL" in desc_upper or "RENTAL MOBIL" in desc_upper:
                            debit_acc = "6-1700"
                        elif is_cicilan_mobil:
                            debit_acc = "6-2700"
                        elif "TOLL" in desc_upper or "TOL " in desc_upper or "E-TOLL" in desc_upper:
                            debit_acc = "6-2300"
                        elif is_admin_desc or amount in (1, 2500, 3000, 6200):
                            if amount in (1, 2500, 3000, 6200):
                                debit_acc = "9-1100"
                            else:
                                debit_acc = ""
                        elif is_pembayaran and not is_cicilan_mobil:
                            debit_acc = "5-1100"
                        else:
                            debit_acc = ""
                            
                    extracted_transactions.append({
                        "transaction_date": formatted_date,
                        "description": description.strip(),
                        "debit_account_code": debit_acc,
                        "credit_account_code": credit_acc,
                        "amount": amount
                    })
                
                # Kembalikan locale
                try:
                    locale.setlocale(locale.LC_TIME, original_locale)
                except:
                    pass
                print(f"DEBUG CSV RESULT: rows={row_count}, date_fails={parse_fail_count}, extracted={len(extracted_transactions)}")
                    
            else:
                is_rekening_koran = False
                file.file.seek(0)
                with pdfplumber.open(file.file) as pdf:
                    if len(pdf.pages) > 0:
                        first_page_text = pdf.pages[0].extract_text()
                        if first_page_text and ("Rekening Koran" in first_page_text or "Account Statement" in first_page_text):
                            is_rekening_koran = True

                file.file.seek(0)
                with pdfplumber.open(file.file) as pdf:
                    total_pages = len(pdf.pages)
                
                    full_extracted_text = ""
                    for page in pdf.pages:
                        page_text = page.extract_text(layout=is_rekening_koran) or page.extract_text()
                        if page_text:
                            full_extracted_text += page_text + "\n"
                            raw_text_fallback += page_text + "\n"
                
                    # Memproses teks gabungan dari SEMUA halaman sekaligus
                    for _dummy_loop in [1]:
                        text = full_extracted_text
                        if not text: continue
                    
                        if "Transaction Ticket No" not in text and "Debit" in text and "Credit" in text and "Balance" in text:
                            text_fixed = re.sub(r'(\.\d{2})(\d{2}/\d{2}/\d{4})', r'\1\n\2', text)
                        
                            # Tambahkan \s* karena layout=True dari pdfplumber melempar banyak spasi kosong sebelum tanggal
                            blocks = re.split(r'\n(?=\s*\d{2}/\d{2}/\d{4})', "\n" + text_fixed)
                            for block in blocks:
                                if "Balance" in block and "Debit" in block: continue 
                            
                                date_match = re.search(r'^(\d{2})/(\d{2})/(\d{4})', block.strip())
                                if not date_match: continue
                            
                                day, month, year = date_match.groups()
                                formatted_date = f"{year}-{month}-{day}"
                            
                                amounts = re.findall(r'(?<!\d)[0-9]{1,3}(?:,[0-9]{3})*\.\d{2}(?!\d)', block)
                                if len(amounts) < 2: continue
                            
                                balance_str = amounts[-1]
                            
                                if len(amounts) >= 3:
                                    debit_val = float(amounts[-3].replace(',', ''))
                                    credit_val = float(amounts[-2].replace(',', ''))
                                else:
                                    debit_val = float(amounts[-2].replace(',', ''))
                                    credit_val = float(amounts[-1].replace(',', ''))
                                
                                amount = credit_val if credit_val > 0 else debit_val
                                if amount == 0: continue
                            
                                is_credit = credit_val > 0 
                            
                                lines = block.strip().split('\n')
                                lines = [l.strip() for l in lines if l.strip()]
                                start_idx = 0
                                for i, l in enumerate(lines):
                                    if not (re.match(r'^\d{2}/\d{2}/\d{4}$', l) or re.match(r'^\d{2}:\d{2}:\d{2}$', l)):
                                        start_idx = i
                                        break
                            
                                end_idx = len(lines)
                                for i in range(len(lines)-1, -1, -1):
                                    if re.match(r'^[0-9]{1,3}(?:,[0-9]{3})*\.\d{2}$', lines[i]):
                                        end_idx = i
                                    else:
                                        break
                            
                                desc_parts = lines[start_idx:end_idx]
                                description = " ".join(desc_parts) if desc_parts else "Transaksi Bank"
                            
                                # Bersihkan page headers/footers yang terselip (Tanpa memotong deskripsi asli)
                                description = re.sub(r'(?i)(page\s*\d+\s*of\s*\d+|halaman\s*\d+\s*dari\s*\d+|account statement|rekening koran|tanggal cetak.*|lanjutan\.\.\.)', '', description).strip()
                                # Rapatkan spasi ganda terpisah-pisah karena efek layout=True
                                description = re.sub(r'\s+', ' ', description).strip()
                                desc_upper = description.upper()
                            
                                # Cek duplikat menggunakan saldo bank
                                unique_key = f"{formatted_date}_{amount}_{balance_str}"
                                if unique_key in seen_keys:
                                    continue
                                seen_keys.add(unique_key)
                            
                                debit_acc = ""
                                credit_acc = ""
                            
                                # =========================================================================
                                # LOGIKA PENENTUAN AKUN SESUAI ATURAN ASLI ANDA (FULL)
                                # =========================================================================
                                if is_credit: 
                                    debit_acc = bank_account_code 
                                    keyword_modal = ["SETOR TUNAI", "SETOR ATM", "CASH DEPOSIT", "CDM", "SETORAN TUNAI"]
                                    if any(k in desc_upper for k in keyword_modal):
                                        credit_acc = "3-1100"
                                    else:
                                        credit_acc = "4-1100" 
                                        for keyword, acc_code in koperasi_mapping.items():
                                            if keyword in desc_upper:
                                                credit_acc = acc_code
                                                break
                                else: 
                                    credit_acc = bank_account_code
                                    keyword_cicilan_mobil = ["CICILAN", "ANGSURAN", "MOBIL", "LEASING", "FIF", "ACC ", " OTO ", "KREDITPLUS", "BAF "]
                                    is_cicilan_mobil = any(k in desc_upper for k in keyword_cicilan_mobil)
                                    keyword_pembelian = ["PEMBAYARAN", "PEMBELIAN", "PAYMENT", "PAY ", "BAYAR", "BELI", "PURCHASE"]
                                    is_pembayaran = any(k in desc_upper for k in keyword_pembelian)
                                    keyword_admin = ["ADMIN", "FEE", "ADM ", "PAJAK", "BIAYA BANK", "TAX"]
                                    is_admin_desc = any(k in desc_upper for k in keyword_admin)

                                    if any(nama in desc_upper for nama in nama_penipuan):
                                        debit_acc = "6-3100"
                                    elif any(nama in desc_upper for nama in nama_produksi_susu):
                                        debit_acc = "5-1200"
                                    elif any(nama in desc_upper for nama in nama_transportasi):
                                        debit_acc = "6-2500"
                                    elif "GAJI" in desc_upper or "SALARY" in desc_upper:
                                        debit_acc = "6-1500"
                                    elif "TALAN" in desc_upper or "TALANGAN" in desc_upper:
                                        debit_acc = "5-1100"
                                    elif "SEWA MOBIL" in desc_upper or "RENTAL MOBIL" in desc_upper:
                                        debit_acc = "6-1700"
                                    elif is_cicilan_mobil:
                                        debit_acc = "6-2700"
                                    elif "TOLL" in desc_upper or "TOL " in desc_upper or "E-TOLL" in desc_upper:
                                        debit_acc = "6-2300"
                                    elif is_admin_desc or amount in (1, 2500, 3000, 6200):
                                        if amount in (1, 2500, 3000, 6200):
                                            debit_acc = "9-1100"
                                        else:
                                            debit_acc = ""
                                    elif is_pembayaran and not is_cicilan_mobil:
                                        debit_acc = "5-1100"
                                    else:
                                        debit_acc = ""
                            
                                extracted_transactions.append({
                                    "transaction_date": formatted_date,
                                    "description": description.strip(), # DESKRIPSI UTUH (FULL TEXT)
                                    "debit_account_code": debit_acc,
                                    "credit_account_code": credit_acc,
                                    "amount": amount
                                })
                            
                        else:
                            text_clean = text.replace('"', '')
                            blocks = re.split(r'(?i)Posting Date', text_clean)
                        
                            for block in blocks:
                                if "Amount" not in block or "Transaction Description" not in block:
                                    continue
                                
                                date_match = re.search(r'(\d{2}/\d{2}/\d{4})', block)
                                amount_match = re.search(r'IDR\s*([0-9,]+\.\d{2})', block)
                            
                                if not (date_match and amount_match): 
                                    continue
                                
                                day, month, year = date_match.groups()
                                formatted_date = f"{year}-{month}-{day}"
                                amount = int(float(amount_match.group(1).replace(',', '')))
                            
                                is_credit = "Credit Account No" in block
                            
                                # =========================================================================
                                # STRUKTUR LOGIKA ASLI ANDA: EKSTRAKSI DESKRIPSI MULTI-BARIS (FULL TEXT)
                                # =========================================================================
                                desc_lines = block.split('\n')
                                description = "Transaksi Bank"
                                desc_parts = []
                                desc_started = False
                                ref_no = None
                            
                                for line in desc_lines:
                                    if "Reference No" in line:
                                        ref_no = line.replace("Reference No", "").strip()
                                
                                    if "Transaction Description" in line:
                                        desc_started = True
                                        desc_parts.append(line.replace("Transaction Description", "").strip())
                                    elif desc_started:
                                        if any(x in line for x in ["Reference No", "Cheque Number", "Transaction Ticket", "Details:", "Posting Date", "Effective Date"]):
                                            desc_started = False
                                        elif line.strip():
                                            desc_parts.append(line.strip())
                            
                                if desc_parts:
                                    description = " ".join(desc_parts)
                                
                                desc_upper = description.upper()
                            
                                # Cek duplikat Asli Anda
                                if ref_no and ref_no != "-":
                                    if ref_no in seen_keys:
                                        continue
                                    seen_keys.add(ref_no)
                            
                                # Fallback Key
                                if not ref_no or ref_no == "-":
                                    unique_key = f"{formatted_date}_{amount}_{desc_upper}" 
                                    if unique_key in seen_keys: continue
                                    seen_keys.add(unique_key)
                            
                                debit_acc = ""
                                credit_acc = ""
                            
                                # =========================================================================
                                # LOGIKA PENENTUAN AKUN SESUAI ATURAN ASLI ANDA (FULL)
                                # =========================================================================
                                if is_credit: 
                                    debit_acc = bank_account_code 
                                    keyword_modal = ["SETOR TUNAI", "SETOR ATM", "CASH DEPOSIT", "CDM", "SETORAN TUNAI"]
                                    if any(k in desc_upper for k in keyword_modal):
                                        credit_acc = "3-1100"
                                    else:
                                        credit_acc = "4-1100" 
                                        for keyword, acc_code in koperasi_mapping.items():
                                            if keyword in desc_upper:
                                                credit_acc = acc_code
                                                break
                                else: 
                                    credit_acc = bank_account_code
                                    keyword_cicilan_mobil = ["CICILAN", "ANGSURAN", "MOBIL", "LEASING", "FIF", "ACC ", " OTO ", "KREDITPLUS", "BAF "]
                                    is_cicilan_mobil = any(k in desc_upper for k in keyword_cicilan_mobil)
                                    keyword_pembelian = ["PEMBAYARAN", "PEMBELIAN", "PAYMENT", "PAY ", "BAYAR", "BELI", "PURCHASE"]
                                    is_pembayaran = any(k in desc_upper for k in keyword_pembelian)
                                    keyword_admin = ["ADMIN", "FEE", "ADM ", "PAJAK", "BIAYA BANK", "TAX"]
                                    is_admin_desc = any(k in desc_upper for k in keyword_admin)

                                    if any(nama in desc_upper for nama in nama_penipuan):
                                        debit_acc = "6-3100"
                                    elif any(nama in desc_upper for nama in nama_produksi_susu):
                                        debit_acc = "5-1200"
                                    elif any(nama in desc_upper for nama in nama_transportasi):
                                        debit_acc = "6-2500"
                                    elif "GAJI" in desc_upper or "SALARY" in desc_upper:
                                        debit_acc = "6-1500"
                                    elif "TALAN" in desc_upper or "TALANGAN" in desc_upper:
                                        debit_acc = "5-1100"
                                    elif "SEWA MOBIL" in desc_upper or "RENTAL MOBIL" in desc_upper:
                                        debit_acc = "6-1700"
                                    elif is_cicilan_mobil:
                                        debit_acc = "6-2700"
                                    elif "TOLL" in desc_upper or "TOL " in desc_upper or "E-TOLL" in desc_upper:
                                        debit_acc = "6-2300"
                                    elif is_admin_desc or amount in (1, 2500, 3000, 6200):
                                        if amount in (1, 2500, 3000, 6200):
                                            debit_acc = "9-1100"
                                        else:
                                            debit_acc = ""
                                    elif is_pembayaran and not is_cicilan_mobil:
                                        debit_acc = "5-1100"
                                    else:
                                        debit_acc = ""
                            
                                extracted_transactions.append({
                                    "transaction_date": formatted_date,
                                    "description": description.strip(), # DESKRIPSI UTUH (FULL TEXT)
                                    "debit_account_code": debit_acc,
                                    "credit_account_code": credit_acc,
                                    "amount": amount
                                })
            
            if len(extracted_transactions) > 0:
                parsed_json_input = extracted_transactions
                is_json_input = True
            else:
                if not is_csv:
                    use_pdf_ai_fallback = True
                    full_text = raw_text_fallback

        if len(extracted_transactions) > 0:
            try:
                min_date = min(t["transaction_date"] for t in extracted_transactions)
                max_date = max(t["transaction_date"] for t in extracted_transactions)
                
                existing_res = supabase.table("journal_lines").select(
                    "debit_amount, credit_amount, journal_entries!inner(transaction_date, description)"
                ).eq("account_code", bank_account_code)\
                 .gte("journal_entries.transaction_date", min_date)\
                 .lte("journal_entries.transaction_date", max_date).execute()

                db_records = []
                if existing_res.data:
                    for r in existing_res.data:
                        je = r.get("journal_entries", {})
                        amt = r.get("debit_amount", 0) if r.get("debit_amount", 0) > 0 else r.get("credit_amount", 0)
                        db_records.append({
                            "date": je.get("transaction_date"), 
                            "amount": amt,
                            "description": je.get("description", "").lower()
                        })

                for ext in extracted_transactions:
                    ext["is_duplicate"] = False
                    matched_idx = -1
                    
                    for i, db_rec in enumerate(db_records):
                        if db_rec["date"] == ext["transaction_date"] and db_rec["amount"] == ext["amount"]:
                            db_desc = db_rec["description"]
                            ext_desc = ext.get("description", "").lower()
                            words_db = set(db_desc.split())
                            words_ext = set(ext_desc.split())
                            
                            if ext_desc in db_desc or db_desc in ext_desc or len(words_db.intersection(words_ext)) >= 1:
                                matched_idx = i
                                break
                                
                    if matched_idx == -1:
                        for i, db_rec in enumerate(db_records):
                            if db_rec["date"] == ext["transaction_date"] and db_rec["amount"] == ext["amount"]:
                                matched_idx = i
                                break
                    
                    if matched_idx != -1:
                        ext["is_duplicate"] = True
                        ext["duplicate_message"] = "Disinyalir duplikat dengan data di database (Tgl & Nominal sama)."
                        db_records.pop(matched_idx) 
            except Exception as e:
                logger.error(f"Gagal mengecek duplikat di DB: {e}")

        if not ai_client:
            raise HTTPException(status_code=500, detail="API_KEY belum diset. Tidak bisa menggunakan AI.")

        coa_res = supabase.table("chart_of_accounts").select("account_code, account_name").execute()
        coa_data = coa_res.data
        coa_text = ", ".join([f"{acc['account_code']}:{acc['account_name']}" for acc in coa_data])

        all_parsed_data = []

        # =========================================================================
        # PERBAIKAN V17: INSTA-KILL LIMIT! 0 DETIK WAKTU TUNGGU JIKA ADA ERROR 429
        # =========================================================================
        async def process_with_ai_chunk(prompt_text):
            try:
                full_prompt = "Anda adalah Akuntan Cerdas. Balas HANYA dengan JSON ARRAY murni tanpa teks pengantar.\n\n" + prompt_text
                response = await asyncio.to_thread(
                    ai_client.models.generate_content,
                    model=TARGET_AI_MODEL,
                    contents=full_prompt,
                    config=types.GenerateContentConfig(
                        temperature=0.0,
                        response_mime_type="application/json",
                    )
                )
                result_text = response.text
                if not result_text: return []
                match = re.search(r'\[.*\]', result_text.strip(), re.DOTALL)
                if match: return json.loads(match.group(0))
            except Exception as e:
                error_msg = str(e).lower()
                if "429" in error_msg or "rate limit" in error_msg or "quota" in error_msg or "too many requests" in error_msg:
                    logger.error("🚨 LIMIT AI TERCAPAI. PYTHON LANGSUNG MENGAMBIL ALIH TANPA MENUNGGU.")
                    return "LIMIT_TERCAPAI" # Langsung menyerah tanpa mencoba lagi
                        
                logger.error(f"AI Chunk Error: {e}")
            return [] 

        if is_json_input:
            complete_rows = []
            incomplete_rows = []
            
            for item in parsed_json_input:
                if item.get("debit_account_code") and item.get("credit_account_code"):
                    complete_rows.append(item)
                else:
                    incomplete_rows.append(item)
            
            all_parsed_data.extend(complete_rows)
            
            is_limit_hit = False
            if incomplete_rows:
                unique_unresolved = {}
                for item in incomplete_rows:
                    desc = item.get("description", "").strip()
                    is_uang_masuk = bool(item.get("debit_account_code") == bank_account_code)
                    key = f"{desc}_{is_uang_masuk}"
                    
                    if key not in unique_unresolved:
                        unique_unresolved[key] = {
                            "keterangan": desc,
                            "jenis": "UANG MASUK" if is_uang_masuk else "UANG KELUAR",
                            "kode_akun": None
                        }

                unique_list = list(unique_unresolved.values())
                ai_batch_size = 30 
                
                for i in range(0, len(unique_list), ai_batch_size):
                    if is_limit_hit:
                        break # Jika limit tercapai sebelumnya, langsung lewat!
                        
                    if i > 0:
                        # Jeda 4 detik di antara sukses agar kecepatan API Google tidak tembus batas wajarnya
                        await asyncio.sleep(4.0)
                        
                    batch = unique_list[i:i + ai_batch_size]
                    ai_payload = [{"id": idx, "keterangan": b["keterangan"], "jenis": b["jenis"]} for idx, b in enumerate(batch)]

                    prompt_instruction = f"""
                    Pilih SATU kode akun dari Daftar Akun untuk tiap transaksi.
                    Aturan: Biaya Admin/Pajak/Fee yg nilainya > 15000 WAJIB ke akun 5-1100.
                    
                    Daftar Akun Koperasi:
                    {coa_text}
                    
                    Daftar Transaksi:
                    {json.dumps(ai_payload, ensure_ascii=False)}
                    
                    KEMBALIKAN HANYA JSON ARRAY MURNI BERISI ID DAN KODE_AKUN LAWAN, contoh:
                    [ {{"id": 0, "kode_akun": "5-1100"}}, {{"id": 1, "kode_akun": "1-1999"}} ]
                    """
                    
                    ai_result = await process_with_ai_chunk(prompt_instruction)
                    
                    if ai_result == "LIMIT_TERCAPAI":
                        is_limit_hit = True
                        break # Hentikan pengiriman ke AI detik ini juga
                    
                    if ai_result and isinstance(ai_result, list):
                        for res in ai_result:
                            idx = res.get("id")
                            if idx is not None and idx < len(batch):
                                batch[idx]["kode_akun"] = res.get("kode_akun")

                # REKONSTRUKSI / AMBIL ALIH OLEH PYTHON
                for item in incomplete_rows:
                    desc = item.get("description", "").strip()
                    is_uang_masuk = bool(item.get("debit_account_code") == bank_account_code)
                    key = f"{desc}_{is_uang_masuk}"
                    
                    lawan_akun = unique_unresolved[key].get("kode_akun")
                    
                    if not lawan_akun: # Jika AI gagal atau kena limit, Python mengisi sisanya!
                        if is_uang_masuk:
                            lawan_akun = "4-1100" 
                        else:
                            lawan_akun = "5-1100" 

                    if is_uang_masuk:
                        item["credit_account_code"] = lawan_akun
                    else:
                        item["debit_account_code"] = lawan_akun
                        item["credit_account_code"] = bank_account_code
                        
                    all_parsed_data.append(item)
                        
        elif use_pdf_ai_fallback:
            chunk_size = 1
            pdf_reader = PyPDF2.PdfReader(file.file)
            is_limit_hit = False
            for i in range(0, total_pages, chunk_size):
                if is_limit_hit:
                    break
                    
                if i > 0:
                    await asyncio.sleep(4.0)
                    
                chunk_text = ""
                end_page = min(i + chunk_size, total_pages)
                for j in range(i, end_page):
                    page_text = pdf_reader.pages[j].extract_text()
                    if page_text: chunk_text += page_text + "\n"
                
                if not chunk_text.strip(): continue

                prompt = f"""Ekstrak transaksi dari mutasi bank berikut menjadi JSON ARRAY. Akun Kas: {bank_account_code}. Uang Keluar (Kas di Kredit), Uang Masuk (Kas di Debit). Daftar Akun: {coa_text}\nTeks: {chunk_text}\nOUTPUT HARUS JSON ARRAY MURNI `[ {{ "transaction_date": "YYYY-MM-DD", "description": "...", "debit_account_code": "...", "credit_account_code": "...", "amount": 10000 }} ]`."""
                chunk_result = await process_with_ai_chunk(prompt)
                
                if chunk_result == "LIMIT_TERCAPAI":
                    is_limit_hit = True
                    break
                elif isinstance(chunk_result, list):
                    all_parsed_data.extend(chunk_result)

        if analysis_mode == "revenue" and all_parsed_data:
            all_invoices = supabase.table("invoices").select("invoice_number, transaction_date, total_amount, contacts(name, sales_account_code)").execute().data
            filtered_data = []
            used_invoice_numbers = set()

            for item in all_parsed_data:
                if item.get("debit_account_code") != bank_account_code: 
                    filtered_data.append(item)
                    continue
                    
                amt = float(item.get('amount', 0))
                desc = item.get('description', '').upper()
                matched_inv = None

                for inv in all_invoices:
                    inv_num = inv.get('invoice_number', '')
                    if inv_num and inv_num.upper() in desc and inv_num not in used_invoice_numbers:
                        matched_inv = inv
                        break

                if not matched_inv:
                    candidates = [
                        inv for inv in all_invoices 
                        if abs(float(inv['total_amount']) - amt) <= 6500 
                        and inv.get('invoice_number') not in used_invoice_numbers
                    ]
                    if candidates:
                        def score(inv):
                            s = 0
                            contact = inv.get('contacts')
                            if contact and contact.get('name') and contact['name'].upper() in desc: s += 5
                            return s
                        candidates.sort(key=score, reverse=True)
                        matched_inv = candidates[0]

                if matched_inv:
                    inv_num = matched_inv.get('invoice_number', '')
                    used_invoice_numbers.add(inv_num)
                    contact = matched_inv.get('contacts')
                    c_name = contact['name'] if contact else 'UMUM'
                    inv_date = matched_inv.get('transaction_date', '')
                    specific_account = contact.get('sales_account_code') if contact else "4-1100"
                    
                    item['description'] = f"PEMBAYARAN INVOICE {inv_num} - {c_name.upper()} TGL {inv_date}"
                    item['credit_account_code'] = specific_account
                
                filtered_data.append(item)

            all_parsed_data = filtered_data

        if not all_parsed_data: 
            raise HTTPException(status_code=500, detail="Gagal menemukan transaksi yang sesuai kriteria.")
            
        all_parsed_data.sort(key=lambda x: x.get("transaction_date", ""))
        
        if is_json_input and is_limit_hit:
            return {"status": "success", "data": all_parsed_data, "total_pages_processed": total_pages, "warning": "Limit AI habis! Sisa baris diisi otomatis oleh sistem Python."}
            
        return {"status": "success", "data": all_parsed_data, "total_pages_processed": total_pages}
        
    except HTTPException as http_e:
        raise http_e
    except Exception as e:
        import traceback
        logger.error(f"Auto-Journal Master Error: {e}\n{traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/manual-receipts/{id}")
def delete_manual_receipt(id: int):
    try:
        supabase.table("manual_receipts").delete().eq("id", id).execute()
        return {"status": "deleted"}
    except Exception as e: 
        raise HTTPException(500, str(e))

@app.get("/manual-receipts/next-number")
def get_next_manual_receipt_number():
    try:
        today_str = date.today().strftime('%Y%m%d')
        res = supabase.table("manual_receipts").select("*", count="exact", head=True).execute()
        count = res.count + 1 if res.count is not None else 1
        return {"next_number": f"M-{today_str}-{count:03d}"}
    except: 
        return {"next_number": ""}

@app.post("/inventory/adjust")
def adjust_inventory(payload: StockOpnameSchema):
    try:
        prod = supabase.table("products").select("*").eq("id", payload.product_id).single().execute()
        if not prod.data: raise HTTPException(404, "Produk tidak ditemukan")
        
        current_stock = prod.data['stock']
        cost_price = prod.data['cost_price']
        diff = payload.actual_stock - current_stock
        
        if diff == 0: 
            return {"status": "no_change", "message": "Stok fisik sama dengan sistem"}
            
        diff_value = abs(diff) * cost_price
        supabase.table("products").update({"stock": payload.actual_stock}).eq("id", payload.product_id).execute()

        mv_data = {
            "product_id": payload.product_id, "movement_date": payload.transaction_date,
            "movement_type": "ADJUSTMENT", "quantity": diff, "unit_cost": cost_price, "reference_id": "OPNAME"
        }
        supabase.table("inventory_movements").insert(mv_data).execute()

        desc = f"Opname: {prod.data['name']} ({diff} {prod.data['unit']}) - {payload.description}"
        # je = {"transaction_date": payload.transaction_date, "description": desc, "entry_type": "ADJUSTMENT", "reference_id": payload.product_id}
        # res_j = supabase.table("journal_entries").insert(je).execute()
        # jid = res_j.data[0]['id']
        #
        # lines = []
        # if diff < 0: 
        #     lines = [
        #         {"journal_id": jid, "account_code": ACC_STOCK_ADJUSTMENT, "debit_amount": diff_value, "credit_amount": 0},
        #         {"journal_id": jid, "account_code": ACC_INVENTORY, "debit_amount": 0, "credit_amount": diff_value}
        #     ]
        # else:
        #     lines = [
        #         {"journal_id": jid, "account_code": ACC_INVENTORY, "debit_amount": diff_value, "credit_amount": 0},
        #         {"journal_id": jid, "account_code": ACC_STOCK_ADJUSTMENT, "debit_amount": 0, "credit_amount": diff_value}
        #     ]
        # supabase.table("journal_lines").insert(lines).execute()
        return {"status": "success", "diff": diff}
    except Exception as e:
        logger.error(f"Stock Opname Error: {e}")
        raise HTTPException(500, str(e))
    
@app.get("/dashboard/stats")
def get_dashboard_stats():
    try:
        today_str = date.today().isoformat()
        res_total = supabase.table("products").select("*", count="exact", head=True).eq("is_active", True).execute()
        total_products = res_total.count if res_total.count is not None else 0

        low_stock_res = supabase.table("products").select("id, name, stock").eq("is_active", True).lte("stock", 5).limit(50).execute()
        low_stock_items = low_stock_res.data

        omzet_res = supabase.table("invoices").select("total_amount").eq("transaction_date", today_str).execute()
        omzet_today = sum(item['total_amount'] for item in omzet_res.data)

        unpaid_res = supabase.table("invoices").select("total_amount").eq("status", "Unpaid").execute()
        unpaid_total = sum(item['total_amount'] for item in unpaid_res.data)
        
        return {
            "total_products": total_products, "low_stock_items": low_stock_items,
            "omzet_today": omzet_today, "unpaid_total": unpaid_total
        }
    except Exception as e:
        logger.error(f"Dashboard Error: {e}")
        return {"total_products": 0, "low_stock_items": [], "omzet_today": 0, "unpaid_total": 0}

@app.get("/reports/view")
def view_reports(start_date: str, end_date: str):
    try: 
        return generate_financial_reports(start_date, end_date) 
    except Exception as e: 
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/reports/stock-card")
def get_stock_card(product_id: int, start_date: str, end_date: str):
    try:
        prev_movements = supabase.table("inventory_movements").select("quantity").eq("product_id", product_id).lt("movement_date", start_date).execute()
        start_qty = sum(m['quantity'] for m in prev_movements.data)
        
        movements = supabase.table("inventory_movements").select("*").eq("product_id", product_id).gte("movement_date", start_date).lte("movement_date", end_date).order("movement_date", desc=False).order("id", desc=False).execute()
            
        current_qty = start_qty
        result_lines = []
        result_lines.append({"date": start_date, "type": "OPENING", "ref": "-", "in": 0, "out": 0, "balance": start_qty})
        
        for m in movements.data:
            qty = m['quantity']
            qty_in = qty if qty > 0 else 0
            qty_out = abs(qty) if qty < 0 else 0
            current_qty += qty
            result_lines.append({
                "date": m['movement_date'], "type": m['movement_type'], "ref": m['reference_id'],
                "in": qty_in, "out": qty_out, "balance": current_qty
            })
        return {"product_id": product_id, "lines": result_lines}
    except Exception as e: 
        raise HTTPException(500, str(e))
    
@app.get("/reports/download")
def download_excel(start_date: str, end_date: str):
    try:
        excel_file = generate_excel_bytes(start_date, end_date)
        return Response(content=excel_file, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", headers={'Content-Disposition': 'attachment; filename="Laporan_Keuangan.xlsx"'})
    except Exception as e: 
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/ledger")
def get_ledger(account_code: str, start_date: str, end_date: str):
    try:
        prev_res = supabase.table("journal_lines").select("debit_amount, credit_amount, journal_entries!inner(transaction_date)").eq("account_code", account_code).lt("journal_entries.transaction_date", start_date).execute()
        
        saldo_awal = 0
        is_debit_normal = account_code[0] in ['1', '5', '6', '9']
        for row in prev_res.data:
            val = row['debit_amount'] - row['credit_amount']
            saldo_awal += val if is_debit_normal else -val

        lines_res = supabase.table("journal_lines").select("*, journal_entries!inner(id, transaction_date, description, invoice_number:reference_id, entry_type)").eq("account_code", account_code).gte("journal_entries.transaction_date", start_date).lte("journal_entries.transaction_date", end_date).order("journal_entries(transaction_date)", desc=False).execute()
        
        transactions = [{"journal_id": None, "entry_type": None, "date": start_date, "description": "Saldo Awal", "ref": "-", "debit": 0, "credit": 0, "balance": saldo_awal}]
        running = saldo_awal
        
        for item in lines_res.data:
            d, c = item['debit_amount'], item['credit_amount']
            val = d - c
            running += val if is_debit_normal else -val
            transactions.append({
                "journal_id": item['journal_entries']['id'],
                "entry_type": item['journal_entries']['entry_type'],
                "date": item['journal_entries']['transaction_date'],
                "description": item['journal_entries']['description'],
                "ref": str(item['journal_entries'].get('invoice_number') or "-"),
                "debit": d, "credit": c, "balance": running
            })
        return {"account_code": account_code, "transactions": transactions}
    except Exception as e: 
        raise HTTPException(500, str(e))

@app.get("/journal-entries/{id}")
def get_journal_entry(id: int):
    try:
        res = supabase.table("journal_entries").select("*, journal_lines(*)").eq("id", id).single().execute()
        if not res.data: raise HTTPException(404, "Jurnal tidak ditemukan")
        return res.data
    except Exception as e: 
        raise HTTPException(500, str(e))

@app.get("/journal")
async def get_journals(
    start_date: str = None, 
    end_date: str = None, 
    limit: int = 10000
):
    try:
        query = supabase.table("journal_entries").select(
            "id, transaction_date, description, entry_type, journal_lines(*)"
        )
        
        if start_date:
            query = query.gte("transaction_date", start_date)
        if end_date:
            query = query.lte("transaction_date", end_date)
            
        query = query.order("transaction_date", desc=True).limit(limit)
        
        res = query.execute()
        return res.data
        
    except Exception as e:
        logger.error(f"🚨 ERROR FATAL GET /journal: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    
@app.get("/trial-balance")
def get_trial_balance(end_date: str):
    try:
        lines_res = supabase.table("journal_lines").select("account_code, debit_amount, credit_amount, journal_entries!inner(transaction_date)").lte("journal_entries.transaction_date", end_date).execute()
        accounts = {}
        coa = {c['account_code']: c['account_name'] for c in supabase.table("chart_of_accounts").select("*").execute().data}
        for line in lines_res.data:
            ac = line['account_code']
            if ac not in accounts: accounts[ac] = 0
            is_debit_normal = ac[0] in ['1', '5', '6', '9']
            val = line['debit_amount'] - line['credit_amount']
            accounts[ac] += val if is_debit_normal else -val
        return sorted([{"account_code": ac, "account_name": coa.get(ac, "Unknown"), "balance": bal} for ac, bal in accounts.items()], key=lambda x: x['account_code'])
    except Exception as e: 
        raise HTTPException(500, str(e))
    
# =========================================================================
# ENDPOINT CATATAN UTANG (TANPA JURNAL)
# =========================================================================

class DebtCreateSchema(BaseModel):
    debt_number: str
    creditor_name: str
    description: str
    amount: float
    transaction_date: str

class DebtStatusUpdateSchema(BaseModel):
    status: str

@app.get("/debts")
def get_debts(limit: int = 500):
    try:
        return supabase.table("debts").select("*").order("transaction_date", desc=True).limit(limit).execute().data
    except Exception as e:
        logger.error(f"Debts Error: {e}")
        return []

@app.post("/debts")
def create_debt(payload: DebtCreateSchema):
    try:
        data = payload.dict()
        data["status"] = "Unpaid"
        res = supabase.table("debts").insert(data).execute()
        return res.data[0]
    except Exception as e:
        raise HTTPException(500, str(e))

@app.put("/debts/{id}/status")
def update_debt_status(id: int, payload: DebtStatusUpdateSchema):
    try:
        supabase.table("debts").update({"status": payload.status}).eq("id", id).execute()
        return {"status": "success", "new_status": payload.status}
    except Exception as e:
        logger.error(f"Update Debt Status Error: {e}")
        raise HTTPException(500, str(e))

@app.delete("/debts/{id}")
def delete_debt(id: int):
    try:
        supabase.table("debts").delete().eq("id", id).execute()
        return {"status": "success", "message": "Utang dihapus"}
    except Exception as e:
        logger.error(f"Delete Debt Error: {e}")
        raise HTTPException(500, str(e))

@app.post("/maintenance/lock-history-prices")
def lock_history_prices():
    try:
        all_products = supabase.table("products").select("id, cost_price").execute().data
        product_cost_map = {p['id']: (p.get('cost_price') or 0) for p in all_products}
        processed_count = 0
        start = 0
        while True:
            inv_res = supabase.table("invoices").select("id").range(start, start + 99).execute()
            invoices = inv_res.data
            if not invoices: break
            for inv in invoices:
                inv_id = inv['id']
                items_res = supabase.table("invoice_items").select("*").eq("invoice_id", inv_id).execute()
                items = items_res.data
                new_total_profit = 0
                new_total_amount = 0 
                if items:
                    for item in items:
                        current_cost = item.get('cost_at_time')
                        if not current_cost:
                            pid = item['product_id']
                            current_cost = product_cost_map.get(pid, 0)
                            supabase.table("invoice_items").update({"cost_at_time": current_cost}).eq("id", item['id']).execute()
                        qty = item['quantity']
                        price = item['price']
                        subtotal = qty * price
                        profit = (price - current_cost) * qty
                        new_total_amount += subtotal
                        new_total_profit += profit
                supabase.table("invoices").update({"total_amount": new_total_amount, "total_profit": new_total_profit}).eq("id", inv_id).execute()
                processed_count += 1
            if len(invoices) < 100: break
            start += 100
        return {"status": "success", "processed_invoices": processed_count, "message": "Berhasil mengunci harga modal history & update profit."}
    except Exception as e:
        logger.error(f"Maintenance Error: {e}")
        raise HTTPException(500, str(e))

class PurchaseItemCreate(BaseModel):
    product_id: int
    quantity: float
    cost: float
    cost_price: Optional[float] = None

class PurchaseCreate(BaseModel):
    purchase_number: str
    transaction_date: str
    payment_account: str
    items: List[PurchaseItemCreate]

@app.get("/purchases/next-number")
def get_next_purchase_number():
    try:
        res = supabase.table("purchases").select("purchase_number").order("id", desc=True).limit(1).execute()
        if res.data and res.data[0].get("purchase_number"):
            last_num = res.data[0]["purchase_number"]
            try:
                num = int(last_num.split("-")[1])
                return {"next_number": f"PUR-{(num + 1):04d}"}
            except:
                pass
        return {"next_number": "PUR-0001"}
    except Exception as e:
        logger.error(f"Error getting next purchase number: {e}")
        from datetime import datetime
        return {"next_number": f"PUR-{int(datetime.now().timestamp())}"}

@app.get("/purchases")
def get_purchases():
    try:
        res = supabase.table("purchases").select("*, purchase_items(*)").order("transaction_date", desc=True).execute()
        return res.data
    except Exception as e:
        logger.error(f"Error fetching purchases: {e}")
        raise HTTPException(500, str(e))

@app.post("/purchases")
def create_purchase(payload: PurchaseCreate):
    try:
        total_amount = sum(item.quantity * item.cost for item in payload.items)
        
        # 1. Insert into purchases table
        purch_res = supabase.table("purchases").insert({
            "purchase_number": payload.purchase_number,
            "transaction_date": payload.transaction_date,
            "total_amount": total_amount
        }).execute()
        
        if not purch_res.data:
            raise Exception("Gagal menyimpan data pembelian utama")
            
        purchase_id = purch_res.data[0]['id']
        
        # 2. Insert items and update products
        for item in payload.items:
            supabase.table("purchase_items").insert({
                "purchase_id": purchase_id,
                "product_id": item.product_id,
                "quantity": item.quantity,
                "cost": item.cost,
                "subtotal": item.quantity * item.cost
            }).execute()
            
            # Update product stock & cost_price
            prod = supabase.table("products").select("stock").eq("id", item.product_id).execute()
            current_stock = float(prod.data[0].get('stock') or 0) if prod.data else 0
            
            update_data = {"stock": current_stock + item.quantity}
            if item.cost_price is not None:
                update_data["cost_price"] = item.cost_price
                
            supabase.table("products").update(update_data).eq("id", item.product_id).execute()
            
        # 3. Handle debts if it's a credit purchase
        # Jika payment_account bukan awalan 1- (Asset/Kas), maka dianggap hutang
        if not payload.payment_account.startswith("1-"):
            from datetime import datetime
            desc = f"Pembelian {payload.purchase_number}"
            supabase.table("debts").insert({
                "debt_number": f"DBT-{int(datetime.now().timestamp())}",
                "description": desc,
                "amount": total_amount,
                "date": payload.transaction_date,
                "due_date": payload.transaction_date,
                "status": "Unpaid"
            }).execute()
            
        return {"status": "success", "message": "Pembelian berhasil disimpan", "purchase_id": purchase_id}
    except Exception as e:
        logger.error(f"Purchase Create Error: {e}")
        raise HTTPException(500, str(e))

# =========================================================================
# CACHE DASHBOARD (5 menit TTL)
# =========================================================================
_dashboard_cache = {
    "data": None,
    "last_fetched": 0,
    "ttl": 300  # 5 menit
}

@app.get("/dashboard/summary")
def get_dashboard_summary():
    global _dashboard_cache
    now = time.time()
    
    if _dashboard_cache["data"] is not None and (now - _dashboard_cache["last_fetched"]) <= _dashboard_cache["ttl"]:
        logger.info(f"[Cache] Menggunakan cache dashboard (umur {int(now - _dashboard_cache['last_fetched'])}s)")
        return _dashboard_cache["data"]
        
    try:
        from datetime import date
        first_day = date.today().replace(day=1).isoformat()

        # 1. Stok Gudang (Valuasi dengan Metode FIFO)
        products_res = supabase.table("products").select("id, stock, cost_price").eq("is_active", True).execute()
        products = products_res.data or []
        
        pi_res = supabase.table("purchase_items").select("product_id, quantity, cost, purchases(transaction_date)").execute()
        
        from collections import defaultdict
        product_purchases = defaultdict(list)
        for pi in pi_res.data or []:
            date_str = pi.get('purchases', {}).get('transaction_date', '1970-01-01') if pi.get('purchases') else '1970-01-01'
            product_purchases[pi['product_id']].append({
                'date': date_str,
                'qty': float(pi.get('quantity') or 0),
                'cost': float(pi.get('cost') or 0)
            })
            
        for pid in product_purchases:
            product_purchases[pid].sort(key=lambda x: x['date'], reverse=True)
            
        inventory_value = 0
        for p in products:
            stock = float(p.get("stock") or 0)
            cost_price = float(p.get("cost_price") or 0)
            if stock <= 0: continue
            
            remaining_stock = stock
            product_value = 0
            
            for purchase in product_purchases.get(p['id'], []):
                if remaining_stock <= 0: break
                take = min(remaining_stock, purchase['qty'])
                product_value += take * purchase['cost']
                remaining_stock -= take
                
            if remaining_stock > 0:
                product_value += remaining_stock * cost_price
                
            inventory_value += product_value
        total_items = len(products)
        total_qty = sum(float(p.get("stock") or 0) for p in products)
        low_stock_items = sum(1 for p in products if float(p.get("stock") or 0) < 5)

        # 2. Pembelian (Bulan Ini)
        purchases_res = supabase.table("purchases").select("total_amount").gte("transaction_date", first_day).execute()
        purchases = purchases_res.data or []
        total_pembelian = sum(float(p.get("total_amount") or 0) for p in purchases)
        pembelian_trx = len(purchases)

        # 3. Hutang Usaha (Belum Lunas)
        debts_res = supabase.table("debts").select("amount, status").execute()
        debts = debts_res.data or []
        total_hutang = sum(float(d.get("amount") or 0) for d in debts if d.get("status") == "Unpaid")

        # 4 & 5. Penjualan & Piutang
        invoices_res = supabase.table("invoices").select("total_amount, total_profit, status, transaction_date").execute()
        invoices_all = invoices_res.data or []
        invoices_month = [i for i in invoices_all if i.get("transaction_date") and i.get("transaction_date") >= first_day]
        total_penjualan_bulan_ini = sum(float(i.get("total_amount") or 0) for i in invoices_month)
        profit_bulan_ini = sum(float(i.get("total_profit") or 0) for i in invoices_month)
        total_piutang = sum(float(i.get("total_amount") or 0) for i in invoices_all if i.get("status") == "Unpaid")

        # 6. Penerimaan Kas Lainnya (Bulan Ini)
        receipts_res = supabase.table("manual_receipts").select("amount, transaction_date").gte("transaction_date", first_day).execute()
        receipts = receipts_res.data or []
        total_penerimaan = sum(float(r.get("amount") or 0) for r in receipts)

        # 7. Distribusi: Surat Jalan aktif, Talangan pending, Retur pending
        do_res = supabase.table("delivery_orders").select("status").execute()
        do_all = do_res.data or []
        do_draft = sum(1 for d in do_all if d.get("status") == "Draft")
        do_delivered = sum(1 for d in do_all if d.get("status") == "Delivered")
        do_confirmed = sum(1 for d in do_all if d.get("status") == "Confirmed")

        tal_res = supabase.table("talangan").select("status").execute()
        tal_pending = sum(1 for t in (tal_res.data or []) if t.get("status") == "Pending")

        retur_res = supabase.table("retur").select("status").execute()
        retur_pending = sum(1 for r in (retur_res.data or []) if r.get("status") == "Pending")

        # 8. Ringkasan Hari Ini (Phase D)
        today_iso = date.today().isoformat()
        
        # PR masuk hari ini
        pr_res = supabase.table("purchase_requests").select("id").gte("created_at", f"{today_iso}T00:00:00Z").execute()
        pr_today = len(pr_res.data or [])
        
        # PO dibuat hari ini
        po_res = supabase.table("purchase_orders").select("id").gte("order_date", today_iso).execute()
        po_today = len(po_res.data or [])
        
        # Pengiriman Selesai Hari Ini (SJ Confirmed by Dapur today)
        sj_res = supabase.table("delivery_orders").select("id").eq("status_penerimaan", "Confirmed").gte("delivery_date", today_iso).execute()
        sj_confirmed_today = len(sj_res.data or [])
        
        # 9. Status Dapur (Phase D)
        from datetime import timedelta
        seven_days_ago = (date.today() - timedelta(days=7)).isoformat()
        
        # Ambil semua kontak dapur
        contacts_res = supabase.table("contacts").select("id, name").eq("default_role", "pic_dapur").execute()
        all_dapur = contacts_res.data or []
        
        # PR dalam 7 hari terakhir
        recent_prs = supabase.table("purchase_requests").select("contact_id").gte("created_at", f"{seven_days_ago}T00:00:00Z").execute()
        pr_dapur_ids = {pr["contact_id"] for pr in (recent_prs.data or []) if pr.get("contact_id")}
        
        dapur_no_pr = [d for d in all_dapur if d["id"] not in pr_dapur_ids]
        
        # SJ Confirmed dalam 7 hari terakhir
        recent_sjs = supabase.table("delivery_orders").select("contact_id").eq("status_penerimaan", "Confirmed").gte("delivery_date", seven_days_ago).execute()
        sj_dapur_ids = {sj["contact_id"] for sj in (recent_sjs.data or []) if sj.get("contact_id")}
        
        dapur_no_sj = [d for d in all_dapur if d["id"] not in sj_dapur_ids]

        result = {
            "inventory": {
                "items": total_items,
                "qty": round(total_qty, 1),
                "value": round(inventory_value),
                "low_stock": low_stock_items
            },
            "today_summary": {
                "pr_masuk": pr_today,
                "po_dibuat": po_today,
                "sj_selesai": sj_confirmed_today
            },
            "purchases": {
                "total": round(total_pembelian),
                "transactions": pembelian_trx
            },
            "debts": {
                "total": round(total_hutang)
            },
            "sales": {
                "total": round(total_penjualan_bulan_ini),
                "profit": round(profit_bulan_ini),
                "transactions": len(invoices_month)
            },
            "receivables": {
                "total": round(total_piutang)
            },
            "receipts": {
                "total": round(total_penerimaan)
            },
            "distribution": {
                "do_draft": do_draft,
                "talangan_pending": tal_pending,
                "retur_pending": retur_pending
            },
            "dapur_status": {
                "belum_pr": dapur_no_pr,
                "belum_terima_barang": dapur_no_sj
            }
        }
        
        _dashboard_cache["data"] = result
        _dashboard_cache["last_fetched"] = now
        logger.info("[Cache] Memperbarui cache dashboard dari Supabase...")
        
        return result
    except Exception as e:
        logger.error(f"Dashboard Summary Error: {e}")
        raise HTTPException(500, str(e))

# ================================================================
# FASE D: CASH MANAGEMENT
# ================================================================

@app.get("/cash-accounts")
def get_cash_accounts():
    try:
        res = supabase.table("cash_accounts").select("*").order("id").execute()
        return res.data
    except Exception as e:
        logger.error(f"Error fetching cash accounts: {e}")
        return []

class CashTransactionCreate(BaseModel):
    account_id: int
    transaction_type: str # IN / OUT
    amount: float
    reference_type: Optional[str] = 'MANUAL'
    transaction_date: str
    notes: Optional[str] = None

@app.post("/cash-transactions")
def create_cash_transaction(payload: CashTransactionCreate):
    try:
        res = supabase.table("cash_transactions").insert(payload.model_dump()).execute()
        return res.data[0]
    except Exception as e:
        logger.error(f"Cash Transaction Error: {e}")
        raise HTTPException(500, str(e))

# ================================================================
# FASE 2: SUPPLIER, PURCHASE REQUEST, PURCHASE ORDER, PENERIMAAN
# ================================================================

# ---------- SUPPLIER ----------
class SupplierCreate(BaseModel):
    name: str
    contact_person: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None

@app.get("/suppliers")
def get_suppliers():
    try:
        res = supabase.table("suppliers").select("*").eq("is_active", True).order("name").execute()
        return res.data
    except Exception as e:
        raise HTTPException(500, str(e))

@app.post("/suppliers")
def create_supplier(payload: SupplierCreate):
    try:
        res = supabase.table("suppliers").insert(payload.model_dump()).execute()
        return res.data[0]
    except Exception as e:
        raise HTTPException(500, str(e))

@app.put("/suppliers/{supplier_id}")
def update_supplier(supplier_id: int, payload: SupplierCreate):
    try:
        res = supabase.table("suppliers").update(payload.model_dump()).eq("id", supplier_id).execute()
        return res.data[0]
    except Exception as e:
        raise HTTPException(500, str(e))

@app.delete("/suppliers/{supplier_id}")
def delete_supplier(supplier_id: int):
    try:
        supabase.table("suppliers").update({"is_active": False}).eq("id", supplier_id).execute()
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(500, str(e))

# ---------- PURCHASE REQUEST (PR) ----------
class PRItemCreate(BaseModel):
    product_id: int
    quantity: float
    unit: Optional[str] = None
    notes: Optional[str] = None

class PRCreate(BaseModel):
    pr_number: Optional[str] = None
    request_date: str
    notes: Optional[str] = None
    contact_id: Optional[int] = None  # ID dapur pengirim (dari POS Dapur)
    items: List[PRItemCreate]

class PRUpdate(BaseModel):
    notes: Optional[str] = None
    items: List[PRItemCreate]

@app.get("/purchase-requests")
def get_purchase_requests(contact_id: Optional[int] = None, status: Optional[str] = None):
    try:
        query = supabase.table("purchase_requests").select(
            "*, contacts(name), purchase_request_items(*, products(name, unit))"
        ).order("created_at", desc=True)
        if contact_id:
            query = query.eq("contact_id", contact_id)
        if status:
            query = query.eq("status", status)
            
        res = query.execute()
        return res.data
    except Exception as e:
        raise HTTPException(500, str(e))

@app.get("/purchase-requests/next-number")
def get_next_pr_number():
    try:
        res = supabase.table("purchase_requests").select("pr_number").order("id", desc=True).limit(1).execute()
        if res.data and res.data[0].get("pr_number"):
            try:
                num = int(res.data[0]["pr_number"].split("-")[1])
                return {"next_number": f"PR-{(num + 1):04d}"}
            except:
                pass
        return {"next_number": "PR-0001"}
    except Exception as e:
        return {"next_number": f"PR-{int(__import__('time').time())}"}

@app.post("/purchase-requests")
def create_purchase_request(payload: PRCreate):
    try:
        # Auto-generate PR number if not provided
        pr_number = payload.pr_number
        if not pr_number:
            res = supabase.table("purchase_requests").select("pr_number").order("id", desc=True).limit(1).execute()
            if res.data:
                try:
                    num = int(res.data[0]["pr_number"].split("-")[1])
                    pr_number = f"PR-{(num + 1):04d}"
                except:
                    pr_number = f"PR-{int(__import__('time').time())}"
            else:
                pr_number = "PR-0001"

        pr_data = {
            "pr_number": pr_number,
            "request_date": payload.request_date,
            "notes": payload.notes,
            "status": "Pending"
        }
        if payload.contact_id:
            pr_data["contact_id"] = payload.contact_id
        pr_res = supabase.table("purchase_requests").insert(pr_data).execute()
        pr_id = pr_res.data[0]["id"]

        for item in payload.items:
            supabase.table("purchase_request_items").insert({
                "pr_id": pr_id,
                "product_id": item.product_id,
                "quantity": item.quantity,
                "unit": item.unit,
                "notes": item.notes
            }).execute()

        # Notifikasi jika dibuat oleh Dapur
        if payload.contact_id:
            try:
                c_res = supabase.table("contacts").select("name").eq("id", payload.contact_id).execute()
                dapur_name = c_res.data[0]["name"] if c_res.data else f"ID {payload.contact_id}"
                
                # Kasih tahu manager
                supabase.table("notifications").insert({
                    "title": "Purchase Request Baru",
                    "message": f"Dapur {dapur_name} mengajukan PR baru ({pr_number}) yang perlu persetujuan.",
                    "role_target": "manager"
                }).execute()
            except:
                pass

        return {"status": "success", "pr_id": pr_id, "pr_number": pr_number}
    except Exception as e:
        logger.error(f"PR Create Error: {e}")
        raise HTTPException(500, str(e))

@app.put("/purchase-requests/{pr_id}")
def update_purchase_request(pr_id: int, payload: PRUpdate):
    try:
        # Cek apakah masih pending
        res_pr = supabase.table("purchase_requests").select("status").eq("id", pr_id).execute()
        if not res_pr.data:
            raise HTTPException(404, "PR tidak ditemukan")
            
        # Optional: Admin boleh edit apa saja, tapi ini diserahkan ke frontend
        # Update notes
        supabase.table("purchase_requests").update({
            "notes": payload.notes
        }).eq("id", pr_id).execute()
        
        # Siapkan items baru
        items_payload = []
        for item in payload.items:
            items_payload.append({
                "pr_id": pr_id,
                "product_id": item.product_id,
                "quantity": item.quantity,
                "unit": item.unit,
                "notes": item.notes
            })
            
        if not items_payload:
            raise HTTPException(400, "Item PR tidak boleh kosong")
            
        # Hapus items lama
        supabase.table("purchase_request_items").delete().eq("pr_id", pr_id).execute()
        
        # Insert items baru
        supabase.table("purchase_request_items").insert(items_payload).execute()
            
        return {"status": "success", "message": "PR berhasil diupdate"}
    except Exception as e:
        logger.error(f"PR Update Error: {e}")
        raise HTTPException(500, str(e))

@app.delete("/purchase-requests/{pr_id}")
def delete_purchase_request(pr_id: int):
    try:
        res_pr = supabase.table("purchase_requests").select("status").eq("id", pr_id).execute()
        if not res_pr.data:
            raise HTTPException(404, "PR tidak ditemukan")
            
        supabase.table("purchase_request_items").delete().eq("pr_id", pr_id).execute()
        supabase.table("purchase_requests").delete().eq("id", pr_id).execute()
        
        return {"status": "success", "message": "PR berhasil dihapus"}
    except Exception as e:
        logger.error(f"PR Delete Error: {e}")
        raise HTTPException(500, str(e))

@app.patch("/purchase-requests/{pr_id}/approve")
def approve_pr(pr_id: int):
    try:
        from datetime import datetime
        supabase.table("purchase_requests").update({
            "status": "Approved",
            "approved_at": datetime.now().isoformat()
        }).eq("id", pr_id).execute()
        return {"status": "success", "message": "PR disetujui"}
    except Exception as e:
        raise HTTPException(500, str(e))

@app.patch("/purchase-requests/{pr_id}/reject")
def reject_pr(pr_id: int):
    try:
        supabase.table("purchase_requests").update({"status": "Rejected"}).eq("id", pr_id).execute()
        return {"status": "success", "message": "PR ditolak"}
    except Exception as e:
        raise HTTPException(500, str(e))

# ---------- PURCHASE ORDER (PO) ----------
class POItemCreate(BaseModel):
    product_id: int
    quantity: float
    unit_price: float

class POCreate(BaseModel):
    po_number: Optional[str] = None
    pr_id: Optional[int] = None
    supplier_id: int
    order_date: str
    estimated_delivery: Optional[str] = None
    notes: Optional[str] = None
    items: List[POItemCreate]

@app.get("/purchase-orders")
def get_purchase_orders():
    try:
        res = supabase.table("purchase_orders").select(
            "*, suppliers(name), purchase_request_items:pr_id(pr_number), purchase_order_items(*, products(name, unit))"
        ).order("created_at", desc=True).execute()
        return res.data
    except Exception as e:
        raise HTTPException(500, str(e))

@app.get("/purchase-orders/next-number")
def get_next_po_number():
    try:
        res = supabase.table("purchase_orders").select("po_number").order("id", desc=True).limit(1).execute()
        if res.data and res.data[0].get("po_number"):
            try:
                num = int(res.data[0]["po_number"].split("-")[1])
                return {"next_number": f"PO-{(num + 1):04d}"}
            except:
                pass
        return {"next_number": "PO-0001"}
    except Exception as e:
        return {"next_number": f"PO-{int(__import__('time').time())}"}

@app.post("/purchase-orders")
def create_purchase_order(payload: POCreate):
    try:
        po_number = payload.po_number
        if not po_number:
            res = supabase.table("purchase_orders").select("po_number").order("id", desc=True).limit(1).execute()
            if res.data:
                try:
                    num = int(res.data[0]["po_number"].split("-")[1])
                    po_number = f"PO-{(num + 1):04d}"
                except:
                    po_number = f"PO-{int(__import__('time').time())}"
            else:
                po_number = "PO-0001"

        total = sum(item.quantity * item.unit_price for item in payload.items)
        po_res = supabase.table("purchase_orders").insert({
            "po_number": po_number,
            "pr_id": payload.pr_id,
            "supplier_id": payload.supplier_id,
            "order_date": payload.order_date,
            "estimated_delivery": payload.estimated_delivery,
            "total_amount": total,
            "notes": payload.notes,
            "status": "Pending"
        }).execute()
        po_id = po_res.data[0]["id"]

        for item in payload.items:
            supabase.table("purchase_order_items").insert({
                "po_id": po_id,
                "product_id": item.product_id,
                "quantity": item.quantity,
                "unit_price": item.unit_price
            }).execute()

        # Mark PR as converted to PO
        if payload.pr_id:
            supabase.table("purchase_requests").update({"status": "Converted to PO"}).eq("id", payload.pr_id).execute()

        return {"status": "success", "po_id": po_id, "po_number": po_number}
    except Exception as e:
        logger.error(f"PO Create Error: {e}")
        raise HTTPException(500, str(e))

@app.patch("/purchase-orders/{po_id}/approve")
def approve_po(po_id: int):
    try:
        from datetime import datetime
        supabase.table("purchase_orders").update({
            "status": "Approved",
            "approved_at": datetime.now().isoformat()
        }).eq("id", po_id).execute()
        return {"status": "success", "message": "PO disetujui"}
    except Exception as e:
        raise HTTPException(500, str(e))

# ---------- PENERIMAAN BARANG (Goods Receipt) ----------
class GRItemCreate(BaseModel):
    product_id: int
    po_quantity: Optional[float] = None
    received_quantity: float
    unit_price: float
    expired_date: Optional[str] = None
    notes: Optional[str] = None

class GRCreate(BaseModel):
    gr_number: Optional[str] = None
    po_id: Optional[int] = None
    receipt_date: str
    received_by: Optional[str] = None
    notes: Optional[str] = None
    items: List[GRItemCreate]

@app.get("/goods-receipts")
def get_goods_receipts():
    try:
        res = supabase.table("goods_receipts").select(
            "*, goods_receipt_items(*, products(name, unit)), purchase_orders(po_number, suppliers(name))"
        ).order("created_at", desc=True).execute()
        return res.data
    except Exception as e:
        raise HTTPException(500, str(e))

@app.get("/goods-receipts/next-number")
def get_next_gr_number():
    try:
        res = supabase.table("goods_receipts").select("gr_number").order("id", desc=True).limit(1).execute()
        if res.data and res.data[0].get("gr_number"):
            try:
                num = int(res.data[0]["gr_number"].split("-")[1])
                return {"next_number": f"GR-{(num + 1):04d}"}
            except:
                pass
        return {"next_number": "GR-0001"}
    except Exception as e:
        return {"next_number": f"GR-{int(__import__('time').time())}"}

@app.post("/goods-receipts")
def create_goods_receipt(payload: GRCreate):
    try:
        gr_number = payload.gr_number
        if not gr_number:
            res = supabase.table("goods_receipts").select("gr_number").order("id", desc=True).limit(1).execute()
            if res.data:
                try:
                    num = int(res.data[0]["gr_number"].split("-")[1])
                    gr_number = f"GR-{(num + 1):04d}"
                except:
                    gr_number = f"GR-{int(__import__('time').time())}"
            else:
                gr_number = "GR-0001"

        gr_res = supabase.table("goods_receipts").insert({
            "gr_number": gr_number,
            "po_id": payload.po_id,
            "receipt_date": payload.receipt_date,
            "received_by": payload.received_by,
            "notes": payload.notes,
            "status": "Draft"
        }).execute()
        gr_id = gr_res.data[0]["id"]

        import time
        for item in payload.items:
            batch = f"BATCH-{gr_id}-{int(time.time())}"
            supabase.table("goods_receipt_items").insert({
                "gr_id": gr_id,
                "product_id": item.product_id,
                "po_quantity": item.po_quantity,
                "received_quantity": item.received_quantity,
                "unit_price": item.unit_price,
                "expired_date": item.expired_date,
                "batch_number": batch,
                "notes": item.notes
            }).execute()

        return {"status": "success", "gr_id": gr_id, "gr_number": gr_number}
    except Exception as e:
        logger.error(f"GR Create Error: {e}")
        raise HTTPException(500, str(e))

@app.patch("/goods-receipts/{gr_id}/confirm")
def confirm_goods_receipt(gr_id: int):
    """Konfirmasi penerimaan barang → otomatis update stok + buat stock_mutations"""
    try:
        # Get GR data
        gr = supabase.table("goods_receipts").select(
            "*, goods_receipt_items(*)"
        ).eq("id", gr_id).execute()

        if not gr.data:
            raise HTTPException(404, "Penerimaan Barang tidak ditemukan")

        gr_data = gr.data[0]
        if gr_data["status"] == "Confirmed":
            raise HTTPException(400, "Penerimaan Barang sudah dikonfirmasi sebelumnya")

        receipt_date = gr_data["receipt_date"]

        for item in gr_data.get("goods_receipt_items", []):
            product_id = item["product_id"]
            qty = float(item["received_quantity"] or 0)
            price = float(item["unit_price"] or 0)
            expired = item.get("expired_date")
            batch = item.get("batch_number")

            if qty <= 0:
                continue

            # 1. Update product stock
            prod = supabase.table("products").select("stock").eq("id", product_id).execute()
            current_stock = float(prod.data[0].get("stock") or 0) if prod.data else 0
            supabase.table("products").update({
                "stock": current_stock + qty,
                "cost_price": price  # Update HPP with latest purchase price
            }).eq("id", product_id).execute()

            # 2. Record stock mutation
            supabase.table("stock_mutations").insert({
                "product_id": product_id,
                "mutation_type": "IN",
                "quantity": qty,
                "unit_price": price,
                "reference_type": "GR",
                "reference_id": gr_id,
                "mutation_date": receipt_date,
                "expired_date": expired,
                "batch_number": batch,
                "notes": f"Penerimaan Barang {gr_data.get('gr_number', '')}"
            }).execute()

        # Update GR status to Confirmed
        from datetime import datetime
        supabase.table("goods_receipts").update({
            "status": "Confirmed"
        }).eq("id", gr_id).execute()

        # Update related PO status and Create Debt
        if gr_data.get("po_id"):
            supabase.table("purchase_orders").update({"status": "Received"}).eq("id", gr_data["po_id"]).execute()
            
            # B4: Auto-create debt based on PO supplier and GR items sum
            try:
                po_res = supabase.table("purchase_orders").select("suppliers(name), po_number").eq("id", gr_data["po_id"]).execute()
                if po_res.data:
                    supplier_name = po_res.data[0]["suppliers"]["name"] if po_res.data[0].get("suppliers") else "Supplier PO"
                    po_number = po_res.data[0].get("po_number", f"PO-{gr_data['po_id']}")
                    gr_number = gr_data.get("gr_number", f"GR-{gr_id}")
                    
                    total_amount = sum(
                        float(item["received_quantity"] or 0) * float(item["unit_price"] or 0) 
                        for item in gr_data.get("goods_receipt_items", [])
                    )
                    
                    if total_amount > 0:
                        import time
                        debt_num = f"UTG-{gr_number.split('-')[-1]}-{int(time.time()) % 10000}"
                        supabase.table("debts").insert({
                            "debt_number": debt_num,
                            "creditor_name": supplier_name,
                            "description": f"Penerimaan Barang {gr_number} / {po_number}",
                            "amount": total_amount,
                            "transaction_date": receipt_date,
                            "status": "Unpaid"
                        }).execute()
            except Exception as e:
                logger.error(f"Gagal membuat hutang otomatis dari GR: {e}")

        return {"status": "success", "message": "Penerimaan barang dikonfirmasi, stok berhasil diperbarui, dan tagihan hutang terbuat."}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"GR Confirm Error: {e}")
        raise HTTPException(500, str(e))
# ================================================================
# FASE 3: SURAT JALAN, TALANGAN, RETUR
# ================================================================

# ---------- SURAT JALAN / DELIVERY ORDERS ----------
class DOItemCreate(BaseModel):
    product_id: int
    quantity_ordered: float
    unit_price: float
    notes: Optional[str] = None

class DOCreate(BaseModel):
    do_number: Optional[str] = None
    delivery_date: str
    contact_id: int
    driver_name: Optional[str] = None
    notes: Optional[str] = None
    items: List[DOItemCreate]

@app.get("/delivery-orders")
def get_delivery_orders():
    try:
        res = supabase.table("delivery_orders").select(
            "*, contacts(name, address), delivery_order_items(*, products(name, unit))"
        ).order("delivery_date", desc=True).execute()
        return res.data
    except Exception as e:
        raise HTTPException(500, str(e))

@app.get("/delivery-orders/next-number")
def get_next_do_number():
    try:
        res = supabase.table("delivery_orders").select("do_number").order("id", desc=True).limit(1).execute()
        if res.data and res.data[0].get("do_number"):
            try:
                num = int(res.data[0]["do_number"].split("-")[1])
                return {"next_number": f"SJ-{(num + 1):04d}"}
            except:
                pass
        return {"next_number": "SJ-0001"}
    except Exception as e:
        return {"next_number": f"SJ-{int(__import__('time').time())}"}

@app.get("/delivery-orders/{do_id}")
def get_delivery_order_by_id(do_id: int):
    try:
        res = supabase.table("delivery_orders").select(
            "*, contacts(name, address), delivery_order_items(*, products(name, unit))"
        ).eq("id", do_id).execute()
        if not res.data:
            raise HTTPException(404, "Surat Jalan tidak ditemukan")
        return res.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, str(e))

@app.post("/delivery-orders")
def create_delivery_order(payload: DOCreate):
    try:
        do_number = payload.do_number
        if not do_number:
            res = supabase.table("delivery_orders").select("do_number").order("id", desc=True).limit(1).execute()
            if res.data:
                try:
                    num = int(res.data[0]["do_number"].split("-")[1])
                    do_number = f"SJ-{(num + 1):04d}"
                except:
                    do_number = f"SJ-{int(__import__('time').time())}"
            else:
                do_number = "SJ-0001"

        do_res = supabase.table("delivery_orders").insert({
            "do_number": do_number,
            "delivery_date": payload.delivery_date,
            "contact_id": payload.contact_id,
            "driver_name": payload.driver_name,
            "notes": payload.notes,
            "status": "Draft"
        }).execute()
        do_id = do_res.data[0]["id"]

        for item in payload.items:
            supabase.table("delivery_order_items").insert({
                "do_id": do_id,
                "product_id": item.product_id,
                "quantity_ordered": item.quantity_ordered,
                "quantity_delivered": item.quantity_ordered,
                "unit_price": item.unit_price,
                "notes": item.notes
            }).execute()

        return {"status": "success", "do_id": do_id, "do_number": do_number}
    except Exception as e:
        logger.error(f"DO Create Error: {e}")
        raise HTTPException(500, str(e))

@app.patch("/delivery-orders/{do_id}/deliver")
def mark_delivered(do_id: int):
    try:
        supabase.table("delivery_orders").update({"status": "Delivered"}).eq("id", do_id).execute()
        return {"status": "success", "message": "Status diperbarui: Terkirim"}
    except Exception as e:
        raise HTTPException(500, str(e))

class DOItemUpdate(BaseModel):
    id: int # ini adalah item_id
    product_id: int
    received_quantity: float
    notes: Optional[str] = None

class DOConfirm(BaseModel):
    item_updates: Optional[List[DOItemUpdate]] = None

@app.patch("/delivery-orders/{do_id}/confirm")
def confirm_delivery_order(do_id: int, payload: DOConfirm):
    """Dapur konfirmasi penerimaan -> update qty jika beda -> kurangi stok -> buat Invoice otomatis"""
    try:
        do_res = supabase.table("delivery_orders").select(
            "*, contacts(*), delivery_order_items(*, products(name))"
        ).eq("id", do_id).execute()

        if not do_res.data:
            raise HTTPException(404, "Surat Jalan tidak ditemukan")

        do_data = do_res.data[0]
        if do_data["status"] == "Confirmed":
            raise HTTPException(400, "Surat Jalan sudah dikonfirmasi")

        from datetime import datetime

        item_updates_map = {u.id: u for u in (payload.item_updates or [])}
        items = do_data.get("delivery_order_items", [])

        for item in items:
            update_data = {}
            if item["id"] in item_updates_map:
                upd = item_updates_map[item["id"]]
                update_data["received_quantity"] = upd.received_quantity
                
                if upd.received_quantity < item["quantity_ordered"]:
                    # Create notification for discrepancy
                    try:
                        supabase.table("notifications").insert({
                            "title": "Selisih Penerimaan Dapur",
                            "message": f"Dapur {do_data.get('contacts',{}).get('name','')} menerima DO {do_data.get('do_number')} kurang dari jumlah kirim.",
                            "role_target": "admin_pusat"
                        }).execute()
                    except:
                        pass
                        
                if upd.notes:
                    update_data["notes"] = upd.notes
                if update_data:
                    supabase.table("delivery_order_items").update(update_data).eq("id", item["id"]).execute()

        # Update DO status
        supabase.table("delivery_orders").update({
            "status": "Confirmed",
            "status_penerimaan": "Confirmed"
        }).eq("id", do_id).execute()

        do_updated = supabase.table("delivery_orders").select(
            "*, delivery_order_items(*)"
        ).eq("id", do_id).execute()
        items_final = do_updated.data[0].get("delivery_order_items", [])

        for item in items_final:
            qty_out = float(item.get("received_quantity") or item.get("quantity_ordered") or 0)
            product_id = item["product_id"]
            if qty_out <= 0:
                continue
            prod = supabase.table("products").select("stock").eq("id", product_id).execute()
            current_stock = float(prod.data[0].get("stock") or 0) if prod.data else 0
            supabase.table("products").update({"stock": max(0, current_stock - qty_out)}).eq("id", product_id).execute()
            supabase.table("stock_mutations").insert({
                "product_id": product_id,
                "mutation_type": "OUT",
                "quantity": qty_out,
                "unit_price": float(item.get("unit_price") or 0),
                "reference_type": "DO",
                "reference_id": do_id,
                "mutation_date": do_data["delivery_date"],
                "notes": f"Distribusi {do_data.get('do_number','')} ke {do_data.get('contacts',{}).get('name','')}"
            }).execute()

        total_invoice = sum(
            float(i.get("received_quantity") or i.get("quantity_ordered") or 0) * float(i.get("unit_price") or 0)
            for i in items_final
        )
        inv_number = f"INV-{do_data.get('do_number', do_id)}"
        existing = supabase.table("invoices").select("id").eq("invoice_number", inv_number).execute()
        if not existing.data:
            # Hitung due_date: delivery_date + 3 hari (sesuai ketentuan Excel)
            from datetime import timedelta
            delivery_date_obj = datetime.fromisoformat(do_data["delivery_date"])
            due_date = (delivery_date_obj + timedelta(days=3)).date().isoformat()

            inv_res = supabase.table("invoices").insert({
                "invoice_number": inv_number,
                "transaction_date": do_data["delivery_date"],
                "due_date": due_date,
                "source": "SURAT_JALAN",
                "contact_id": do_data.get("contact_id"),
                "total_amount": total_invoice,
                "total_profit": 0,
                "status": "Unpaid"
            }).execute()
            if inv_res.data:
                inv_id = inv_res.data[0]["id"]
                for item in items_final:
                    qty = float(item.get("received_quantity") or item.get("quantity_ordered") or 0)
                    price = float(item.get("unit_price") or 0)
                    supabase.table("invoice_items").insert({
                        "invoice_id": inv_id,
                        "product_id": item["product_id"],
                        "quantity": qty,
                        "price": price,
                        "subtotal": qty * price
                    }).execute()

        supabase.table("delivery_orders").update({
            "status": "Confirmed",
            "confirmed_at": datetime.now().isoformat()
        }).eq("id", do_id).execute()

        return {"status": "success", "message": "Surat Jalan dikonfirmasi. Invoice otomatis telah dibuat.", "invoice_number": inv_number}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"DO Confirm Error: {e}")
        raise HTTPException(500, str(e))

# ---------- TALANGAN ----------
class TalanganItemCreate(BaseModel):
    product_id: Optional[int] = None
    description: Optional[str] = None
    quantity: float
    unit_price: float

class TalanganCreate(BaseModel):
    talangan_number: Optional[str] = None
    contact_id: int
    do_id: Optional[int] = None
    talangan_date: str
    notes: Optional[str] = None
    items: List[TalanganItemCreate]

@app.get("/talangan")
def get_talangan():
    try:
        res = supabase.table("talangan").select(
            "*, contacts(name), delivery_orders(do_number), talangan_items(*, products(name))"
        ).order("created_at", desc=True).execute()
        return res.data
    except Exception as e:
        raise HTTPException(500, str(e))

@app.post("/talangan")
def create_talangan(payload: TalanganCreate):
    try:
        tal_number = payload.talangan_number
        if not tal_number:
            res = supabase.table("talangan").select("talangan_number").order("id", desc=True).limit(1).execute()
            if res.data:
                try:
                    num = int(res.data[0]["talangan_number"].split("-")[1])
                    tal_number = f"TAL-{(num + 1):04d}"
                except:
                    tal_number = f"TAL-{int(__import__('time').time())}"
            else:
                tal_number = "TAL-0001"

        total = sum(item.quantity * item.unit_price for item in payload.items)
        tal_res = supabase.table("talangan").insert({
            "talangan_number": tal_number,
            "contact_id": payload.contact_id,
            "do_id": payload.do_id,
            "talangan_date": payload.talangan_date,
            "total_amount": total,
            "notes": payload.notes,
            "status": "Pending"
        }).execute()
        tal_id = tal_res.data[0]["id"]

        for item in payload.items:
            supabase.table("talangan_items").insert({
                "talangan_id": tal_id,
                "product_id": item.product_id,
                "description": item.description,
                "quantity": item.quantity,
                "unit_price": item.unit_price,
                "subtotal": item.quantity * item.unit_price
            }).execute()

        return {"status": "success", "tal_id": tal_id, "tal_number": tal_number}
    except Exception as e:
        logger.error(f"Talangan Create Error: {e}")
        raise HTTPException(500, str(e))

@app.patch("/talangan/{tal_id}/approve")
def approve_talangan(tal_id: int):
    try:
        from datetime import datetime
        tal = supabase.table("talangan").select("*, talangan_items(*)").eq("id", tal_id).execute()
        if not tal.data:
            raise HTTPException(404, "Talangan tidak ditemukan")
        tal_data = tal.data[0]

        items = tal_data.get("talangan_items", [])
        total_talangan = sum(float(i.get("quantity") or 0) * float(i.get("unit_price") or 0) for i in items)
        
        do_id = tal_data.get("do_id")
        if do_id and items:
            do_res = supabase.table("delivery_orders").select("do_number").eq("id", do_id).execute()
            if do_res.data:
                do_num = do_res.data[0]["do_number"]
                inv_num = f"INV-{do_num}"
                inv_res = supabase.table("invoices").select("id, total_amount").eq("invoice_number", inv_num).execute()
                
                if inv_res.data:
                    inv_id = inv_res.data[0]["id"]
                    curr_total = float(inv_res.data[0].get("total_amount") or 0)
                    
                    inv_items = []
                    for i in items:
                        inv_items.append({
                            "invoice_id": inv_id,
                            "product_id": i.get("product_id"),
                            "product_name_snapshot": i.get("description", "Item Talangan"),
                            "quantity": float(i.get("quantity") or 0),
                            "price": float(i.get("unit_price") or 0),
                            "subtotal": float(i.get("quantity") or 0) * float(i.get("unit_price") or 0)
                        })
                    
                    supabase.table("invoice_items").insert(inv_items).execute()
                    supabase.table("invoices").update({
                        "total_amount": curr_total + total_talangan
                    }).eq("id", inv_id).execute()

        supabase.table("talangan").update({
            "status": "Approved",
            "approved_at": datetime.now().isoformat()
        }).eq("id", tal_id).execute()
        return {"status": "success", "message": "Talangan disetujui"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, str(e))

@app.patch("/talangan/{tal_id}/reject")
def reject_talangan(tal_id: int):
    try:
        supabase.table("talangan").update({"status": "Rejected"}).eq("id", tal_id).execute()
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(500, str(e))

# ---------- RETUR ----------
class ReturItemCreate(BaseModel):
    product_id: int
    quantity: float
    reason: Optional[str] = None

class ReturCreate(BaseModel):
    retur_number: Optional[str] = None
    do_id: int
    contact_id: int
    notes: Optional[str] = None
    items: List[ReturItemCreate]

@app.get("/retur")
def get_retur():
    try:
        res = supabase.table("retur").select(
            "*, contacts(name), delivery_orders(do_number, delivery_date), retur_items(*, products(name))"
        ).order("created_at", desc=True).execute()
        return res.data
    except Exception as e:
        raise HTTPException(500, str(e))

@app.post("/retur")
def create_retur(payload: ReturCreate):
    try:
        from datetime import datetime, timedelta
        do_res = supabase.table("delivery_orders").select("delivery_date, status").eq("id", payload.do_id).execute()
        if not do_res.data:
            raise HTTPException(404, "Surat Jalan tidak ditemukan")

        do_data = do_res.data[0]
        do_date = datetime.fromisoformat(do_data["delivery_date"])
        deadline = do_date + timedelta(hours=24)
        if datetime.now() > deadline:
            raise HTTPException(400, f"Batas waktu retur sudah lewat (maks 24 jam dari {do_data['delivery_date']})")

        retur_number = payload.retur_number
        if not retur_number:
            res = supabase.table("retur").select("retur_number").order("id", desc=True).limit(1).execute()
            if res.data:
                try:
                    num = int(res.data[0]["retur_number"].split("-")[1])
                    retur_number = f"RTR-{(num + 1):04d}"
                except:
                    retur_number = f"RTR-{int(__import__('time').time())}"
            else:
                retur_number = "RTR-0001"

        retur_res = supabase.table("retur").insert({
            "retur_number": retur_number,
            "do_id": payload.do_id,
            "contact_id": payload.contact_id,
            "retur_date": datetime.now().isoformat(),
            "notes": payload.notes,
            "status": "Pending"
        }).execute()
        retur_id = retur_res.data[0]["id"]

        for item in payload.items:
            supabase.table("retur_items").insert({
                "retur_id": retur_id,
                "product_id": item.product_id,
                "quantity": item.quantity,
                "reason": item.reason
            }).execute()

        return {"status": "success", "retur_id": retur_id, "retur_number": retur_number}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Retur Create Error: {e}")
        raise HTTPException(500, str(e))

@app.patch("/retur/{retur_id}/approve")
def approve_retur(retur_id: int):
    try:
        from datetime import datetime
        retur = supabase.table("retur").select("*, retur_items(*)").eq("id", retur_id).execute()
        if not retur.data:
            raise HTTPException(404, "Retur tidak ditemukan")
        retur_data = retur.data[0]

        for item in retur_data.get("retur_items", []):
            retur_qty = float(item["quantity"])
            product_id = item["product_id"]

            # 1. Kembalikan stok produk
            prod = supabase.table("products").select("stock").eq("id", product_id).execute()
            current = float(prod.data[0].get("stock") or 0) if prod.data else 0
            supabase.table("products").update({"stock": current + retur_qty}).eq("id", product_id).execute()

            # 2. Kurangi mutasi OUT asli dari Surat Jalan (agar laporan stok tidak ganda)
            do_id_for_mut = retur_data.get("do_id")
            adjusted = False
            if do_id_for_mut:
                out_mut = supabase.table("stock_mutations").select("id, quantity").eq(
                    "product_id", product_id
                ).eq("reference_type", "DO").eq("reference_id", do_id_for_mut).eq(
                    "mutation_type", "OUT"
                ).execute()
                if out_mut.data:
                    old_qty = float(out_mut.data[0]["quantity"])
                    new_qty = max(0, old_qty - retur_qty)
                    supabase.table("stock_mutations").update({
                        "quantity": new_qty,
                        "notes": f"Disesuaikan: retur {retur_qty} via {retur_data.get('retur_number','')}"
                    }).eq("id", out_mut.data[0]["id"]).execute()
                    adjusted = True

            # 3. Jika mutasi OUT asli tidak ditemukan, buat mutasi IN sebagai fallback
            if not adjusted:
                supabase.table("stock_mutations").insert({
                    "product_id": product_id,
                    "mutation_type": "IN",
                    "quantity": retur_qty,
                    "reference_type": "RETUR",
                    "reference_id": retur_id,
                    "mutation_date": datetime.now().date().isoformat(),
                    "notes": f"Retur {retur_data.get('retur_number','')} disetujui"
                }).execute()

        # Kurangi Invoice terkait Surat Jalan
        do_id = retur_data.get("do_id")
        if do_id:
            do_res = supabase.table("delivery_orders").select("do_number").eq("id", do_id).execute()
            if do_res.data:
                inv_num = f"INV-{do_res.data[0]['do_number']}"
                inv_res = supabase.table("invoices").select("id, total_amount").eq("invoice_number", inv_num).execute()
                if inv_res.data:
                    inv_id = inv_res.data[0]["id"]
                    curr_total = float(inv_res.data[0].get("total_amount") or 0)
                    # Hitung total nilai retur
                    retur_items = retur_data.get("retur_items", [])
                    # Ambil harga per item dari invoice_items atau delivery_order_items
                    do_items_res = supabase.table("delivery_order_items").select("product_id, unit_price").eq("do_id", do_id).execute()
                    price_map = {di["product_id"]: float(di.get("unit_price") or 0) for di in (do_items_res.data or [])}
                    total_retur_value = sum(
                        float(ri.get("quantity") or 0) * price_map.get(ri["product_id"], 0)
                        for ri in retur_items
                    )
                    new_total = max(0, curr_total - total_retur_value)
                    supabase.table("invoices").update({"total_amount": new_total}).eq("id", inv_id).execute()

        supabase.table("retur").update({"status": "Approved"}).eq("id", retur_id).execute()
        return {"status": "success", "message": "Retur disetujui, stok dikembalikan, Invoice dikurangi"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, str(e))

@app.patch("/retur/{retur_id}/reject")
def reject_retur(retur_id: int):
    try:
        supabase.table("retur").update({"status": "Rejected"}).eq("id", retur_id).execute()
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(500, str(e))

# ================================================================
# FASE C: NOTIFICATION CENTER
# ================================================================

@app.get("/notifications")
def get_notifications(role: Optional[str] = None):
    try:
        query = supabase.table("notifications").select("*").order("created_at", desc=True).limit(50)
        if role:
            query = query.eq("role_target", role)
        res = query.execute()
        return res.data
    except Exception as e:
        logger.error(f"Error fetching notifications: {e}")
        return []

@app.patch("/notifications/{notif_id}/read")
def mark_notification_read(notif_id: int):
    try:
        supabase.table("notifications").update({"is_read": True}).eq("id", notif_id).execute()
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(500, str(e))
