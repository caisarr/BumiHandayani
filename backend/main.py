from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from supabase import create_client, Client
import os
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from datetime import date
from fastapi.responses import Response
# Pastikan file reports.py ada di folder backend
from reports import generate_excel_bytes 

# --- 1. SETUP ---
load_dotenv()
url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")

if not url or not key:
    print("Error: File .env belum disetting dengan benar!")

supabase: Client = create_client(url, key)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 2. SCHEMAS (Model Data) ---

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

class JournalLineSchema(BaseModel):
    account_code: str
    debit: float
    credit: float

class ManualJournalSchema(BaseModel):
    transaction_date: str
    description: str
    lines: List[JournalLineSchema]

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

# --- 4. ENDPOINT PRODUK BARU (FIX JURNAL) ---

@app.post("/products")
def create_product(payload: ProductCreateSchema):
    try:
        # A. Simpan Produk
        new_prod = {
            "name": payload.name, "unit": payload.unit, "price": payload.price, 
            "cost_price": payload.cost_price, "stock": payload.stock
        }
        res = supabase.table("products").insert(new_prod).execute()
        product_id = res.data[0]['id']
        
        # B. Jurnal Saldo Awal (Jika stok > 0)
        initial_val = payload.stock * payload.cost_price
        if initial_val > 0:
            je = {"transaction_date": date.today().isoformat(), "description": f"Saldo Awal: {payload.name}", "entry_type": "OPENING", "reference_id": product_id}
            res_j = supabase.table("journal_entries").insert(je).execute()
            jid = res_j.data[0]['id']
            
            lines = [
                {"journal_id": jid, "account_code": "1-1400", "debit_amount": initial_val, "credit_amount": 0},
                {"journal_id": jid, "account_code": "3-1100", "debit_amount": 0, "credit_amount": initial_val}
            ]
            supabase.table("journal_lines").insert(lines).execute()
        return {"status": "success"}
    except Exception as e:
        print(f"Error Product: {e}")
        raise HTTPException(status_code=400, detail=str(e))

# --- 5. ENDPOINT INVOICE / PENJUALAN (FIX SUBTOTAL & DESIMAL) ---

@app.post("/invoices")
def create_invoice(payload: InvoiceCreateSchema):
    try:
        print(f"--- Processing Invoice: {payload.invoice_number} ---")

        # 1. Hitung Total Header
        total_sales = sum(float(i.quantity) * float(i.price) for i in payload.items)
        total_cogs = sum(float(i.quantity) * float(i.cost) for i in payload.items)

        # 2. Simpan Header
        inv_data = {
            "contact_id": int(payload.contact_id),
            "invoice_number": str(payload.invoice_number),
            "transaction_date": payload.transaction_date,
            "total_amount": total_sales,
            "status": "Unpaid"
        }
        res_inv = supabase.table("invoices").insert(inv_data).execute()
        
        if not res_inv.data:
            raise Exception("Gagal membuat Invoice Header. Cek apakah nomor invoice duplikat?")
            
        invoice_id = res_inv.data[0]['id']

        # 3. Simpan Detail & Update Stok
        for item in payload.items:
            qty = float(item.quantity)
            price = float(item.price)
            sub_total = qty * price # HITUNG SUBTOTAL DI SINI AGAR TIDAK NULL

            # Insert Item
            supabase.table("invoice_items").insert({
                "invoice_id": invoice_id,
                "product_id": int(item.product_id),
                "quantity": qty,
                "price": price,
                "subtotal": sub_total # Kirim nilai subtotal
            }).execute()
            
            # Kurangi Stok
            curr = supabase.table("products").select("stock").eq("id", item.product_id).execute()
            if curr.data:
                new_stock = float(curr.data[0]['stock']) - qty
                supabase.table("products").update({"stock": new_stock}).eq("id", item.product_id).execute()

        # 4. Jurnal Otomatis
        je = {"transaction_date": payload.transaction_date, "description": f"Penjualan Inv #{payload.invoice_number}", "entry_type": "SALES", "reference_id": invoice_id}
        res_j = supabase.table("journal_entries").insert(je).execute()
        jid = res_j.data[0]['id']

        lines = [
            {"journal_id": jid, "account_code": "1-1200", "debit_amount": total_sales, "credit_amount": 0},
            {"journal_id": jid, "account_code": "4-1000", "debit_amount": 0, "credit_amount": total_sales},
            {"journal_id": jid, "account_code": "5-1000", "debit_amount": total_cogs, "credit_amount": 0},
            {"journal_id": jid, "account_code": "1-1400", "debit_amount": 0, "credit_amount": total_cogs}
        ]
        supabase.table("journal_lines").insert(lines).execute()

        print("--- Invoice Sukses ---")
        return {"status": "success"}

    except Exception as e:
        print(f"!!! ERROR INVOICE !!!: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Gagal Simpan: {str(e)}")

# --- 6. ENDPOINT PURCHASE / RESTOCK (FIX SUBTOTAL) ---

@app.post("/purchases")
def create_purchase(payload: PurchaseCreateSchema):
    try:
        print(f"--- Processing Purchase: {payload.purchase_number} ---")
        
        total_amount = sum(float(i.quantity) * float(i.cost) for i in payload.items)

        # Header
        purch_data = {
            "contact_id": int(payload.contact_id),
            "purchase_number": str(payload.purchase_number), 
            "transaction_date": payload.transaction_date, 
            "total_amount": total_amount
        }
        res_purch = supabase.table("purchases").insert(purch_data).execute()
        pid = res_purch.data[0]['id']

        # Detail
        for item in payload.items:
            qty = float(item.quantity)
            cost = float(item.cost)
            sub_total = qty * cost # Hitung Subtotal

            supabase.table("purchase_items").insert({
                "purchase_id": pid, "product_id": int(item.product_id), 
                "quantity": qty, "cost": cost, "subtotal": sub_total
            }).execute()
            
            # Tambah Stok & Update HPP
            curr = supabase.table("products").select("stock").eq("id", item.product_id).execute()
            if curr.data:
                new_stock = float(curr.data[0]['stock']) + qty
                supabase.table("products").update({"stock": new_stock, "cost_price": cost}).eq("id", item.product_id).execute()

        # Jurnal
        je = {"transaction_date": payload.transaction_date, "description": f"Restock #{payload.purchase_number}", "entry_type": "PURCHASE", "reference_id": pid}
        jid = supabase.table("journal_entries").insert(je).execute().data[0]['id']
        lines = [
            {"journal_id": jid, "account_code": "1-1400", "debit_amount": total_amount, "credit_amount": 0},
            {"journal_id": jid, "account_code": payload.payment_account, "debit_amount": 0, "credit_amount": total_amount}
        ]
        supabase.table("journal_lines").insert(lines).execute()
        return {"status": "success"}
    except Exception as e:
        print(f"!!! ERROR PURCHASE !!!: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

# --- 7. AUTO NUMBER & REPORTS ---

@app.get("/invoices/next-number")
def get_next_number():
    try:
        res = supabase.table("invoices").select("invoice_number").order("id", desc=True).limit(1).execute()
        if not res.data: return {"next_number": "INV/2025/001"}
        parts = res.data[0]['invoice_number'].split('/')
        if len(parts) == 3 and parts[2].isdigit(): return {"next_number": f"INV/2025/{int(parts[2])+1:03d}"}
        return {"next_number": "INV/2025/001"}
    except: return {"next_number": "INV/2025/001"}

# --- TAMBAHAN BARU: AUTO NUMBER PEMBELIAN ---
@app.get("/purchases/next-number")
def get_next_purchase_number():
    try:
        res = supabase.table("purchases").select("purchase_number").order("id", desc=True).limit(1).execute()
        if not res.data: return {"next_number": "PUR/2025/001"}
        parts = res.data[0]['purchase_number'].split('/')
        if len(parts) == 3 and parts[2].isdigit(): 
            return {"next_number": f"PUR/2025/{int(parts[2])+1:03d}"}
        return {"next_number": "PUR/2025/001"}
    except: return {"next_number": "PUR/2025/001"}

@app.get("/reports/download")
def download_excel(start_date: str, end_date: str):
    try:
        excel_file = generate_excel_bytes(start_date, end_date)
        headers = {'Content-Disposition': f'attachment; filename="Laporan.xlsx"'}
        return Response(content=excel_file, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", headers=headers)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))