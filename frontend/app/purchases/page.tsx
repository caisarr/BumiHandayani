"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios"; // ✅ PERBAIKAN 1: Pakai API secure
import Link from "next/link";
import { Plus, Trash2, Save, ArrowLeft, ShoppingCart } from "lucide-react";

type Product = { id: number; name: string; cost_price: number };
type Supplier = { id: number; name: string };
type Account = { account_code: string; account_name: string };
type Row = { product_id: string; qty: number; cost: number; subtotal: number };

export default function PurchasePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);

  // Form
  const [purchNumber, setPurchNumber] = useState("PUR/Loading...");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  // Kita simpan supplier pertama secara otomatis, tanpa menampilkannya di UI
  const [defaultSupplierId, setDefaultSupplierId] = useState<string>("");
  const [paymentAccount, setPaymentAccount] = useState("1-1100"); // Default Kas Besar

  const [rows, setRows] = useState<Row[]>([
    { product_id: "", qty: 1, cost: 0, subtotal: 0 },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // ✅ PERBAIKAN 2: Hapus http://localhost:8000 dan ganti axios dengan api
        const pRes = await api.get("/products");
        const sRes = await api.get("/suppliers");
        const aRes = await api.get("/accounts");

        // --- AMBIL NOMOR OTOMATIS DARI BACKEND ---
        try {
          const nRes = await api.get("/purchases/next-number");
          if (nRes.data.next_number) setPurchNumber(nRes.data.next_number);
        } catch (e) {
          console.log("Gagal ambil nomor otomatis");
          setPurchNumber("PUR/MANUAL");
        }
        // -----------------------------------------

        setProducts(pRes.data);
        setSuppliers(sRes.data);

        // LOGIC BARU: Otomatis pilih supplier pertama jika ada
        if (sRes.data && sRes.data.length > 0) {
          setDefaultSupplierId(sRes.data[0].id.toString());
        }

        // Filter akun hanya tipe Asset (Kas/Bank) utk pembayaran
        const cashAccounts = aRes.data.filter((a: any) =>
          a.account_code.startsWith("1-11")
        );
        setAccounts(cashAccounts);
      } catch (err) {
        console.error("Gagal konek backend", err);
      }
    };
    fetchData();
  }, []);

  const updateRow = (index: number, field: keyof Row, value: any) => {
    const newRows = [...rows];
    // @ts-ignore
    newRows[index][field] = value;

    // Jika ganti produk, ambil harga beli terakhir (cost_price)
    if (field === "product_id") {
      const prod = products.find((p) => p.id.toString() === value);
      if (prod) {
        newRows[index].cost = prod.cost_price;
      }
    }
    newRows[index].subtotal = newRows[index].qty * newRows[index].cost;
    setRows(newRows);
  };

  const addRow = () =>
    setRows([...rows, { product_id: "", qty: 1, cost: 0, subtotal: 0 }]);
  const removeRow = (index: number) =>
    setRows(rows.filter((_, i) => i !== index));
  const grandTotal = rows.reduce((acc, curr) => acc + curr.subtotal, 0);

  const handleSubmit = async () => {
    // Validasi sederhana: Pastikan ada supplier di database (walau hidden)
    if (!defaultSupplierId) {
      return alert(
        "Gagal: Tidak ada data Supplier di database (Master Data kosong)."
      );
    }

    setLoading(true);

    const payload = {
      contact_id: parseInt(defaultSupplierId), // Gunakan ID otomatis
      purchase_number: purchNumber,
      transaction_date: date,
      payment_account: paymentAccount,
      items: rows.map((r) => ({
        product_id: parseInt(r.product_id),
        quantity: r.qty,
        cost: r.cost,
      })),
    };

    try {
      // ✅ PERBAIKAN 3: Gunakan api.post dan hapus localhost
      await api.post("/purchases", payload);
      alert("✅ Stok Berhasil Ditambahkan!");
      window.location.reload();
    } catch (error: any) {
      // Tambahkan error handling yang lebih baik
      const errMsg = error.response?.data?.detail || "Gagal menyimpan data.";
      alert(errMsg);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-800">
      <div className="max-w-5xl mx-auto bg-white shadow-xl rounded-xl overflow-hidden">
        {/* Header Ungu */}
        <div className="bg-purple-700 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="bg-purple-800 p-2 rounded hover:bg-purple-600 transition"
            >
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-2xl font-bold">Pembelian Barang (Restock)</h1>
          </div>
          <ShoppingCart size={24} />
        </div>

        <div className="p-8">
          {/* PERUBAHAN GRID: grid-cols-4 menjadi grid-cols-3 karena Supplier dihapus */}
          <div className="grid grid-cols-3 gap-6 mb-8 bg-purple-50 p-4 rounded-lg">
            {/* Input Supplier DIHAPUS dari UI, tapi logic tetap jalan di background */}

            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                No. Nota (Otomatis)
              </label>
              <input
                type="text"
                className="w-full border p-2 rounded bg-gray-100 font-bold text-gray-700"
                value={purchNumber}
                readOnly
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                Tanggal Transaksi
              </label>
              <input
                type="date"
                className="w-full border p-2 rounded"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                Sumber Dana (Bayar Pakai)
              </label>
              <select
                className="w-full border p-2 rounded"
                value={paymentAccount}
                onChange={(e) => setPaymentAccount(e.target.value)}
              >
                {accounts.map((a) => (
                  <option key={a.account_code} value={a.account_code}>
                    {a.account_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <table className="w-full mb-6">
            <thead>
              <tr className="bg-gray-100 text-left text-sm uppercase">
                <th className="p-3">Produk / Barang</th>
                <th className="p-3 w-24 text-center">Qty</th>
                <th className="p-3 w-40 text-right">Harga Beli (@)</th>
                <th className="p-3 w-40 text-right">Subtotal</th>
                <th className="p-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((row, idx) => (
                <tr key={idx}>
                  <td className="p-2">
                    <select
                      className="w-full border p-2 rounded"
                      value={row.product_id}
                      onChange={(e) =>
                        updateRow(idx, "product_id", e.target.value)
                      }
                    >
                      <option value="">-- Pilih Produk --</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      step="0.01"
                      className="w-full border p-2 rounded text-center font-bold"
                      value={row.qty}
                      onChange={(e) =>
                        updateRow(idx, "qty", parseFloat(e.target.value) || 0)
                      }
                    />
                  </td>
                  <td className="p-2 text-right text-gray-600">
                    Rp {row.cost.toLocaleString()}
                  </td>
                  <td className="p-2 text-right font-bold text-gray-800">
                    Rp {row.subtotal.toLocaleString()}
                  </td>
                  <td className="p-2 text-center">
                    <button
                      onClick={() => removeRow(idx)}
                      className="text-red-400 hover:text-red-600 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            onClick={addRow}
            className="flex items-center gap-2 text-purple-600 font-bold mb-8 hover:bg-purple-50 p-2 rounded-lg transition"
          >
            <Plus size={18} /> Tambah Baris
          </button>

          <div className="border-t pt-6 flex justify-between items-center">
            <div className="text-gray-400 text-sm italic">
              * Stok produk akan bertambah otomatis setelah disimpan.
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-sm text-gray-500">Total Restock</p>
                <p className="text-3xl font-bold text-purple-900">
                  Rp {grandTotal.toLocaleString()}
                </p>
              </div>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2 transition disabled:opacity-50"
              >
                <Save size={20} /> {loading ? "Menyimpan..." : "Simpan Stok"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
