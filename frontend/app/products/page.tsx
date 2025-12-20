"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios"; // ✅ Menggunakan API secure
import Link from "next/link";
import { Plus, Search, ArrowLeft, Package } from "lucide-react";

type Product = {
  id: number;
  name: string;
  unit: string;
  stock: number;
  price: number;
  cost_price: number;
};

export default function ProductPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Form State
  const [newName, setNewName] = useState("");
  const [newUnit, setNewUnit] = useState("Kg");
  const [newStock, setNewStock] = useState("0");
  const [newPrice, setNewPrice] = useState("0");
  const [newCost, setNewCost] = useState("0");

  // Fetch Data
  const fetchProducts = async () => {
    try {
      // ✅ Panggil API tanpa localhost
      const res = await api.get("/products");
      setProducts(res.data);
    } catch (err) {
      console.error("Gagal load produk:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Simpan Produk Baru
  const handleSave = async () => {
    if (!newName) return alert("Nama Produk wajib diisi!");
    setLoading(true);
    try {
      await api.post("/products", {
        name: newName,
        unit: newUnit,
        stock: parseFloat(newStock),
        price: parseFloat(newPrice),
        cost_price: parseFloat(newCost),
      });
      alert("✅ Produk Berhasil Ditambahkan!");
      fetchProducts();

      // Reset Form
      setNewName("");
      setNewStock("0");
      setNewPrice("0");
      setNewCost("0");
    } catch (error: any) {
      console.error(error);
      alert(error.response?.data?.detail || "Gagal menyimpan produk.");
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-200 hover:bg-slate-100 transition"
          >
            <ArrowLeft size={20} className="text-slate-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Package className="text-blue-600" /> Gudang & Produk
            </h1>
            <p className="text-sm text-slate-500">
              Kelola master data, stok awal, dan harga.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* KOLOM KIRI: Form Tambah */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 sticky top-6">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800 border-b pb-3 border-slate-100">
                <Plus size={18} className="text-blue-600" /> Input Produk Baru
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Nama Produk
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Gula Pasir"
                    className="w-full mt-1 border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Satuan
                  </label>
                  <input
                    type="text"
                    list="units"
                    placeholder="Pcs / Kg / Pack"
                    className="w-full mt-1 border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                  />
                  <datalist id="units">
                    <option value="Kg" />
                    <option value="Liter" />
                    <option value="Pcs" />
                    <option value="Karton" />
                    <option value="Pack" />
                  </datalist>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Modal (HPP)
                    </label>
                    <input
                      type="number"
                      className="w-full mt-1 border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                      value={newCost}
                      onChange={(e) => setNewCost(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Harga Jual
                    </label>
                    <input
                      type="number"
                      className="w-full mt-1 border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Stok Awal
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="number"
                      step="0.01"
                      className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                    />
                    <span className="text-sm font-bold text-slate-400 bg-slate-100 px-3 py-2.5 rounded-lg border border-slate-200">
                      {newUnit || "-"}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl mt-6 shadow-lg shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-70"
                >
                  {loading ? "Menyimpan..." : "Simpan Data"}
                </button>
              </div>
            </div>
          </div>

          {/* KOLOM KANAN: Tabel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-slate-50/50">
                <h2 className="font-bold text-slate-700">Daftar Stok</h2>
                <div className="relative w-full sm:w-64">
                  <Search
                    className="absolute left-3 top-2.5 text-slate-400"
                    size={18}
                  />
                  <input
                    type="text"
                    placeholder="Cari produk..."
                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">Produk</th>
                      <th className="px-6 py-4">Satuan</th>
                      <th className="px-6 py-4 text-right">Stok</th>
                      <th className="px-6 py-4 text-right">Modal</th>
                      <th className="px-6 py-4 text-right">Jual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((p) => (
                      <tr
                        key={p.id}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-6 py-4 font-semibold text-slate-800">
                          {p.name}
                        </td>
                        <td className="px-6 py-4 text-slate-500">{p.unit}</td>
                        <td
                          className={`px-6 py-4 text-right font-bold ${
                            p.stock <= 5 ? "text-red-600" : "text-green-600"
                          }`}
                        >
                          {p.stock.toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4 text-right text-slate-500">
                          {p.cost_price.toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4 text-right text-slate-800">
                          {p.price.toLocaleString("id-ID")}
                        </td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="p-8 text-center text-slate-400 italic"
                        >
                          Belum ada data produk.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
