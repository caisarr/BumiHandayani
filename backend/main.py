from fastapi import FastAPI, HTTPException, Query, Depends, File, UploadFile, Form
import PyPDF2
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
import re
from dotenv import load_dotenv
import google.generativeai as genai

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

GEMINI_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_KEY:
    genai.configure(api_key=GEMINI_KEY)
    logger.info(f"✅ Gemini API Key terdeteksi.")
else:
    logger.error("❌ GEMINI_API_KEY tidak ditemukan di .env!")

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
    custom_name: Optional[str] = None # Menerima nama barang editan
    custom_unit: Optional[str] = None # Menerima satuan barang editan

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
    return {"message": "Koperasi Backend is Running", "ai_status": "Active" if GEMINI_KEY else "Inactive"}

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

                # Mengambil nama dan unit custom dari snapshot invoice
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
def parse_order_with_ai(payload: AIParseRequest):
    if not GEMINI_KEY:
        raise HTTPException(500, "API Key AI belum disetting di .env backend.")

    try:
        products = supabase.table("products").select("id, name, price, unit").eq("is_active", True).execute().data
        catalog_str = "\n".join([f"{p['id']}:{p['name']}:{p['price']}" for p in products])
        
        # Find Lain Lain product ID
        lain_lain_id = None
        for p in products:
            if "lain" in p['name'].lower() or "custom" in p['name'].lower():
                lain_lain_id = p['id']
                break
        
        # Fallback to the first product if no Lain Lain product exists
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
        1. Cocokkan produk. Toleransi typo/singkatan (bwg=bawang, mnyak=minyak).
        2. Jika barang tidak ditemukan di database, GUNAKAN product_id: {lain_lain_id} (ini adalah barang "Lain-lain").
        3. Jika menggunakan barang "Lain-lain" atau barang tidak cocok persis, isi 'custom_name' dengan nama asli dari input. Jika cocok persis, 'custom_name' boleh null.
        4. Jika ada harga (misal "Sawi 5000"), pakai sbg 'price'. Jika tidak, null.
        5. Jika ada jumlah, pakai sbg 'qty'. Default 1.
        6. Abaikan baris sampah.
        
        OUTPUT JSON:
        [
            {{ "product_id": 123, "qty": 1, "price": null, "custom_name": "Sawi hijau manis", "confidence": 0.9 }}
        ]
        """

        target_model = 'gemini-pro' 
        
        try:
            available_models = genai.list_models()
            valid_models = [m.name for m in available_models if 'generateContent' in m.supported_generation_methods]

            flash = next((m for m in valid_models if 'flash' in m), None)
            pro = next((m for m in valid_models if 'pro' in m), None)

            if flash: target_model = flash
            elif pro: target_model = pro
            elif valid_models: target_model = valid_models[0]

        except Exception as e:
            pass

        model = genai.GenerativeModel(target_model)
        
        response = model.generate_content(
            prompt, 
            generation_config=genai.types.GenerationConfig(temperature=0.2)
        )
        
        clean_json = response.text.replace("```json", "").replace("```", "").strip()
        start_idx = clean_json.find('[')
        end_idx = clean_json.rfind(']') + 1
        if start_idx != -1 and end_idx != -1:
            clean_json = clean_json[start_idx:end_idx]

        parsed_items = json.loads(clean_json)

        return {"status": "success", "items": parsed_items, "model_used": target_model}

    except Exception as e:
        logger.error(f"AI Critical Error: {e}")
        return {"status": "error", "items": [], "message": str(e)}


@app.get("/invoices")
def get_invoices(limit: int = 2000, contact_id: Optional[int] = None, start_date: Optional[str] = None, end_date: Optional[str] = None):
    try:
        query = supabase.table("invoices").select("*, contacts(name)").order("transaction_date", desc=True)
        if contact_id: query = query.eq("contact_id", contact_id)
        if start_date: query = query.gte("transaction_date", start_date)
        if end_date: query = query.lte("transaction_date", end_date)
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
        
        # Limit removed or set high for aggregation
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
            
            # 🔥 Menangkap nama & satuan custom dari Kasir 🔥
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
            
            # 🔥 Menangkap nama & satuan custom dari Kasir saat revisi 🔥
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
    
@app.post("/invoices/{invoice_id}/pay")
def pay_invoice(invoice_id: int, payload: PaymentSchema):
    try:
        inv = supabase.table("invoices").select("*").eq("id", invoice_id).single().execute().data
        if not inv: raise HTTPException(404, "Invoice not found")
        
        je = {"transaction_date": payload.payment_date, "description": f"Pelunasan Inv #{inv['invoice_number']}", "entry_type": "PAYMENT", "reference_id": invoice_id}
        res_j = supabase.table("journal_entries").insert(je).execute()
        jid = res_j.data[0]['id']
        lines = [
            {"journal_id": jid, "account_code": payload.payment_account, "debit_amount": inv['total_amount'], "credit_amount": 0},
            {"journal_id": jid, "account_code": ACC_AR, "debit_amount": 0, "credit_amount": inv['total_amount']}
        ]
        supabase.table("journal_lines").insert(lines).execute()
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


@app.post("/auto-journal/analyze-file")
async def analyze_mutations_file(
    bank_account_code: str = Form(...),
    analysis_mode: str = Form("all"), 
    file: Optional[UploadFile] = File(None),
    mutation_text: Optional[str] = Form(None)
):
    try:
        # Fast path 1: Coba tangkap JSON Text langsung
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
                        # Valid JSON array and all accounts filled, bypass AI
                        return {"status": "success", "data": parsed_text, "total_pages_processed": 1, "source": "direct_json"}
            except json.JSONDecodeError:
                pass # Bukan format JSON murni, akan dilempar ke AI
        
        # Ekstrak Teks
        full_text = ""
        total_pages = 1
        
        if file and file.filename:
            pdf_reader = PyPDF2.PdfReader(file.file)
            total_pages = len(pdf_reader.pages)
        elif mutation_text and mutation_text.strip():
            full_text = mutation_text.strip()
            total_pages = 1
        else:
            raise HTTPException(status_code=400, detail="Silakan upload PDF atau paste teks mutasi.")
            
        
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key: raise HTTPException(status_code=500, detail="GEMINI_API_KEY belum diset.")
        genai.configure(api_key=api_key)
        
        target_model = 'gemini-pro'
        try:
            available_models = genai.list_models()
            valid_models = [m.name for m in available_models if 'generateContent' in m.supported_generation_methods]
            flash = next((m for m in valid_models if 'flash' in m), None)
            pro = next((m for m in valid_models if 'pro' in m), None)
            if flash: target_model = flash
            elif pro: target_model = pro
            elif valid_models: target_model = valid_models[0]
        except Exception: pass

        model = genai.GenerativeModel(target_model)

        coa_res = supabase.table("chart_of_accounts").select("account_code, account_name").execute()
        coa_data = coa_res.data
        coa_text = "\n".join([f"{acc['account_code']} - {acc['account_name']}" for acc in coa_data])

        mode_instruction = ""
        
        if analysis_mode == "revenue":
            mode_instruction = f"""
3. FOKUS HANYA PADA UANG MASUK (Saldo rekening bank bertambah). ABAIKAN SEMUA TRANSAKSI UANG KELUAR.
4. Letakkan Akun Kas Bank ({bank_account_code}) di posisi DEBIT (debit_account_code).
5. KOSONGKAN Akun Lawan di KREDIT (credit_account_code), sistem yang akan memprosesnya nanti.
6. Ambil deskripsi asli dari mutasi bank.
7. PENTING: Nilai "amount" pada JSON hasil akhir WAJIB menggunakan nominal asli dari Mutasi Bank (angka murni tanpa titik).
"""
        else:
            mode_instruction = f"""
3. Jika Uang Keluar (Kredit di rekening bank), Kas {bank_account_code} di KREDIT, tebak Akun Lawan di DEBIT.
4. Jika Uang Masuk (Debit di rekening bank), Kas {bank_account_code} di DEBIT, tebak Akun Lawan di KREDIT.
"""

        all_parsed_data = []
        chunk_size = 30 
        
        # Fungsi pembantu untuk memproses satu prompt ke Gemini
        async def process_with_gemini_chunk(prompt_text):
            try:
                response = model.generate_content(prompt_text, generation_config=genai.types.GenerationConfig(temperature=0.0))
                if not response.text: return []
                    
                result_text = response.text.strip()
                if result_text.startswith("```json"): result_text = result_text[7:-3].strip()
                elif result_text.startswith("```"): result_text = result_text[3:-3].strip()
                    
                if not result_text: return []
                    
                parsed_chunk = json.loads(result_text)
                if isinstance(parsed_chunk, list) and len(parsed_chunk) > 0:
                    return parsed_chunk
            except Exception:
                pass
            return []

        # Common Instructions
        common_instructions = f"""
INSTRUKSI WAJIB:
1. Akun Kas/Bank mutasi ini adalah: {bank_account_code}.
2. Ekstrak transaksi mutasi uang. Abaikan baris saldo bank.
{mode_instruction}
8. Format tanggal YYYY-MM-DD.
9. OUTPUT HARUS JSON ARRAY. Jika tidak ada transaksi mutasi di halaman ini, kembalikan array kosong: []

Contoh Output:
[
  {{ "transaction_date": "2026-01-31", "description": "TRSF E-BANKING BPK BUDI", "debit_account_code": "{bank_account_code}", "credit_account_code": "", "amount": 19950000 }}
]
"""
        
        # Jika menggunakan PDF
        if file and file.filename:
            for i in range(0, total_pages, chunk_size):
                chunk_text = ""
                end_page = min(i + chunk_size, total_pages)
                for j in range(i, end_page):
                    chunk_text += pdf_reader.pages[j].extract_text() + "\n"
                
                if not chunk_text.strip(): continue

                prompt = f"""
Anda adalah seorang Akuntan Pencocok Data.
Tugas Anda membaca teks ekstraksi e-Statement Bank PDF dan menjurnalnya.

Daftar Akun yang valid:
{coa_text}

Teks Mutasi Bank (Halaman {i+1} - {end_page} dari {total_pages}):
{chunk_text}
{common_instructions}
"""
                chunk_result = await process_with_gemini_chunk(prompt)
                all_parsed_data.extend(chunk_result)
        else:
            # Jika teks langsung atau JSON dengan bagian kosong
            is_json_input = False
            parsed_json_input = None
            try:
                parsed_json_input = json.loads(full_text)
                if isinstance(parsed_json_input, list):
                    is_json_input = True
            except:
                pass

            if is_json_input:
                # Pisahkan baris yang lengkap dan yang kosong
                complete_rows = []
                incomplete_rows = []
                for item in parsed_json_input:
                    if item.get("debit_account_code") and item.get("credit_account_code"):
                        complete_rows.append(item)
                    else:
                        incomplete_rows.append(item)
                
                # Baris lengkap langsung dipakai
                all_parsed_data.extend(complete_rows)
                
                # Baris yang kosong dikirim ke Gemini per batch 30
                ai_batch_size = 30
                for i in range(0, len(incomplete_rows), ai_batch_size):
                    batch = incomplete_rows[i:i + ai_batch_size]
                    prompt_instruction = f"""
Anda adalah seorang Akuntan Pencocok Data yang sangat teliti.
Tugas Anda mengisi `debit_account_code` ATAU `credit_account_code` yang masih kosong ("") pada array JSON berikut.

PANDUAN PENGISIAN:
- Baca kolom `description` (remark/keterangan) setiap transaksi dengan seksama.
- Gunakan remark tersebut sebagai dasar utama penentuan akun yang paling sesuai.
- Pilih kode akun dari Daftar Akun yang valid di bawah ini.
- Pertahankan semua field lain apa adanya, jangan mengubah, menghapus, atau menambah elemen.
- Akun Kas/Bank utama untuk mutasi ini: {bank_account_code}.

Daftar Akun yang valid:
{coa_text}

JSON Transaksi (batch {i//ai_batch_size + 1}) yang perlu dilengkapi:
{json.dumps(batch, ensure_ascii=False)}

OUTPUT: JSON ARRAY dengan struktur yang sama persis, semua `debit_account_code` dan `credit_account_code` sudah terisi.
"""
                    ai_result = await process_with_gemini_chunk(prompt_instruction)
                    
                    if ai_result and len(ai_result) == len(batch):
                        all_parsed_data.extend(ai_result)
                    else:
                        # Fallback: jika Gemini gagal, isi akun kosong dengan default logis
                        for item in batch:
                            if item.get("debit_account_code") and not item.get("credit_account_code"):
                                item["credit_account_code"] = "4-1100"  # Pendapatan umum
                            elif item.get("credit_account_code") and not item.get("debit_account_code"):
                                item["debit_account_code"] = "5-1100"  # Pembelian
                            elif not item.get("debit_account_code") and not item.get("credit_account_code"):
                                item["debit_account_code"] = bank_account_code
                                item["credit_account_code"] = "4-1100"
                            all_parsed_data.append(item)
            else:
                prompt_instruction = f"""
Anda adalah seorang Akuntan Pencocok Data.
Tugas Anda membaca teks mutasi bank dan menjurnalnya.

Daftar Akun yang valid:
{coa_text}

Teks Mutasi Bank:
{full_text}
{common_instructions}
"""
                chunk_result = await process_with_gemini_chunk(prompt_instruction)
                all_parsed_data.extend(chunk_result)

        if analysis_mode == "revenue" and all_parsed_data:
            all_invoices = supabase.table("invoices").select(
                "invoice_number, transaction_date, total_amount, contacts(name, sales_account_code)"
            ).execute().data
            
            filtered_data = []
            used_invoice_numbers = set()  # Tracker agar invoice tidak dipasangkan dua kali

            for item in all_parsed_data:
                amt = float(item.get('amount', 0))
                desc = item.get('description', '').upper()

                matched_inv = None

                # === LEVEL 1: Cocokkan berdasarkan Nomor Invoice di deskripsi ===
                for inv in all_invoices:
                    inv_num = inv.get('invoice_number', '')
                    if inv_num and inv_num.upper() in desc and inv_num not in used_invoice_numbers:
                        matched_inv = inv
                        break

                # === LEVEL 2: Cocokkan berdasarkan nominal (toleransi Rp6.500) ===
                if not matched_inv:
                    candidates = [
                        inv for inv in all_invoices
                        if abs(float(inv['total_amount']) - amt) <= 6500
                        and inv.get('invoice_number') not in used_invoice_numbers
                    ]
                    if candidates:
                        # Beri skor: nama contact disebut di deskripsi = +5 poin
                        def score(inv):
                            s = 0
                            contact = inv.get('contacts')
                            if contact and contact.get('name') and contact['name'].upper() in desc:
                                s += 5
                            return s

                        candidates.sort(key=score, reverse=True)
                        matched_inv = candidates[0]

                # === Terapkan hasil pencocokan ===
                if matched_inv:
                    inv_num = matched_inv.get('invoice_number', '')
                    used_invoice_numbers.add(inv_num)  # Tandai sudah dipakai

                    contact = matched_inv.get('contacts')
                    c_name = contact['name'] if contact else 'UMUM'
                    inv_date = matched_inv.get('transaction_date', '')

                    specific_account = contact.get('sales_account_code') if contact else None

                    if not specific_account:
                        for acc in coa_data:
                            if acc['account_code'].startswith('4-') and acc['account_code'] != '4-1100':
                                acc_keyword = re.sub(r'pendapatan\s*-\s*', '', acc['account_name'], flags=re.IGNORECASE).strip().lower()
                                acc_keyword = acc_keyword.replace('pendapatan ', '').strip()
                                if acc_keyword and acc_keyword in c_name.lower():
                                    specific_account = acc['account_code']
                                    break

                    if not specific_account:
                        specific_account = "4-1100"

                    item['description'] = f"PEMBAYARAN INVOICE {inv_num} - {c_name.upper()} TGL {inv_date}"
                    item['credit_account_code'] = specific_account
                else:
                    item['credit_account_code'] = "4-1100"
                    original_desc = item.get('description', 'Uang Masuk')
                    item['description'] = f"PENDAPATAN MUTASI: {original_desc.upper()}"

                filtered_data.append(item)

            all_parsed_data = filtered_data

        if not all_parsed_data:
            raise HTTPException(status_code=500, detail="AI gagal menemukan transaksi. Pastikan PDF memiliki mutasi yang sesuai.")

        # Urutkan berdasarkan tanggal transaksi (ascending)
        all_parsed_data.sort(key=lambda x: x.get("transaction_date", ""))

        return {"status": "success", "data": all_parsed_data, "total_pages_processed": total_pages}
        
    except Exception as e:
        logger.error(f"Auto-Journal Master Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/manual-receipts/{id}")
def delete_manual_receipt(id: int):
    try:
        supabase.table("manual_receipts").delete().eq("id", id).execute()
        return {"status": "deleted"}
    except Exception as e: raise HTTPException(500, str(e))

@app.get("/manual-receipts/next-number")
def get_next_manual_receipt_number():
    try:
        today_str = date.today().strftime('%Y%m%d')
        res = supabase.table("manual_receipts").select("*", count="exact", head=True).execute()
        count = res.count + 1 if res.count is not None else 1
        return {"next_number": f"M-{today_str}-{count:03d}"}
    except: return {"next_number": ""}

@app.post("/inventory/adjust")
def adjust_inventory(payload: StockOpnameSchema):
    try:
        prod = supabase.table("products").select("*").eq("id", payload.product_id).single().execute()
        if not prod.data: raise HTTPException(404, "Produk tidak ditemukan")
        
        current_stock = prod.data['stock']
        cost_price = prod.data['cost_price']
        diff = payload.actual_stock - current_stock
        if diff == 0: return {"status": "no_change", "message": "Stok fisik sama dengan sistem"}
        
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
    try: return generate_financial_reports(start_date, end_date) 
    except Exception as e: raise HTTPException(status_code=500, detail=str(e))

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
    except Exception as e: raise HTTPException(500, str(e))
    
@app.get("/reports/download")
def download_excel(start_date: str, end_date: str):
    try:
        excel_file = generate_excel_bytes(start_date, end_date)
        return Response(content=excel_file, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", headers={'Content-Disposition': 'attachment; filename="Laporan_Keuangan.xlsx"'})
    except Exception as e: raise HTTPException(status_code=500, detail=str(e))

@app.get("/ledger")
def get_ledger(account_code: str, start_date: str, end_date: str):
    try:
        prev_res = supabase.table("journal_lines").select("debit_amount, credit_amount, journal_entries!inner(transaction_date)").eq("account_code", account_code).lt("journal_entries.transaction_date", start_date).execute()
        
        saldo_awal = 0
        is_debit_normal = account_code[0] in ['1', '5', '6', '9']
        for row in prev_res.data:
            val = row['debit_amount'] - row['credit_amount']
            saldo_awal += val if is_debit_normal else -val

        # PERUBAHAN: Menambahkan 'entry_type' ke dalam query
        lines_res = supabase.table("journal_lines").select("*, journal_entries!inner(id, transaction_date, description, invoice_number:reference_id, entry_type)").eq("account_code", account_code).gte("journal_entries.transaction_date", start_date).lte("journal_entries.transaction_date", end_date).order("journal_entries(transaction_date)", desc=False).execute()
        
        transactions = [{"journal_id": None, "entry_type": None, "date": start_date, "description": "Saldo Awal", "ref": "-", "debit": 0, "credit": 0, "balance": saldo_awal}]
        running = saldo_awal
        
        for item in lines_res.data:
            d, c = item['debit_amount'], item['credit_amount']
            val = d - c
            running += val if is_debit_normal else -val
            transactions.append({
                "journal_id": item['journal_entries']['id'],
                "entry_type": item['journal_entries']['entry_type'], # Menangkap entry_type
                "date": item['journal_entries']['transaction_date'],
                "description": item['journal_entries']['description'],
                "ref": str(item['journal_entries'].get('invoice_number') or "-"),
                "debit": d, "credit": c, "balance": running
            })
        return {"account_code": account_code, "transactions": transactions}
    except Exception as e: raise HTTPException(500, str(e))

@app.get("/journal-entries/{id}")
def get_journal_entry(id: int):
    try:
        res = supabase.table("journal_entries").select("*, journal_lines(*)").eq("id", id).single().execute()
        if not res.data: raise HTTPException(404, "Jurnal tidak ditemukan")
        return res.data
    except Exception as e: raise HTTPException(500, str(e))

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
        print(f"🚨 ERROR FATAL GET /journal: {e}")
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
    except Exception as e: raise HTTPException(500, str(e))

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