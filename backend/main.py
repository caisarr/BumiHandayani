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
from dotenv import load_dotenv

# IMPORT OPENAI UNTUK MENDUKUNG GROQ & OPENROUTER
from openai import AsyncOpenAI, OpenAI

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
BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"

ai_client = None
if API_KEY:
    # Menggunakan AsyncOpenAI dengan max_retries=0 agar tidak ada auto-spam dari library
    ai_client = AsyncOpenAI(
        base_url=BASE_URL,
        api_key=API_KEY,
        max_retries=0 
    )
    logger.info(f"✅ AI API Key terdeteksi. Sistem AI siap digunakan!")
else:
    logger.error("❌ GEMINI_API_KEY tidak ditemukan di .env!")

# MENGGUNAKAN GEMINI 2.5 FLASH
TARGET_AI_MODEL = "gemini-2.5-flash"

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
        if total_value > 0:
            je = {"transaction_date": str(date.today()), "description": f"Stok Awal: {product.name}", "entry_type": "OPENING_STOCK", "reference_id": pid}
            res_j = supabase.table("journal_entries").insert(je).execute()
            if res_j.data:
                jid = res_j.data[0]['id']
                lines = [
                    {"journal_id": jid, "account_code": ACC_INVENTORY, "debit_amount": total_value, "credit_amount": 0},
                    {"journal_id": jid, "account_code": product.opening_balance_account, "debit_amount": 0, "credit_amount": total_value}
                ]
                supabase.table("journal_lines").insert(lines).execute()
        return res_prod.data[0]
    except Exception as e:
        logger.error(f"Create Product Error: {e}") 
        raise HTTPException(status_code=500, detail=str(e))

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
        return res.data
    except Exception as e:
        logger.error(f"Update Product Error: {e}")
        raise HTTPException(status_code=500, detail="Gagal mengupdate produk")

@app.delete("/products/{product_id}")
def delete_product(product_id: int):
    try:
        try:
            return supabase.table("products").delete().eq("id", product_id).execute()
        except:
            return supabase.table("products").update({"is_active": False}).eq("id", product_id).execute()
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
        products = supabase.table("products").select("id, name, price, unit").eq("is_active", True).execute().data
        catalog_str = "\n".join([f"{p['id']}:{p['name']}:{p['price']}" for p in products])
        
        lain_lain_id = None
        for p in products:
            if "lain" in p['name'].lower() or "custom" in p['name'].lower():
                lain_lain_id = p['id']
                break
        
        if not lain_lain_id and products:
            lain_lain_id = products[0]['id']

        prompt = f"""
        Role: Kasir Cerdas.
        Tugas: Cocokkan INPUT dengan DATA DATABASE.

        DATABASE (ID:Nama:Harga):
        {catalog_str}

        INPUT:
        {payload.raw_text}

        INSTRUKSI:
        1. Cocokkan produk. Toleransi typo/singkatan.
        2. Jika barang tidak ditemukan di database, GUNAKAN product_id: {lain_lain_id}.
        3. Jika menggunakan barang "Lain-lain" atau barang tidak cocok persis, isi 'custom_name' dengan nama asli dari input.
        4. Jika ada harga, pakai sbg 'price'. Jika tidak, null.
        5. Jika ada jumlah, pakai sbg 'qty'. Default 1.
        
        OUTPUT JSON:
        [
            {{ "product_id": 123, "qty": 1, "price": null, "custom_name": "Sawi hijau manis", "confidence": 0.9 }}
        ]
        """
        
        response = await ai_client.chat.completions.create(
            messages=[
                {"role": "user", "content": prompt}
            ],
            model=TARGET_AI_MODEL,
            temperature=0.0, 
        )
        
        clean_json = response.choices[0].message.content.replace("```json", "").replace("```", "").strip()
        start_idx = clean_json.find('[')
        end_idx = clean_json.rfind(']') + 1
        if start_idx != -1 and end_idx != -1:
            clean_json = clean_json[start_idx:end_idx]

        parsed_items = json.loads(clean_json)
        return {"status": "success", "items": parsed_items, "model_used": TARGET_AI_MODEL}

    except Exception as e:
        logger.error(f"AI Critical Error: {e}")
        return {"status": "error", "items": [], "message": str(e)}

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
        all_profit = 0
        
        grouped_map = {}
        
        for inv in data:
            profit = inv.get("total_profit") or 0
            amount = inv.get("total_amount") or 0
            
            all_profit += profit
            if inv.get("invoice_category") == "OPERASIONAL":
                all_operasional += amount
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
            total_profit = 0
            
            for inv in invoices:
                amount = inv.get("total_amount") or 0
                profit = inv.get("total_profit") or 0
                
                total_amount += amount
                total_profit += profit
                
                if inv.get("invoice_category") == "OPERASIONAL":
                    operasional_amount += amount
                else:
                    bahan_baku_amount += amount
                    
            group_array.append({
                "contactName": key,
                "invoices": invoices,
                "totalAmount": total_amount,
                "bahanBakuAmount": bahan_baku_amount,
                "operasionalAmount": operasional_amount,
                "totalProfit": total_profit,
                "isExpanded": False
            })
            
        group_array.sort(key=lambda x: x["totalAmount"], reverse=True)
        
        return {
            "groups": group_array,
            "grandTotal": {
                "bahanBaku": all_bahan_baku,
                "operasional": all_operasional,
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
        header = supabase.table("invoices").select("*, contacts(name, address, phone)").eq("id", id).single().execute()
        items = supabase.table("invoice_items").select("*, products(name, unit, category)").eq("invoice_id", id).execute()
        return {"header": header.data, "items": items.data}
    except Exception as e: 
        raise HTTPException(404, f"Invoice tidak ditemukan: {str(e)}")

@app.put("/invoices/{invoice_id}")
def update_invoice(invoice_id: int, payload: InvoiceCreateSchema):
    try:
        old_items = supabase.table("invoice_items").select("*").eq("invoice_id", invoice_id).execute().data
        if not old_items: raise HTTPException(404, "Invoice tidak ditemukan")

        supabase.table("invoice_items").delete().eq("invoice_id", invoice_id).execute()

        total_sales = 0
        total_profit = 0
        items_payload = []
        
        for item in payload.items:
            prod = supabase.table("products").select("name, unit, cost_price").eq("id", item.product_id).single().execute()
            if not prod.data: continue
            p_data = prod.data
            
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

        if items_payload: supabase.table("invoice_items").insert(items_payload).execute()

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

        journals = supabase.table("journal_entries").select("id").eq("reference_id", invoice_id).execute().data
        for j in journals:
            supabase.table("journal_lines").delete().eq("journal_id", j['id']).execute()
            supabase.table("journal_entries").delete().eq("id", j['id']).execute()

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

@app.get("/chart-of-accounts")
def get_chart_of_accounts():
    res = supabase.table("chart_of_accounts").select("*").order("account_code").execute()
    return res.data

@app.get("/contacts")
def get_contacts():
    try: return supabase.table("contacts").select("*").order("name").execute().data
    except: return []
    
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
        
        supabase.table("journal_lines").delete().eq("journal_id", id).execute()
        
        lines_data = []
        for line in payload.lines:
            if line.debit > 0 or line.credit > 0:
                lines_data.append({
                    "journal_id": id, 
                    "account_code": line.account_code, 
                    "debit_amount": line.debit, 
                    "credit_amount": line.credit
                })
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
                response = await ai_client.chat.completions.create(
                    messages=[
                        {"role": "system", "content": "Anda adalah Akuntan Cerdas. Balas HANYA dengan JSON ARRAY murni tanpa teks pengantar."},
                        {"role": "user", "content": prompt_text}
                    ],
                    model=TARGET_AI_MODEL, temperature=0.0
                )
                result_text = response.choices[0].message.content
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
        je = {"transaction_date": payload.transaction_date, "description": desc, "entry_type": "ADJUSTMENT", "reference_id": payload.product_id}
        res_j = supabase.table("journal_entries").insert(je).execute()
        jid = res_j.data[0]['id']

        lines = []
        if diff < 0: 
            lines = [
                {"journal_id": jid, "account_code": ACC_STOCK_ADJUSTMENT, "debit_amount": diff_value, "credit_amount": 0},
                {"journal_id": jid, "account_code": ACC_INVENTORY, "debit_amount": 0, "credit_amount": diff_value}
            ]
        else:
            lines = [
                {"journal_id": jid, "account_code": ACC_INVENTORY, "debit_amount": diff_value, "credit_amount": 0},
                {"journal_id": jid, "account_code": ACC_STOCK_ADJUSTMENT, "debit_amount": 0, "credit_amount": diff_value}
            ]
        supabase.table("journal_lines").insert(lines).execute()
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