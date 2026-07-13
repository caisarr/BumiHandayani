"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Save,
  ArrowLeft,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import SearchableSelect from "@/components/SearchableSelect";

type Product = { id: number; name: string; cost_price: number; price: number };
type Account = { account_code: string; account_name: string };
type Row = {
  product_id: string;
  qty: number;
  cost: number;
  subtotal: number;
  cost_price?: number;
};

export default function PurchasePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);

  // Form State
  const [purchNumber, setPurchNumber] = useState("Loading...");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentAccount, setPaymentAccount] = useState("1-KAS");

  const [rows, setRows] = useState<Row[]>([
    { product_id: "", qty: 1, cost: 0, subtotal: 0 },
  ]);
  const [loading, setLoading] = useState(false);

  // Fungsi Fetch Initial Data (Dipisah agar bisa dipanggil ulang saat reset)
  const fetchInitialData = async () => {
    try {
      const pRes = await api.get("/products");
      setProducts(pRes.data);
      // Hardcode opsi pembayaran karena kita menyederhanakan sistem akuntansi
      setAccounts([
        { account_code: "1-KAS", account_name: "Kas Tunai (Lunas)" },
        { account_code: "2-HUTANG", account_name: "Hutang Supplier (Belum Lunas)" }
      ]);
      generateNumber();
    } catch (err) {
      console.error("Gagal konek backend", err);
      toast.error("Gagal memuat data awal");
    }
  };

  const generateNumber = async () => {
    try {
      const nRes = await api.get("/purchases/next-number");
      if (nRes.data.next_number) setPurchNumber(nRes.data.next_number);
    } catch (e) {
      setPurchNumber(`PUR-${Date.now()}`);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const productOptions = products.map(p => ({ value: String(p.id), label: p.name }));

  const updateRow = (index: number, field: keyof Row, value: any) => {
    const newRows = [...rows];
    // @ts-ignore
    newRows[index][field] = value;

    if (field === "product_id") {
      const prod = products.find((p) => p.id.toString() === value);
      if (prod) {
        newRows[index].cost = prod.cost_price;
        newRows[index].cost_price = prod.cost_price;
      }
    }

    if (field === "cost") {
      newRows[index].cost_price = value;
    }

    newRows[index].subtotal = newRows[index].qty * newRows[index].cost;
    setRows(newRows);
  };

  const addRow = () =>
    setRows([...rows, { product_id: "", qty: 1, cost: 0, subtotal: 0 }]);
  const removeRow = (index: number) =>
    setRows(rows.filter((_, i) => i !== index));
  const grandTotal = rows.reduce((acc, curr) => acc + curr.subtotal, 0);

  // 2. Reset Form Function
  const resetForm = () => {
    setRows([{ product_id: "", qty: 1, cost: 0, subtotal: 0 }]);
    setDate(new Date().toISOString().split("T")[0]);
    generateNumber(); // Generate nomor baru
  };

  const handleSubmit = async () => {
    // Validasi sederhana
    if (rows.some((r) => !r.product_id || r.qty <= 0)) {
      return toast.error("Pastikan semua produk dipilih dan jumlah > 0");
    }

    setLoading(true);
    const toastId = toast.loading("Menyimpan Stok...");

    const payload = {
      purchase_number: purchNumber,
      transaction_date: date,
      payment_account: paymentAccount,
      items: rows.map((r) => ({
        product_id: parseInt(r.product_id),
        quantity: r.qty,
        cost: r.cost,
        cost_price: r.cost_price,
      })),
    };

    try {
      await api.post("/purchases", payload);
      toast.success("✅ Stok Berhasil Ditambahkan!", { id: toastId });

      // 3. Reset form tanpa reload
      resetForm();
    } catch (error: any) {
      const errMsg = error.response?.data?.detail || "Gagal menyimpan data.";
      toast.error(errMsg, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-5xl mx-auto">
        {/* HEADER */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              Pembelian (Restock)
            </h1>
            <p className="text-slate-500 text-sm">
              Input barang masuk dari supplier
            </p>
          </div>
        </div>

        <div className="glass-panel shadow-sm rounded-3xl border border-slate-200 overflow-hidden">
          {/* Form Header Info */}
          <div className="p-6 md:p-8 border-b border-slate-200/50 bg-slate-50/50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                  No. Nota / Ref
                </label>
                <div className="relative">
                  <input
                    type="text"
                    className="w-full border border-slate-300 p-2.5 rounded-lg bg-slate-100 font-bold text-slate-600 focus:outline-none cursor-not-allowed"
                    value={purchNumber}
                    readOnly
                  />
                  <button
                    onClick={generateNumber}
                    className="absolute right-2 top-2.5 text-slate-400 hover:text-blue-500"
                    title="Refresh Nomor"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                  Tanggal Transaksi
                </label>
                <input
                  type="date"
                  className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                  Sumber Dana (Kredit)
                </label>
                <SearchableSelect
                  value={paymentAccount}
                  onChange={(val) => setPaymentAccount(String(val))}
                  options={[
                    { value: "1-KAS", label: "Kas Tunai (Lunas)" },
                    { value: "2-HUTANG", label: "Hutang Supplier (Belum Lunas)" }
                  ]}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Tabel Items */}
          <div className="p-6 md:p-8">
            <div className="bg-transparent rounded-2xl border border-slate-200 overflow-hidden shadow-sm mb-6">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-200/60 text-left text-xs font-bold text-slate-500 uppercase">
                    <th className="p-4">Produk</th>
                    <th className="p-4 w-24 text-center">Qty</th>
                    <th className="p-4 w-32 text-right">Harga Beli</th>
                    <th className="p-4 w-32 text-right">Set Modal</th>
                    <th className="p-4 w-32 text-right">Subtotal</th>
                    <th className="p-4 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="p-3">
                        <SearchableSelect
                          value={row.product_id}
                          onChange={(val) => updateRow(idx, "product_id", String(val))}
                          options={productOptions}
                          placeholder="-- Pilih Produk --"
                        />
                        {products.find(
                          (p) => p.id.toString() === row.product_id
                        ) && (
                          <div className="text-[10px] text-slate-500 mt-1 px-1">
                            HPP Saat Ini:{" "}
                            <span className="font-mono font-bold">
                              Rp{" "}
                              {products
                                .find((p) => p.id.toString() === row.product_id)
                                ?.cost_price.toLocaleString()}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="0.01"
                          className="w-full border border-slate-300 p-2.5 rounded-lg text-center focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700"
                          value={row.qty}
                          onChange={(e) =>
                            updateRow(
                              idx,
                              "qty",
                              parseFloat(e.target.value) || 0
                            )
                          }
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          className="w-full border border-slate-300 p-2.5 rounded-lg text-right focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium"
                          value={row.cost}
                          onChange={(e) =>
                            updateRow(
                              idx,
                              "cost",
                              parseFloat(e.target.value) || 0
                            )
                          }
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          placeholder="Auto Avg"
                          className="w-full border border-slate-300 p-2.5 rounded-lg text-right focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-yellow-50"
                          value={row.cost_price || ""}
                          onChange={(e) =>
                            updateRow(
                              idx,
                              "cost_price",
                              e.target.value
                                ? parseFloat(e.target.value)
                                : undefined
                            )
                          }
                        />
                      </td>
                      <td className="p-3 text-right font-bold text-slate-800 font-mono text-sm">
                        Rp {row.subtotal.toLocaleString()}
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => removeRow(idx)}
                          className="text-slate-300 hover:text-red-500 p-2 rounded-lg transition"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              onClick={addRow}
              className="flex items-center gap-2 text-blue-600 font-bold mb-8 hover:bg-blue-50 px-4 py-2.5 rounded-lg transition border border-dashed border-blue-300 hover:border-blue-400 text-sm"
            >
              <Plus size={16} /> Tambah Item
            </button>

            {/* Footer Total & Action */}
            <div className="border-t border-slate-200/50 pt-6 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-slate-500 font-medium text-xs bg-slate-50/50 px-4 py-2 rounded-xl border border-slate-200/50">
                ℹ️ Stok akan bertambah otomatis setelah disimpan.
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Total Pembelian
                  </p>
                  <p className="text-2xl font-bold text-slate-900 font-mono">
                    Rp {grandTotal.toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-blue-200 flex items-center gap-2 transition disabled:bg-slate-300 disabled:shadow-none"
                >
                  {loading ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <Save size={20} />
                  )}
                  {loading ? "Menyimpan..." : "Simpan Stok"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
