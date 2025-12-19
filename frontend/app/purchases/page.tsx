"use client";
import { useState, useEffect } from "react";
import axios from "axios";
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
  const [purchNumber, setPurchNumber] = useState("PUR/2025/001");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [paymentAccount, setPaymentAccount] = useState("1-1100"); // Default Kas Besar

  const [rows, setRows] = useState<Row[]>([
    { product_id: "", qty: 1, cost: 0, subtotal: 0 },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const pRes = await axios.get("http://localhost:8000/products");
        const sRes = await axios.get("http://localhost:8000/suppliers");
        const aRes = await axios.get("http://localhost:8000/accounts");

        // --- AMBIL NOMOR OTOMATIS DARI BACKEND ---
        try {
          const nRes = await axios.get(
            "http://localhost:8000/purchases/next-number"
          );
          if (nRes.data.next_number) setPurchNumber(nRes.data.next_number);
        } catch (e) {
          console.log("Gagal ambil nomor otomatis");
        }
        // -----------------------------------------

        setProducts(pRes.data);
        setSuppliers(sRes.data);
        // Filter akun hanya tipe Asset (Kas/Bank) utk pembayaran
        const cashAccounts = aRes.data.filter((a: any) =>
          a.account_code.startsWith("1-11")
        );
        setAccounts(cashAccounts);
      } catch (err) {
        alert("Gagal konek backend");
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
    if (!selectedSupplier) return alert("Pilih Supplier!");
    setLoading(true);

    const payload = {
      contact_id: parseInt(selectedSupplier),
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
      await axios.post("http://localhost:8000/purchases", payload);
      alert("✅ Pembelian Berhasil! Stok Bertambah.");
      // Refresh halaman atau reset form & ambil nomor baru
      window.location.reload();
    } catch (error) {
      alert("Gagal menyimpan.");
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
          <div className="grid grid-cols-4 gap-6 mb-8 bg-purple-50 p-4 rounded-lg">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                Supplier
              </label>
              <select
                className="w-full border p-2 rounded"
                value={selectedSupplier}
                onChange={(e) => setSelectedSupplier(e.target.value)}
              >
                <option value="">-- Pilih --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                Bayar Pakai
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
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                No. Nota (Otomatis)
              </label>
              <input
                type="text"
                className="w-full border p-2 rounded bg-gray-100"
                value={purchNumber}
                readOnly
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                Tanggal
              </label>
              <input
                type="date"
                className="w-full border p-2 rounded"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <table className="w-full mb-6">
            <thead>
              <tr className="bg-gray-100 text-left text-sm uppercase">
                <th className="p-3">Produk</th>
                <th className="p-3 w-24">Qty</th>
                <th className="p-3 w-40 text-right">Harga Beli</th>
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
                      <option value="">Pilih Produk...</option>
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
                      step="0.01" // Agar browser menampilkan panah desimal
                      className="w-full border p-2 rounded text-center"
                      value={row.qty}
                      onChange={(e) =>
                        // PERBAIKAN: Gunakan parseFloat agar bisa desimal (1.5)
                        updateRow(idx, "qty", parseFloat(e.target.value) || 0)
                      }
                    />
                  </td>
                  <td className="p-2 text-right text-gray-600">
                    Rp {row.cost.toLocaleString()}
                  </td>
                  <td className="p-2 text-right font-bold">
                    Rp {row.subtotal.toLocaleString()}
                  </td>
                  <td className="p-2 text-center">
                    <button
                      onClick={() => removeRow(idx)}
                      className="text-red-400"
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
            className="flex items-center gap-2 text-purple-600 font-semibold mb-8"
          >
            <Plus size={18} /> Tambah Baris
          </button>

          <div className="border-t pt-6 flex justify-between items-center">
            <div className="text-gray-400 text-sm">
              Stok barang akan otomatis bertambah
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-sm text-gray-500">Total Pembelian</p>
                <p className="text-3xl font-bold text-purple-900">
                  Rp {grandTotal.toLocaleString()}
                </p>
              </div>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2"
              >
                <Save size={20} />{" "}
                {loading ? "Menyimpan..." : "Simpan Pembelian"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
