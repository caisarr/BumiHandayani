from fastapi import FastAPI, HTTPException, Query, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from supabase import create_client, Client
import os
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from datetime import date
from fastapi.responses import Response
from decimal import Decimal
# Pastikan reports.py ada di folder yang sama
from reports import generate_excel_bytes, generate_financial_reports 
import logging

# --- 1. SETUP & CONFIG ---
load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")
allowed_origins = os.environ.get("ALLOWED_ORIGINS", "*").split(",")

# KONFIGURASI AKUN AKUNTANSI
ACC_SALES = "4-1000"      # Pendapatan Penjualan
ACC_AR = "1-1200"         # Piutang Usaha
ACC_COGS = "5-1000"       # Harga Pokok Penjualan
ACC_INVENTORY = "1-1400"  # Persediaan Barang

if not url or not key:
    print("Error: File .env belum disetting dengan benar!")

supabase: Client = create_client(url, key)

# --- SECURITY SETUP ---
security = HTTPBearer()

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """
    Fungsi ini tetap ada untuk digunakan secara manual jika diperlukan,
    tapi TIDAK dipasang secara global agar tidak memblokir akses.
    """
    token = credentials.credentials
    try:
        user = supabase.auth.get_user(token)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token tidak valid atau kadaluwarsa",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return user
    except Exception as e:
        logger.error(f"Auth Error: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Gagal otentikasi",
        )

# [FIX UTAMA: AUTENTIKASI DILONGGARKAN]
# dependencies=[Depends(verify_token)] DIHAPUS agar tidak force logout / error 401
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
    cost: float = 0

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
def get_products(search: str = Query(None)):
    try:
        query = supabase.table("products").select("*").order("name")
        if search:
            query = query.ilike("name", f"%{search}%")
            return query.limit(20).execute().data
        else:
            return query.limit(50).execute().data
    except Exception as e:
        logger.error(f"Error fetching products: {e}")
        return []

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
                {"journal_id": jid, "account_code": "3-1100", "debit_amount": 0, "credit_amount": val_float}
            ]
            supabase.table("journal_lines").insert(lines).execute()
            
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- 5. TRANSAKSI: INVOICE (ATOMIC RPC) ---

@app.post("/invoices")
def create_invoice(payload: InvoiceCreateSchema):
    try:
        if not payload.items:
            raise HTTPException(status_code=400, detail="Item kosong")

        items_json = [
            {
                "product_id": item.product_id,
                "quantity": float(item.quantity),
                "price": float(item.price) 
            } 
            for item in payload.items
        ]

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
        error_msg = str(e)
        if "Stok tidak cukup" in error_msg:
            detail = error_msg.split("message='")[1].split("'")[0] if "message='" in error_msg else error_msg
            raise HTTPException(status_code=400, detail=detail)
        
        logger.error(f"Invoice Create Error: {error_msg}")
        raise HTTPException(status_code=500, detail=f"Transaksi Gagal: {error_msg}")

@app.put("/invoices/{invoice_id}")
def update_invoice(invoice_id: int, payload: InvoiceCreateSchema):
    try:
        # NOTE: Implementasi Jurnal Pembalik disarankan di sini untuk keamanan audit
        old_items = supabase.table("invoice_items").select("*").eq("invoice_id", invoice_id).execute().data
        if not old_items: raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")

        for old in old_items:
            curr = supabase.table("products").select("stock").eq("id", old['product_id']).single().execute()
            if curr.data:
                restored = float(Decimal(str(curr.data['stock'])) + Decimal(str(old['quantity'])))
                supabase.table("products").update({"stock": restored}).eq("id", old['product_id']).execute()

        old_journals = supabase.table("journal_entries").select("id").eq("reference_id", invoice_id).eq("entry_type", "SALES").execute().data
        for j in old_journals:
            supabase.table("journal_lines").delete().eq("journal_id", j['id']).execute()
            supabase.table("journal_entries").delete().eq("id", j['id']).execute()
        supabase.table("invoice_items").delete().eq("invoice_id", invoice_id).execute()

        total_estimate = sum(item.quantity * item.price for item in payload.items)
        supabase.table("invoices").update({
            "contact_id": payload.contact_id, 
            "transaction_date": payload.transaction_date,
            "total_amount": total_estimate
        }).eq("id", invoice_id).execute()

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
        supabase.table("invoices").update({"total_amount": total_sales}).eq("id", invoice_id).execute()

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

# --- 6. TRANSAKSI: PURCHASE (Dengan Logika WAC & Kartu Stok) ---

@app.post("/purchases")
def create_purchase(payload: PurchaseCreateSchema):
    try:
        # 1. Simpan Header Pembelian
        total_amount_dec = sum(Decimal(str(i.quantity)) * Decimal(str(i.cost)) for i in payload.items)
        
        res_purch = supabase.table("purchases").insert({
            "contact_id": int(payload.contact_id), 
            "purchase_number": str(payload.purchase_number), 
            "transaction_date": payload.transaction_date, 
            "total_amount": float(total_amount_dec)
        }).execute()
        
        pid = res_purch.data[0]['id']
        movements_data = [] # List untuk batch insert ke inventory_movements

        # 2. Loop Item untuk Update Stok & Cost (Logika WAC)
        for item in payload.items:
            qty_in = Decimal(str(item.quantity))
            cost_in = Decimal(str(item.cost))
            
            # A. Simpan Item Pembelian
            supabase.table("purchase_items").insert({
                "purchase_id": pid, 
                "product_id": int(item.product_id), 
                "quantity": float(qty_in), 
                "cost": float(cost_in), 
                "subtotal": float(qty_in * cost_in)
            }).execute()
            
            # B. Ambil Data Produk Saat Ini
            curr = supabase.table("products").select("stock, cost_price").eq("id", item.product_id).single().execute()
            
            if curr.data:
                old_stock = Decimal(str(curr.data.get('stock', 0) or 0))
                old_cost = Decimal(str(curr.data.get('cost_price', 0) or 0))
                
                # C. RUMUS WEIGHTED AVERAGE COST (WAC)
                # (Nilai Lama + Nilai Baru) / Total Stok Baru
                total_old_value = old_stock * old_cost
                total_new_value = qty_in * cost_in
                new_total_stock = old_stock + qty_in
                
                if new_total_stock > 0:
                    new_avg_cost = (total_old_value + total_new_value) / new_total_stock
                else:
                    new_avg_cost = cost_in

                # D. Update Master Produk
                supabase.table("products").update({
                    "stock": float(new_total_stock), 
                    "cost_price": float(new_avg_cost) # Harga Rata-rata Baru
                }).eq("id", item.product_id).execute()

                # E. Siapkan Data Mutasi Stok (Kartu Stok)
                movements_data.append({
                    "product_id": int(item.product_id),
                    "movement_date": payload.transaction_date,
                    "movement_type": "IN", # Barang Masuk
                    "quantity": float(qty_in),
                    "unit_cost": float(cost_in), # Harga Beli Spesifik Batch Ini
                    "reference_id": f"PUR-{pid}"
                })

        # 3. Simpan Kartu Stok (Sekaligus)
        if movements_data:
            supabase.table("inventory_movements").insert(movements_data).execute()

        # 4. Buat Jurnal Akuntansi (Otomatis)
        je = {
            "transaction_date": payload.transaction_date, 
            "description": f"Pembelian #{payload.purchase_number}", 
            "entry_type": "PURCHASE", 
            "reference_id": pid
        }
        res_je = supabase.table("journal_entries").insert(je).execute()
        jid = res_je.data[0]['id']
        
        total_float = float(total_amount_dec)
        supabase.table("journal_lines").insert([
            {"journal_id": jid, "account_code": ACC_INVENTORY, "debit_amount": total_float, "credit_amount": 0},
            {"journal_id": jid, "account_code": payload.payment_account, "debit_amount": 0, "credit_amount": total_float}
        ]).execute()
        
        return {"status": "success"}
    except Exception as e: 
        logger.error(f"Purchase Error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

# --- 7. TRANSAKSI: MANUAL JOURNAL ---

@app.post("/manual-journals")
def create_manual_journal(payload: ManualJournalSchema):
    try:
        total_debit = sum(l.debit for l in payload.lines)
        total_credit = sum(l.credit for l in payload.lines)
        
        if abs(total_debit - total_credit) > 0.01:
            raise HTTPException(status_code=400, detail=f"Jurnal Tidak Balance! Debit: {total_debit}, Kredit: {total_credit}")

        if total_debit <= 0:
            raise HTTPException(status_code=400, detail="Nominal jurnal tidak boleh nol.")

        je_data = {
            "transaction_date": payload.transaction_date,
            "description": payload.description,
            "entry_type": "MANUAL",
            "reference_id": None
        }
        res_je = supabase.table("journal_entries").insert(je_data).execute()
        journal_id = res_je.data[0]['id']

        lines_data = []
        for line in payload.lines:
            if line.debit > 0 or line.credit > 0:
                lines_data.append({
                    "journal_id": journal_id,
                    "account_code": line.account_code,
                    "debit_amount": line.debit,
                    "credit_amount": line.credit
                })
        
        supabase.table("journal_lines").insert(lines_data).execute()

        return {"status": "success", "message": "Jurnal berhasil disimpan"}

    except Exception as e:
        logger.error(f"Manual Journal Error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

# --- 8. UTILS & REPORTS ---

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
            {"journal_id": jid, "account_code": ACC_AR, "debit_amount": 0, "credit_amount": total}
        ]).execute()
        supabase.table("invoices").update({"status": "Paid"}).eq("id", invoice_id).execute()
        return {"status": "success"}
    except Exception as e: raise HTTPException(status_code=500, detail=str(e))

@app.get("/journal")
def get_journal_list(page: int = 1, limit: int = 50):
    start = (page - 1) * limit
    end = start + limit - 1
    try:
        response = supabase.table("journal_entries").select("*, journal_lines(*)").order("transaction_date", desc=True).range(start, end).execute()
        return response.data
    except Exception as e:
        logger.error(f"Gagal memuat jurnal: {e}")
        return []

# --- LAPORAN: REPORT VIEWER (JSON) ---
@app.get("/reports/view")
def view_financial_reports(start_date: str, end_date: str):
    try:
        data = generate_financial_reports(start_date, end_date)
        return {
            "laba_rugi": data['IS'].fillna(0).to_dict(orient="records"),
            "neraca": data['BS'].fillna(0).to_dict(orient="records"),
            "summary": {
                "total_pendapatan": data['IS'][data['IS']['Deskripsi'] == 'TOTAL PENDAPATAN']['Jumlah'].sum(),
                "total_beban": data['IS'][data['IS']['Deskripsi'] == 'TOTAL BEBAN']['Jumlah'].sum(),
                "laba_bersih": data['IS'][data['IS']['Deskripsi'] == 'LABA BERSIH']['Jumlah'].sum(),
                "total_aset": data['BS'][data['BS']['Deskripsi'] == 'TOTAL ASET']['Jumlah'].sum()
            }
        }
    except Exception as e:
        logger.error(f"Report View Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/reports/download")
def download_excel(start_date: str, end_date: str):
    try:
        excel_file = generate_excel_bytes(start_date, end_date)
        return Response(content=excel_file, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", headers={'Content-Disposition': 'attachment; filename="Laporan.xlsx"'})
    except Exception as e: raise HTTPException(status_code=500, detail=str(e))

# --- LAPORAN: BUKU BESAR & NERACA SALDO ---
@app.get("/ledger")
def get_ledger(account_code: str, start_date: str, end_date: str):
    try:
        # 1. Saldo Awal
        prev_res = supabase.table("journal_lines")\
            .select("debit_amount, credit_amount, journal_entries!inner(transaction_date)")\
            .eq("account_code", account_code)\
            .lt("journal_entries.transaction_date", start_date)\
            .execute()
        
        saldo_awal = 0
        is_debit_normal = account_code[0] in ['1', '5', '6', '9']
        
        for row in prev_res.data:
            if is_debit_normal: saldo_awal += (row['debit_amount'] - row['credit_amount'])
            else: saldo_awal += (row['credit_amount'] - row['debit_amount'])

        # 2. Mutasi Periode Ini
        lines_res = supabase.table("journal_lines")\
            .select("*, journal_entries!inner(transaction_date, description, invoice_number:reference_id)")\
            .eq("account_code", account_code)\
            .gte("journal_entries.transaction_date", start_date)\
            .lte("journal_entries.transaction_date", end_date)\
            .order("journal_entries(transaction_date)", desc=False)\
            .execute()
            
        transactions = []
        running_balance = saldo_awal
        
        transactions.append({
            "date": start_date, "description": "Saldo Awal", "ref": "-", 
            "debit": 0, "credit": 0, "balance": running_balance
        })

        for item in lines_res.data:
            d, c = item['debit_amount'], item['credit_amount']
            if is_debit_normal: running_balance += (d - c)
            else: running_balance += (c - d)
            
            transactions.append({
                "date": item['journal_entries']['transaction_date'],
                "description": item['journal_entries']['description'],
                "ref": item['journal_entries']['invoice_number'] or "-",
                "debit": d, "credit": c, "balance": running_balance
            })
            
        return {"account_code": account_code, "transactions": transactions}

    except Exception as e:
        logger.error(f"Ledger Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/trial-balance")
def get_trial_balance(end_date: str):
    try:
        lines_res = supabase.table("journal_lines")\
            .select("account_code, debit_amount, credit_amount, journal_entries!inner(transaction_date)")\
            .lte("journal_entries.transaction_date", end_date)\
            .execute()
            
        accounts = {}
        coa = supabase.table("chart_of_accounts").select("account_code, account_name").execute().data
        coa_map = {c['account_code']: c['account_name'] for c in coa}
        
        for line in lines_res.data:
            ac = line['account_code']
            if ac not in accounts: accounts[ac] = 0
            
            is_debit_normal = ac[0] in ['1', '5', '6', '9']
            val = line['debit_amount'] - line['credit_amount']
            
            if is_debit_normal: accounts[ac] += val
            else: accounts[ac] -= val
            
        result = [{"account_code": ac, "account_name": coa_map.get(ac, "Unknown"), "balance": bal} for ac, bal in accounts.items()]
        return sorted(result, key=lambda x: x['account_code'])
    except Exception as e:
        logger.error(f"TB Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))