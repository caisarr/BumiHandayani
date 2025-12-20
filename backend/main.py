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

# --- 3. HELPER FUNCTIONS ---

def rollback_invoice(invoice_id: int):
    try:
        supabase.table("invoices").delete().eq("id", invoice_id).execute()
        logger.warning(f"ROLLBACK SUCCESS: Invoice ID {invoice_id} dihapus.")
    except Exception as e:
        logger.error(f"ROLLBACK FAILED: {e}")

# --- 4. ENDPOINTS MASTER DATA ---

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

# --- 5. TRANSAKSI: CREATE PRODUCT ---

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
                {"journal_id": jid, "account_code": "1-1400", "debit_amount": val_float, "credit_amount": 0},
                {"journal_id": jid, "account_code": "3-1100", "debit_amount": 0, "credit_amount": val_float}
            ]
            supabase.table("journal_lines").insert(lines).execute()
            
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- 6. TRANSAKSI: INVOICE (CREATE & UPDATE) ---

@app.post("/invoices")
def create_invoice(payload: InvoiceCreateSchema):
    invoice_id = None
    try:
        # 1. Validasi & Persiapan Data (SNAPSHOT)
        product_ids = [item.product_id for item in payload.items]
        if not product_ids: raise HTTPException(status_code=400, detail="Item kosong")

        db_products = supabase.table("products").select("id, stock, name, unit, cost_price").in_("id", product_ids).execute().data
        product_map = {p['id']: p for p in db_products}

        total_sales_dec = Decimal('0')
        total_cogs_dec = Decimal('0')
        prepared_items = []

        for item in payload.items:
            if item.product_id not in product_map:
                raise HTTPException(status_code=404, detail=f"Produk ID {item.product_id} tidak valid")
            
            prod_data = product_map[item.product_id]
            current_stock = Decimal(str(prod_data['stock']))
            qty_needed = Decimal(str(item.quantity))

            if current_stock < qty_needed:
                raise HTTPException(status_code=400, detail=f"Stok '{prod_data['name']}' kurang. Sisa: {current_stock}")
            
            cost_price = Decimal(str(prod_data['cost_price']))
            price = Decimal(str(item.price))
            total_sales_dec += qty_needed * price
            total_cogs_dec += qty_needed * cost_price
            
            prepared_items.append({
                "prod_id": prod_data['id'],
                "name_snapshot": prod_data['name'],
                "unit_snapshot": prod_data['unit'],
                "qty": float(qty_needed),
                "price": float(price),
                "subtotal": float(qty_needed * price)
            })

        # 2. Simpan Header
        inv_data = {
            "contact_id": payload.contact_id,
            "invoice_number": payload.invoice_number,
            "transaction_date": payload.transaction_date,
            "total_amount": float(total_sales_dec),
            "status": "Unpaid"
        }
        res_inv = supabase.table("invoices").insert(inv_data).execute()
        invoice_id = res_inv.data[0]['id']

        # 3. Simpan Detail (Snapshot) & Update Stok
        items_payload = []
        for item in prepared_items:
            items_payload.append({
                "invoice_id": invoice_id,
                "product_id": item['prod_id'],
                "product_name_snapshot": item['name_snapshot'],
                "product_unit_snapshot": item['unit_snapshot'],
                "price_snapshot": item['price'],
                "quantity": item['qty'],
                "price": item['price'],
                "subtotal": item['subtotal']
            })
            current_stock_db = Decimal(str(product_map[item['prod_id']]['stock']))
            new_stock = float(current_stock_db - Decimal(str(item['qty'])))
            supabase.table("products").update({"stock": new_stock}).eq("id", item['prod_id']).execute()

        supabase.table("invoice_items").insert(items_payload).execute()

        # 4. Jurnal Otomatis
        je = {"transaction_date": payload.transaction_date, "description": f"Penjualan Inv #{payload.invoice_number}", "entry_type": "SALES", "reference_id": invoice_id}
        res_j = supabase.table("journal_entries").insert(je).execute()
        jid = res_j.data[0]['id']

        sales_float = float(total_sales_dec)
        cogs_float = float(total_cogs_dec)
        lines = [
            {"journal_id": jid, "account_code": "1-1200", "debit_amount": sales_float, "credit_amount": 0},
            {"journal_id": jid, "account_code": "4-1000", "debit_amount": 0, "credit_amount": sales_float},
            {"journal_id": jid, "account_code": "5-1000", "debit_amount": cogs_float, "credit_amount": 0},
            {"journal_id": jid, "account_code": "1-1400", "debit_amount": 0, "credit_amount": cogs_float}
        ]
        supabase.table("journal_lines").insert(lines).execute()

        return {"status": "success", "invoice_id": invoice_id}

    except HTTPException as he: raise he
    except Exception as e:
        if invoice_id: rollback_invoice(invoice_id)
        raise HTTPException(status_code=500, detail=f"Transaksi Gagal: {str(e)}")

@app.put("/invoices/{invoice_id}")
def update_invoice(invoice_id: int, payload: InvoiceCreateSchema):
    try:
        # A. Restore Stok Lama
        old_items = supabase.table("invoice_items").select("*").eq("invoice_id", invoice_id).execute().data
        if not old_items: raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")

        for old in old_items:
            curr = supabase.table("products").select("stock").eq("id", old['product_id']).single().execute()
            if curr.data:
                restored = float(Decimal(str(curr.data['stock'])) + Decimal(str(old['quantity'])))
                supabase.table("products").update({"stock": restored}).eq("id", old['product_id']).execute()

        # B. Hapus Jurnal & Item Lama
        old_journals = supabase.table("journal_entries").select("id").eq("reference_id", invoice_id).eq("entry_type", "SALES").execute().data
        for j in old_journals:
            supabase.table("journal_lines").delete().eq("journal_id", j['id']).execute()
            supabase.table("journal_entries").delete().eq("id", j['id']).execute()
        supabase.table("invoice_items").delete().eq("invoice_id", invoice_id).execute()

        # C. Proses Ulang (Copy Logic Create Invoice)
        product_ids = [item.product_id for item in payload.items]
        db_products = supabase.table("products").select("id, stock, name, unit, cost_price").in_("id", product_ids).execute().data
        product_map = {p['id']: p for p in db_products}

        total_sales_dec = Decimal('0')
        total_cogs_dec = Decimal('0')
        prepared_items = []

        for item in payload.items:
            prod_data = product_map[item.product_id]
            current_stock = Decimal(str(prod_data['stock']))
            qty_needed = Decimal(str(item.quantity))
            
            if current_stock < qty_needed:
                raise HTTPException(status_code=400, detail=f"Stok '{prod_data['name']}' kurang (setelah revisi). Sisa: {current_stock}")
            
            cost_price = Decimal(str(prod_data['cost_price']))
            price = Decimal(str(item.price))
            total_sales_dec += qty_needed * price
            total_cogs_dec += qty_needed * cost_price
            
            prepared_items.append({
                "prod_id": prod_data['id'],
                "name_snapshot": prod_data['name'],
                "unit_snapshot": prod_data['unit'],
                "qty": float(qty_needed),
                "price": float(price),
                "subtotal": float(qty_needed * price)
            })

        # Update Header
        supabase.table("invoices").update({
            "contact_id": payload.contact_id, "transaction_date": payload.transaction_date, "total_amount": float(total_sales_dec)
        }).eq("id", invoice_id).execute()

        # Insert Items Baru & Potong Stok Baru
        items_payload = []
        for item in prepared_items:
            items_payload.append({
                "invoice_id": invoice_id, "product_id": item['prod_id'],
                "product_name_snapshot": item['name_snapshot'], "product_unit_snapshot": item['unit_snapshot'], "price_snapshot": item['price'],
                "quantity": item['qty'], "price": item['price'], "subtotal": item['subtotal']
            })
            current_stock_db = Decimal(str(product_map[item['prod_id']]['stock']))
            new_stock = float(current_stock_db - Decimal(str(item['qty'])))
            supabase.table("products").update({"stock": new_stock}).eq("id", item['prod_id']).execute()

        supabase.table("invoice_items").insert(items_payload).execute()

        # Buat Jurnal Baru
        je = {"transaction_date": payload.transaction_date, "description": f"Revisi Inv #{payload.invoice_number}", "entry_type": "SALES", "reference_id": invoice_id}
        res_j = supabase.table("journal_entries").insert(je).execute()
        jid = res_j.data[0]['id']

        sales_float, cogs_float = float(total_sales_dec), float(total_cogs_dec)
        lines = [
            {"journal_id": jid, "account_code": "1-1200", "debit_amount": sales_float, "credit_amount": 0},
            {"journal_id": jid, "account_code": "4-1000", "debit_amount": 0, "credit_amount": sales_float},
            {"journal_id": jid, "account_code": "5-1000", "debit_amount": cogs_float, "credit_amount": 0},
            {"journal_id": jid, "account_code": "1-1400", "debit_amount": 0, "credit_amount": cogs_float}
        ]
        supabase.table("journal_lines").insert(lines).execute()
        return {"status": "success", "message": "Invoice berhasil dikoreksi"}

    except Exception as e:
        logger.error(f"Update Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# --- 7. TRANSAKSI: PURCHASE ---

@app.post("/purchases")
def create_purchase(payload: PurchaseCreateSchema):
    try:
        total_amount_dec = sum(Decimal(str(i.quantity)) * Decimal(str(i.cost)) for i in payload.items)
        res_purch = supabase.table("purchases").insert({
            "contact_id": int(payload.contact_id), "purchase_number": str(payload.purchase_number), 
            "transaction_date": payload.transaction_date, "total_amount": float(total_amount_dec)
        }).execute()
        pid = res_purch.data[0]['id']

        for item in payload.items:
            qty_dec, cost_dec = Decimal(str(item.quantity)), Decimal(str(item.cost))
            supabase.table("purchase_items").insert({
                "purchase_id": pid, "product_id": int(item.product_id), "quantity": float(qty_dec), "cost": float(cost_dec), "subtotal": float(qty_dec * cost_dec)
            }).execute()
            
            curr = supabase.table("products").select("stock").eq("id", item.product_id).single().execute()
            new_stock = Decimal(str(curr.data['stock'])) + qty_dec
            supabase.table("products").update({"stock": float(new_stock), "cost_price": float(cost_dec)}).eq("id", item.product_id).execute()

        je = {"transaction_date": payload.transaction_date, "description": f"Restock #{payload.purchase_number}", "entry_type": "PURCHASE", "reference_id": pid}
        jid = supabase.table("journal_entries").insert(je).execute().data[0]['id']
        total_float = float(total_amount_dec)
        supabase.table("journal_lines").insert([
            {"journal_id": jid, "account_code": "1-1400", "debit_amount": total_float, "credit_amount": 0},
            {"journal_id": jid, "account_code": payload.payment_account, "debit_amount": 0, "credit_amount": total_float}
        ]).execute()
        return {"status": "success"}
    except Exception as e: raise HTTPException(status_code=400, detail=str(e))

# --- 8. VIEW & UTILS ---

@app.get("/invoices")
def get_invoices_list(page: int = 1, limit: int = 20):
    start, end = (page - 1) * limit, (page - 1) * limit + limit - 1
    try: return supabase.table("invoices").select("*, contacts(name)").order("transaction_date", desc=True).range(start, end).execute().data
    except: return supabase.table("invoices").select("*").order("transaction_date", desc=True).range(start, end).execute().data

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
    except: return supabase.table("purchases").select("*").order("transaction_date", desc=True).execute().data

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
        jid = supabase.table("journal_entries").insert(je).execute().data[0]['id']
        supabase.table("journal_lines").insert([
            {"journal_id": jid, "account_code": payload.payment_account, "debit_amount": total, "credit_amount": 0},
            {"journal_id": jid, "account_code": "1-1200", "debit_amount": 0, "credit_amount": total}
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