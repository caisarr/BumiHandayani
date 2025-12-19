"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import { Package, Plus, Save, Search, ArrowLeft } from "lucide-react";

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

  // Form State untuk Produk Baru
  const [newName, setNewName] = useState("");
  const [newUnit, setNewUnit] = useState("Kg"); // Default satuan
  const [newStock, setNewStock] = useState("0");
  const [newPrice, setNewPrice] = useState("0");
  const [newCost, setNewCost] = useState("0");

  // Fetch Data
  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:8000/products");
      setProducts(res.data);
    } catch (err) {
      console.error(err);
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
      await axios.post("http://localhost:8000/products", {
        name: newName,
        unit: newUnit,
        stock: parseFloat(newStock),
        price: parseFloat(newPrice),
        cost_price: parseFloat(newCost),
      });
      alert("✅ Produk Berhasil Ditambahkan!");
      fetchProducts(); // Refresh tabel
      // Reset Form
      setNewName("");
      setNewStock("0");
      setNewPrice("0");
      setNewCost("0");
    } catch (error) {
      alert("Gagal menyimpan produk.");
    } finally {
      setLoading(false);
    }
  };

  // Filter Pencarian
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-800">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="bg-white p-2 rounded shadow hover:bg-gray-100"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Gudang Bahan Baku
              </h1>
              <p className="text-sm text-gray-500">
                Kelola master produk, satuan, dan stok awal.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* KOLOM KIRI: Form Tambah Produk */}
          <div className="md:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 sticky top-4">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-blue-900">
                <Plus size={20} /> Tambah Item Baru
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">
                    Nama Bahan/Produk
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Beras Pandan Wangi"
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">
                    Satuan (Unit)
                  </label>
                  {/* Input Text bebas, atau bisa diganti Dropdown jika mau strict */}
                  <input
                    type="text"
                    list="units"
                    placeholder="Kg / Liter / Ikat / Karung"
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                  />
                  {/* Saran Satuan */}
                  <datalist id="units">
                    <option value="Kg" />
                    <option value="Liter" />
                    <option value="Pcs" />
                    <option value="Ikat" />
                    <option value="Karung" />
                    <option value="Karton" />
                  </datalist>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">
                      Harga Beli (Modal)
                    </label>
                    <input
                      type="number"
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newCost}
                      onChange={(e) => setNewCost(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">
                      Harga Jual
                    </label>
                    <input
                      type="number"
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">
                    Stok Awal
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.01" // PENTING: Agar bisa desimal
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                    />
                    <span className="text-sm font-bold text-gray-400">
                      {newUnit}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg mt-4 shadow transition"
                >
                  {loading ? "Menyimpan..." : "Simpan Produk"}
                </button>
              </div>
            </div>
          </div>

          {/* KOLOM KANAN: Tabel Daftar Produk */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
              <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                <h2 className="font-bold text-gray-700">
                  Stok Gudang Saat Ini
                </h2>
                <div className="relative">
                  <Search
                    className="absolute left-3 top-2.5 text-gray-400"
                    size={16}
                  />
                  <input
                    type="text"
                    placeholder="Cari bahan..."
                    className="pl-10 pr-4 py-2 border rounded-full text-sm focus:outline-none focus:border-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-blue-900 text-white uppercase text-xs">
                    <tr>
                      <th className="p-4">Nama Bahan</th>
                      <th className="p-4">Satuan</th>
                      <th className="p-4 text-right">Stok</th>
                      <th className="p-4 text-right">Harga Modal</th>
                      <th className="p-4 text-right">Harga Jual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-blue-50 transition">
                        <td className="p-4 font-semibold text-gray-800">
                          {p.name}
                        </td>
                        <td className="p-4">
                          <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs font-bold">
                            {p.unit || "Unit"}
                          </span>
                        </td>
                        <td
                          className={`p-4 text-right font-bold ${
                            p.stock <= 5 ? "text-red-600" : "text-green-600"
                          }`}
                        >
                          {p.stock.toLocaleString("id-ID")}
                        </td>
                        <td className="p-4 text-right text-gray-500">
                          Rp {p.cost_price.toLocaleString()}
                        </td>
                        <td className="p-4 text-right text-gray-800">
                          Rp {p.price.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="p-8 text-center text-gray-400"
                        >
                          Data tidak ditemukan.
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
