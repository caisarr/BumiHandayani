from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from supabase import create_client, Client
import os
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from datetime import date
from fastapi.responses import Response
from decimal import Decimal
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

# --- 4. ENDPOINT PRODUK BARU ---

@app.post("/products")
def create_product(payload: ProductCreateSchema):
    try:
        new_prod = {
            "name": payload.name, "unit": payload.unit, "price": payload.price, 
            "cost_price": payload.cost_price, "stock": payload.stock
        }
        res = supabase.table("products").insert(new_prod).execute()
        product_id = res.data[0]['id']
        
        # Jurnal Saldo Awal (Decimal)
        initial_val = Decimal(str(payload.stock)) * Decimal(str(payload.cost_price))
        if initial_val > 0:
            je = {"transaction_date": date.today().isoformat(), "description": f"Saldo Awal: {payload.name}", "entry_type": "OPENING", "reference_id": product_id}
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

# --- 5. ENDPOINT INVOICE (DENGAN FIX RETURN ID) ---

@app.post("/invoices")
def create_invoice(payload: InvoiceCreateSchema):
    try:
        print(f"--- Processing Invoice: {payload.invoice_number} ---")

        # A. VALIDASI STOK
        for item in payload.items:
            curr = supabase.table("products").select("stock, name").eq("id", item.product_id).single().execute()
            if not curr.data:
                raise HTTPException(status_code=404, detail=f"Produk ID {item.product_id} tidak ditemukan")
            
            current_stock = Decimal(str(curr.data['stock']))
            qty_needed = Decimal(str(item.quantity))

            if current_stock < qty_needed:
                raise HTTPException(status_code=400, detail=f"Stok '{curr.data['name']}' tidak cukup! Sisa: {current_stock}, Diminta: {qty_needed}")

        # B. Hitung Total (Decimal)
        total_sales_dec = sum(Decimal(str(i.quantity)) * Decimal(str(i.price)) for i in payload.items)
        total_cogs_dec = sum(Decimal(str(i.quantity)) * Decimal(str(i.cost)) for i in payload.items)

        # C. Simpan Header
        inv_data = {
            "contact_id": int(payload.contact_id),
            "invoice_number": str(payload.invoice_number),
            "transaction_date": payload.transaction_date,
            "total_amount": float(total_sales_dec),
            "status": "Unpaid"
        }
        res_inv = supabase.table("invoices").insert(inv_data).execute()
        invoice_id = res_inv.data[0]['id']

        # D. Simpan Detail & Update Stok
        for item in payload.items:
            qty_dec = Decimal(str(item.quantity))
            price_dec = Decimal(str(item.price))
            sub_total_dec = qty_dec * price_dec

            supabase.table("invoice_items").insert({
                "invoice_id": invoice_id,
                "product_id": int(item.product_id),
                "quantity": float(qty_dec),
                "price": float(price_dec),
                "subtotal": float(sub_total_dec)
            }).execute()
            
            curr = supabase.table("products").select("stock").eq("id", item.product_id).single().execute()
            new_stock = Decimal(str(curr.data['stock'])) - qty_dec
            supabase.table("products").update({"stock": float(new_stock)}).eq("id", item.product_id).execute()

        # E. Jurnal Otomatis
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

        # RETURN INVOICE ID (PENTING UNTUK REDIRECT)
        return {
            "status": "success", 
            "invoice_id": invoice_id, 
            "invoice_number": payload.invoice_number
        }

    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"!!! ERROR INVOICE !!!: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Gagal Simpan: {str(e)}")

# --- 6. ENDPOINT PURCHASE ---

@app.post("/purchases")
def create_purchase(payload: PurchaseCreateSchema):
    try:
        total_amount_dec = sum(Decimal(str(i.quantity)) * Decimal(str(i.cost)) for i in payload.items)

        purch_data = {
            "contact_id": int(payload.contact_id),
            "purchase_number": str(payload.purchase_number), 
            "transaction_date": payload.transaction_date, 
            "total_amount": float(total_amount_dec)
        }
        res_purch = supabase.table("purchases").insert(purch_data).execute()
        pid = res_purch.data[0]['id']

        for item in payload.items:
            qty_dec = Decimal(str(item.quantity))
            cost_dec = Decimal(str(item.cost))
            sub_total_dec = qty_dec * cost_dec

            supabase.table("purchase_items").insert({
                "purchase_id": pid, "product_id": int(item.product_id), 
                "quantity": float(qty_dec), "cost": float(cost_dec), "subtotal": float(sub_total_dec)
            }).execute()
            
            curr = supabase.table("products").select("stock").eq("id", item.product_id).single().execute()
            new_stock = Decimal(str(curr.data['stock'])) + qty_dec
            supabase.table("products").update({"stock": float(new_stock), "cost_price": float(cost_dec)}).eq("id", item.product_id).execute()

        je = {"transaction_date": payload.transaction_date, "description": f"Restock #{payload.purchase_number}", "entry_type": "PURCHASE", "reference_id": pid}
        jid = supabase.table("journal_entries").insert(je).execute().data[0]['id']
        
        total_float = float(total_amount_dec)
        lines = [
            {"journal_id": jid, "account_code": "1-1400", "debit_amount": total_float, "credit_amount": 0},
            {"journal_id": jid, "account_code": payload.payment_account, "debit_amount": 0, "credit_amount": total_float}
        ]
        supabase.table("journal_lines").insert(lines).execute()
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- 7. ENDPOINTS TAMBAHAN (LIST, DETAIL, PAYMENT) ---

@app.get("/invoices")
def get_invoices_list():
    return supabase.table("invoices").select("*, contacts(name)").order("transaction_date", desc=True).execute().data

@app.get("/invoices/{invoice_id}/items")
def get_invoice_items(invoice_id: int):
    # Endpoint baru untuk mengambil detail item invoice
    return supabase.table("invoice_items").select("*, products(name)").eq("invoice_id", invoice_id).execute().data

@app.post("/invoices/{invoice_id}/pay")
def pay_invoice(invoice_id: int, payload: PaymentSchema):
    try:
        inv_res = supabase.table("invoices").select("*").eq("id", invoice_id).single().execute()
        if not inv_res.data: raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")
        invoice = inv_res.data
        if invoice['status'] == 'Paid': raise HTTPException(status_code=400, detail="Sudah lunas!")

        total = float(invoice['total_amount'])
        je = {"transaction_date": payload.payment_date, "description": f"Pelunasan Inv #{invoice['invoice_number']}", "entry_type": "PAYMENT", "reference_id": invoice_id}
        jid = supabase.table("journal_entries").insert(je).execute().data[0]['id']

        lines = [
            {"journal_id": jid, "account_code": payload.payment_account, "debit_amount": total, "credit_amount": 0},
            {"journal_id": jid, "account_code": "1-1200", "debit_amount": 0, "credit_amount": total}
        ]
        supabase.table("journal_lines").insert(lines).execute()
        supabase.table("invoices").update({"status": "Paid"}).eq("id", invoice_id).execute()
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/purchases")
def get_purchases_list():
    return supabase.table("purchases").select("*, contacts(name)").order("transaction_date", desc=True).execute().data

# --- 8. REPORTS ---

@app.get("/invoices/next-number")
def get_next_number():
    try:
        res = supabase.table("invoices").select("invoice_number").order("id", desc=True).limit(1).execute()
        if not res.data: return {"next_number": "INV/2025/001"}
        parts = res.data[0]['invoice_number'].split('/')
        if len(parts) == 3 and parts[2].isdigit(): return {"next_number": f"INV/2025/{int(parts[2])+1:03d}"}
        return {"next_number": "INV/2025/001"}
    except: return {"next_number": "INV/2025/001"}

@app.get("/reports/download")
def download_excel(start_date: str, end_date: str):
    try:
        excel_file = generate_excel_bytes(start_date, end_date)
        headers = {'Content-Disposition': f'attachment; filename="Laporan.xlsx"'}
        return Response(content=excel_file, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", headers=headers)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))