from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from supabase import create_client, Client
import os
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from datetime import date
from fastapi.responses import Response
from decimal import Decimal
from reports import generate_excel_bytes 
import logging

# --- 1. SETUP & CONFIG ---
load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")
allowed_origins = os.environ.get("ALLOWED_ORIGINS", "*").split(",")

# KONFIGURASI AKUN AKUNTANSI (Sesuaikan jika perlu)
ACC_SALES = "4-1000"      # Pendapatan Penjualan
ACC_AR = "1-1200"         # Piutang Usaha
ACC_COGS = "5-1000"       # Harga Pokok Penjualan
ACC_INVENTORY = "1-1400"  # Persediaan Barang

if not url or not key:
    print("Error: File .env belum disetting dengan benar!")

supabase: Client = create_client(url, key)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 2. SCHEMAS (DATA MODELS) ---

class InvoiceItemSchema(BaseModel):
    product_id: int
    quantity: float
    price: float
    cost: float = 0 # Optional di frontend, default 0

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

# --- 3. ENDPOINTS MASTER DATA ---

@app.get("/products")
def get_products():
    return supabase.table("products").select("*").order("name").execute().data

@app.get("/contacts")
def get_contacts():
    return supabase.table("contacts").select("*").order("name").execute().data

@app.get("/suppliers")
def get_suppliers():
    return supabase.table("contacts").select("*").eq("type", "Supplier").execute().data

@app.get("/accounts")
def get_accounts():
    return supabase.table("chart_of_accounts").select("*").order("account_code").execute().data

@app.get("/dashboard/stats")
def get_dashboard_stats():
    try:
        today_str = date.today().isoformat()
        products = supabase.table("products").select("id, name, stock").execute().data
        low_stock = [p for p in products if p['stock'] <= 5]
        
        invoices = supabase.table("invoices").select("total_amount, status, transaction_date").execute().data
        omzet_today = sum(inv['total_amount'] for inv in invoices if inv['transaction_date'] == today_str)
        unpaid_total = sum(inv['total_amount'] for inv in invoices if inv['status'] == 'Unpaid')
        
        return {
            "total_products": len(products),
            "low_stock_items": low_stock,
            "omzet_today": omzet_today,
            "unpaid_total": unpaid_total
        }
    except Exception as e:
        logger.error(f"Dashboard Error: {e}")
        raise HTTPException(status_code=500, detail="Gagal memuat statistik dashboard")

# --- 4. TRANSAKSI: CREATE PRODUCT ---

@app.post("/products")
def create_product(payload: ProductCreateSchema):
    try:
        new_prod = {
            "name": payload.name, "unit": payload.unit, "price": payload.price, 
            "cost_price": payload.cost_price, "stock": payload.stock
        }
        res = supabase.table("products").insert(new_prod).execute()
        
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
                {"journal_id": jid, "account_code": ACC_INVENTORY, "debit_amount": val_float, "credit_amount": 0},
                {"journal_id": jid, "account_code": "3-1100", "debit_amount": 0, "credit_amount": val_float} # Ekuitas Saldo Awal
            ]
            supabase.table("journal_lines").insert(lines).execute()
            
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- 5. TRANSAKSI: INVOICE (FIXED & ATOMIC) ---

@app.post("/invoices")
def create_invoice(payload: InvoiceCreateSchema):
    """
    Menggunakan Stored Procedure (RPC) untuk menjamin atomicity.
    Mencegah stok minus dan memastikan jurnal terbentuk sempurna.
    """
    try:
        # Validasi awal
        if not payload.items:
            raise HTTPException(status_code=400, detail="Item kosong")

        # Persiapkan data untuk dikirim ke PostgreSQL Function
        items_json = [
            {
                "product_id": item.product_id,
                "quantity": float(item.quantity),
                "price": float(item.price) 
            } 
            for item in payload.items
        ]

        # Panggil RPC 'create_invoice_transaction'
        response = supabase.rpc("create_invoice_transaction", {
            "p_contact_id": payload.contact_id,
            "p_invoice_number": payload.invoice_number,
            "p_transaction_date": payload.transaction_date,
            "p_items": items_json,
            "p_account_sales": ACC_SALES,
            "p_account_ar": ACC_AR,
            "p_account_cogs": ACC_COGS,
            "p_account_inv": ACC_INVENTORY
        }).execute()

        return {"status": "success", "invoice_id": response.data}

    except Exception as e:
        # Bersihkan pesan error dari Postgrest
        error_msg = str(e)
        if "Stok tidak cukup" in error_msg:
            # Ambil pesan spesifik dari exception SQL
            detail = error_msg.split("message='")[1].split("'")[0] if "message='" in error_msg else error_msg
            raise HTTPException(status_code=400, detail=detail)
        
        logger.error(f"Invoice Create Error: {error_msg}")
        raise HTTPException(status_code=500, detail=f"Transaksi Gagal: {error_msg}")

@app.put("/invoices/{invoice_id}")
def update_invoice(invoice_id: int, payload: InvoiceCreateSchema):
    # PERINGATAN: Update invoice manual berisiko.
    # Idealnya menggunakan RPC 'update_invoice_transaction' yang serupa dengan create.
    # Untuk saat ini, kita gunakan logika lama namun dengan validasi lebih ketat.
    try:
        # 1. Restore Stok Lama
        old_items = supabase.table("invoice_items").select("*").eq("invoice_id", invoice_id).execute().data
        if not old_items: raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")

        for old in old_items:
            curr = supabase.table("products").select("stock").eq("id", old['product_id']).single().execute()
            if curr.data:
                restored = float(Decimal(str(curr.data['stock'])) + Decimal(str(old['quantity'])))
                supabase.table("products").update({"stock": restored}).eq("id", old['product_id']).execute()

        # 2. Hapus Jurnal & Item Lama
        old_journals = supabase.table("journal_entries").select("id").eq("reference_id", invoice_id).eq("entry_type", "SALES").execute().data
        for j in old_journals:
            supabase.table("journal_lines").delete().eq("journal_id", j['id']).execute()
            supabase.table("journal_entries").delete().eq("id", j['id']).execute()
        supabase.table("invoice_items").delete().eq("invoice_id", invoice_id).execute()

        # 3. Hapus Invoice Header Sementara (untuk trigger flow baru)
        # Note: Kita gunakan create_invoice logic ulang tapi kita butuh ID yang sama.
        # Karena sulit menggunakan ID sama via create, kita update header yang ada.
        
        # Update Header
        total_estimate = sum(item.quantity * item.price for item in payload.items)
        supabase.table("invoices").update({
            "contact_id": payload.contact_id, 
            "transaction_date": payload.transaction_date,
            "total_amount": total_estimate
        }).eq("id", invoice_id).execute()

        # Insert Items Baru & Potong Stok (Manual Loop - Hati-hati Race Condition di sini)
        # TODO: Refactor ke RPC di masa depan
        total_cogs = 0
        total_sales = 0
        
        items_payload = []
        for item in payload.items:
            prod = supabase.table("products").select("*").eq("id", item.product_id).single().execute().data
            if not prod: continue
            
            qty = item.quantity
            current_stock = prod['stock']
            
            if current_stock < qty:
                 raise HTTPException(status_code=400, detail=f"Stok {prod['name']} kurang saat update.")

            new_stock = current_stock - qty
            supabase.table("products").update({"stock": new_stock}).eq("id", item.product_id).execute()
            
            subtotal = qty * item.price
            total_sales += subtotal
            total_cogs += (qty * prod['cost_price'])
            
            items_payload.append({
                "invoice_id": invoice_id,
                "product_id": item.product_id,
                "product_name_snapshot": prod['name'],
                "product_unit_snapshot": prod['unit'],
                "price_snapshot": item.price,
                "quantity": qty,
                "price": item.price,
                "subtotal": subtotal
            })
            
        supabase.table("invoice_items").insert(items_payload).execute()
        
        # Update Total Real
        supabase.table("invoices").update({"total_amount": total_sales}).eq("id", invoice_id).execute()

        # Buat Jurnal Baru
        je = {"transaction_date": payload.transaction_date, "description": f"Revisi Inv #{payload.invoice_number}", "entry_type": "SALES", "reference_id": invoice_id}
        res_j = supabase.table("journal_entries").insert(je).execute()
        jid = res_j.data[0]['id']

        lines = [
            {"journal_id": jid, "account_code": ACC_AR, "debit_amount": total_sales, "credit_amount": 0},
            {"journal_id": jid, "account_code": ACC_SALES, "debit_amount": 0, "credit_amount": total_sales},
            {"journal_id": jid, "account_code": ACC_COGS, "debit_amount": total_cogs, "credit_amount": 0},
            {"journal_id": jid, "account_code": ACC_INVENTORY, "debit_amount": 0, "credit_amount": total_cogs}
        ]
        supabase.table("journal_lines").insert(lines).execute()
        
        return {"status": "success", "message": "Invoice berhasil dikoreksi"}

    except Exception as e:
        logger.error(f"Update Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# --- 6. TRANSAKSI: PURCHASE ---

@app.post("/purchases")
def create_purchase(payload: PurchaseCreateSchema):
    # Transaksi pembelian juga idealnya pakai RPC, tapi flow ini lebih jarang race condition
    # dibanding penjualan. Kita pertahankan logika Python tapi dirapikan.
    try:
        total_amount_dec = sum(Decimal(str(i.quantity)) * Decimal(str(i.cost)) for i in payload.items)
        
        res_purch = supabase.table("purchases").insert({
            "contact_id": int(payload.contact_id), 
            "purchase_number": str(payload.purchase_number), 
            "transaction_date": payload.transaction_date, 
            "total_amount": float(total_amount_dec)
        }).execute()
        
        if not res_purch.data:
            raise Exception("Gagal membuat header purchase")
            
        pid = res_purch.data[0]['id']

        for item in payload.items:
            qty_dec, cost_dec = Decimal(str(item.quantity)), Decimal(str(item.cost))
            
            supabase.table("purchase_items").insert({
                "purchase_id": pid, 
                "product_id": int(item.product_id), 
                "quantity": float(qty_dec), 
                "cost": float(cost_dec), 
                "subtotal": float(qty_dec * cost_dec)
            }).execute()
            
            # Update Harga Beli Terakhir & Tambah Stok
            curr = supabase.table("products").select("stock").eq("id", item.product_id).single().execute()
            if curr.data:
                new_stock = Decimal(str(curr.data['stock'])) + qty_dec
                supabase.table("products").update({
                    "stock": float(new_stock), 
                    "cost_price": float(cost_dec)
                }).eq("id", item.product_id).execute()

        # Jurnal Pembelian
        je = {"transaction_date": payload.transaction_date, "description": f"Restock #{payload.purchase_number}", "entry_type": "PURCHASE", "reference_id": pid}
        res_j = supabase.table("journal_entries").insert(je).execute()
        jid = res_j.data[0]['id']
        
        total_float = float(total_amount_dec)
        supabase.table("journal_lines").insert([
            {"journal_id": jid, "account_code": ACC_INVENTORY, "debit_amount": total_float, "credit_amount": 0},
            {"journal_id": jid, "account_code": payload.payment_account, "debit_amount": 0, "credit_amount": total_float}
        ]).execute()
        
        return {"status": "success"}
    except Exception as e: 
        logger.error(f"Purchase Error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

# --- 7. VIEW & UTILS ---

@app.get("/invoices")
def get_invoices_list(page: int = 1, limit: int = 20):
    start, end = (page - 1) * limit, (page - 1) * limit + limit - 1
    try: return supabase.table("invoices").select("*, contacts(name)").order("transaction_date", desc=True).range(start, end).execute().data
    except: return []

@app.get("/invoices/{invoice_id}/detail")
def get_invoice_detail(invoice_id: int):
    try:
        header = supabase.table("invoices").select("*, contacts(name, address)").eq("id", invoice_id).single().execute()
        items = supabase.table("invoice_items").select("*, products(name, unit)").eq("invoice_id", invoice_id).execute()
        return {"header": header.data, "items": items.data}
    except: raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")

@app.get("/purchases")
def get_purchases_list():
    try: return supabase.table("purchases").select("*, contacts(name)").order("transaction_date", desc=True).execute().data
    except: return []

@app.get("/invoices/next-number")
def get_next_invoice_number():
    try:
        res = supabase.table("invoices").select("invoice_number").order("id", desc=True).limit(1).execute()
        if not res.data: return {"next_number": "INV/2025/001"}
        parts = res.data[0]['invoice_number'].split('/')
        if len(parts) == 3 and parts[2].isdigit(): return {"next_number": f"INV/2025/{int(parts[2])+1:03d}"}
        return {"next_number": "INV/2025/001"}
    except: return {"next_number": "INV/2025/001"}

@app.get("/purchases/next-number")
def get_next_purchase_number():
    try:
        res = supabase.table("purchases").select("purchase_number").order("id", desc=True).limit(1).execute()
        if not res.data: return {"next_number": "PUR/2025/001"}
        parts = res.data[0]['purchase_number'].split('/')
        if len(parts) == 3 and parts[2].isdigit(): return {"next_number": f"PUR/2025/{int(parts[2])+1:03d}"}
        return {"next_number": "PUR/2025/001"}
    except: return {"next_number": "PUR/2025/001"}

@app.post("/invoices/{invoice_id}/pay")
def pay_invoice(invoice_id: int, payload: PaymentSchema):
    try:
        inv_res = supabase.table("invoices").select("*").eq("id", invoice_id).single().execute()
        if not inv_res.data: raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")
        if inv_res.data['status'] == 'Paid': raise HTTPException(status_code=400, detail="Sudah lunas!")

        total = float(inv_res.data['total_amount'])
        je = {"transaction_date": payload.payment_date, "description": f"Pelunasan Inv #{inv_res.data['invoice_number']}", "entry_type": "PAYMENT", "reference_id": invoice_id}
        res_j = supabase.table("journal_entries").insert(je).execute()
        jid = res_j.data[0]['id']
        
        supabase.table("journal_lines").insert([
            {"journal_id": jid, "account_code": payload.payment_account, "debit_amount": total, "credit_amount": 0},
            {"journal_id": jid, "account_code": ACC_AR, "debit_amount": 0, "credit_amount": total} # Kredit ke Piutang
        ]).execute()
        
        supabase.table("invoices").update({"status": "Paid"}).eq("id", invoice_id).execute()
        return {"status": "success"}
    except Exception as e: raise HTTPException(status_code=500, detail=str(e))

@app.get("/reports/download")
def download_excel(start_date: str, end_date: str):
    try:
        excel_file = generate_excel_bytes(start_date, end_date)
        return Response(content=excel_file, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", headers={'Content-Disposition': 'attachment; filename="Laporan.xlsx"'})
    except Exception as e: raise HTTPException(status_code=500, detail=str(e))