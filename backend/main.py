from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional
from supabase import create_client, Client
import os
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from datetime import date
from fastapi.responses import Response
from decimal import Decimal
import logging

# --- 1. SETUP & CONFIG ---
load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")
allowed_origins = os.environ.get("ALLOWED_ORIGINS", "*").split(",")

if not url or not key:
    raise ValueError("Error: File .env belum disetting dengan benar!")

supabase: Client = create_client(url, key)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 2. SCHEMAS ---

class InvoiceItemSchema(BaseModel):
    product_id: int
    quantity: float
    price: float
    cost: float

class InvoiceCreateSchema(BaseModel):
    contact_id: int
    invoice_number: str
    transaction_date: str
    items: List[InvoiceItemSchema]

class PurchaseItemSchema(BaseModel):
    product_id: int
    quantity: float
    cost: float

class PurchaseCreateSchema(BaseModel):
    contact_id: int
    purchase_number: str
    transaction_date: str
    payment_account: str
    items: List[PurchaseItemSchema]

class ProductCreateSchema(BaseModel):
    name: str
    unit: str
    price: float
    cost_price: float
    stock: float

class PaymentSchema(BaseModel):
    payment_date: str
    payment_account: str
    description: Optional[str] = "Pelunasan Invoice"

# --- 3. HELPER FUNCTIONS (Logic Transaksi) ---

def rollback_invoice(invoice_id: int):
    """Menghapus invoice jika terjadi error di tengah proses penyimpanan."""
    try:
        supabase.table("invoices").delete().eq("id", invoice_id).execute()
        logger.warning(f"ROLLBACK SUCCESS: Invoice ID {invoice_id} dihapus.")
    except Exception as e:
        logger.error(f"ROLLBACK FAILED: {e}")

# --- 4. ENDPOINTS ---

@app.get("/products")
def get_products():
    return supabase.table("products").select("*").order("name").execute().data

@app.get("/contacts")
def get_contacts():
    return supabase.table("contacts").select("*").order("name").execute().data

@app.get("/invoices")
def get_invoices_list(page: int = 1, limit: int = 20):
    # Pagination Logic
    start = (page - 1) * limit
    end = start + limit - 1
    return supabase.table("invoices").select("*, contacts(name)")\
        .order("transaction_date", desc=True)\
        .range(start, end).execute().data

@app.post("/products")
def create_product(payload: ProductCreateSchema):
    try:
        new_prod = {
            "name": payload.name, "unit": payload.unit, "price": payload.price, 
            "cost_price": payload.cost_price, "stock": payload.stock
        }
        res = supabase.table("products").insert(new_prod).execute()
        
        # Jurnal Saldo Awal jika ada stok
        initial_val = Decimal(str(payload.stock)) * Decimal(str(payload.cost_price))
        if initial_val > 0 and res.data:
            product_id = res.data[0]['id']
            je = {
                "transaction_date": date.today().isoformat(), 
                "description": f"Saldo Awal: {payload.name}", 
                "entry_type": "OPENING", 
                "reference_id": product_id
            }
            res_j = supabase.table("journal_entries").insert(je).execute()
            jid = res_j.data[0]['id']
            
            val_float = float(initial_val)
            lines = [
                {"journal_id": jid, "account_code": "1-1400", "debit_amount": val_float, "credit_amount": 0},
                {"journal_id": jid, "account_code": "3-1100", "debit_amount": 0, "credit_amount": val_float}
            ]
            supabase.table("journal_lines").insert(lines).execute()
            
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- ENDPOINT CRITICAL: INVOICE ---
@app.post("/invoices")
def create_invoice(payload: InvoiceCreateSchema):
    invoice_id = None
    try:
        logger.info(f"Processing Invoice: {payload.invoice_number}")

        # 1. VALIDASI STOK (Pre-check)
        # Ambil data stok terbaru dari DB untuk semua item
        product_ids = [item.product_id for item in payload.items]
        if not product_ids:
            raise HTTPException(status_code=400, detail="Item kosong")

        db_products = supabase.table("products").select("id, stock, name, cost_price").in_("id", product_ids).execute().data
        product_map = {p['id']: p for p in db_products}

        total_sales_dec = Decimal('0')
        total_cogs_dec = Decimal('0')
        checked_items = []

        for item in payload.items:
            if item.product_id not in product_map:
                raise HTTPException(status_code=404, detail=f"Produk ID {item.product_id} tidak ditemukan")
            
            prod_data = product_map[item.product_id]
            current_stock = Decimal(str(prod_data['stock']))
            qty_needed = Decimal(str(item.quantity))

            if current_stock < qty_needed:
                raise HTTPException(status_code=400, detail=f"Stok '{prod_data['name']}' tidak cukup! Sisa: {current_stock}")
            
            # Hitung total sekalian
            cost_price = Decimal(str(prod_data['cost_price'])) # Gunakan cost dari DB agar akurat
            total_sales_dec += qty_needed * Decimal(str(item.price))
            total_cogs_dec += qty_needed * cost_price
            
            checked_items.append({
                "prod": prod_data,
                "qty": qty_needed,
                "price": Decimal(str(item.price)),
                "cost": cost_price
            })

        # 2. SIMPAN HEADER (Start Transaction Logic)
        inv_data = {
            "contact_id": payload.contact_id,
            "invoice_number": payload.invoice_number,
            "transaction_date": payload.transaction_date,
            "total_amount": float(total_sales_dec),
            "status": "Unpaid"
        }
        res_inv = supabase.table("invoices").insert(inv_data).execute()
        invoice_id = res_inv.data[0]['id']

        # 3. SIMPAN ITEMS & UPDATE STOK
        items_payload = []
        for item in checked_items:
            subtotal = item['qty'] * item['price']
            items_payload.append({
                "invoice_id": invoice_id,
                "product_id": item['prod']['id'],
                "quantity": float(item['qty']),
                "price": float(item['price']),
                "subtotal": float(subtotal)
            })
            
            # Update stok per item
            new_stock = float(Decimal(str(item['prod']['stock'])) - item['qty'])
            supabase.table("products").update({"stock": new_stock}).eq("id", item['prod']['id']).execute()

        # Insert Bulk Items
        supabase.table("invoice_items").insert(items_payload).execute()

        # 4. JURNAL OTOMATIS
        je = {
            "transaction_date": payload.transaction_date, 
            "description": f"Penjualan Inv #{payload.invoice_number}", 
            "entry_type": "SALES", 
            "reference_id": invoice_id
        }
        res_j = supabase.table("journal_entries").insert(je).execute()
        jid = res_j.data[0]['id']

        sales_float = float(total_sales_dec)
        cogs_float = float(total_cogs_dec)

        lines = [
            {"journal_id": jid, "account_code": "1-1200", "debit_amount": sales_float, "credit_amount": 0}, # Piutang
            {"journal_id": jid, "account_code": "4-1000", "debit_amount": 0, "credit_amount": sales_float}, # Pendapatan
            {"journal_id": jid, "account_code": "5-1000", "debit_amount": cogs_float, "credit_amount": 0}, # HPP
            {"journal_id": jid, "account_code": "1-1400", "debit_amount": 0, "credit_amount": cogs_float}  # Persediaan
        ]
        supabase.table("journal_lines").insert(lines).execute()

        return {
            "status": "success", 
            "invoice_id": invoice_id, 
            "invoice_number": payload.invoice_number
        }

    except HTTPException as he:
        # Jika error HTTP (misal stok kurang), tidak perlu rollback karena belum insert invoice
        raise he
    except Exception as e:
        # Jika error Database/System SETELAH invoice dibuat, lakukan ROLLBACK
        logger.error(f"CRITICAL ERROR INVOICE: {str(e)}")
        if invoice_id:
            rollback_invoice(invoice_id)
        raise HTTPException(status_code=500, detail=f"Transaksi Gagal & Dibatalkan: {str(e)}")

@app.get("/invoices/next-number")
def get_next_number():
    try:
        res = supabase.table("invoices").select("invoice_number").order("id", desc=True).limit(1).execute()
        if not res.data: return {"next_number": "INV/2025/001"}
        parts = res.data[0]['invoice_number'].split('/')
        if len(parts) == 3 and parts[2].isdigit(): 
            return {"next_number": f"INV/2025/{int(parts[2])+1:03d}"}
        return {"next_number": "INV/2025/001"}
    except: return {"next_number": "INV/2025/001"}

# (Sisa endpoint Purchase, Payment, Reports sesuaikan polanya seperti create_invoice di atas)