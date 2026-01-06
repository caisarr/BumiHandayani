"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  Plus,
  Trash2,
  X,
  Pencil,
  ClipboardList,
  Loader2,
  LayoutGrid,
  Search,
} from "lucide-react";

// --- DAFTAR KATEGORI SESUAI SPREADSHEET ---
const CATEGORIES = [
  "SEMUA",
  "KARBOHIDRAT",
  "BUMBU",
  "SAYUR",
  "PROTEIN",
  "KEDELAI",
  "BUAH",
  "SNACK",
  "OPERASIONAL",
  "LAINNYA",
];

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // --- STATE BARU UNTUK FILTER KATEGORI ---
  const [selectedCategory, setSelectedCategory] = useState("SEMUA");
  const [searchQuery, setSearchQuery] = useState("");

  // --- STATE MODALS & EDIT ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOpnameModalOpen, setIsOpnameModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  // --- STATE FORM (TAMBAH category) ---
  const [formData, setFormData] = useState({
    name: "",
    category: "LAINNYA", // Default category
    unit: "pcs",
    price: 0,
    cost_price: 0,
    stock: 0,
    opening_balance_account: "3-1100",
  });

  const [opnameData, setOpnameData] = useState({
    id: 0,
    name: "",
    current_stock: 0,
    unit: "",
    actual_stock: 0,
    description: "",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().getTime();
      const [resProd, resAcc] = await Promise.all([
        api.get(`/products?limit=1000&_t=${timestamp}`),
        api.get(`/accounts?_t=${timestamp}`),
      ]);
      setProducts(resProd.data);

      const validAccounts = resAcc.data.filter(
        (a: any) =>
          a.account_code.startsWith("1-1") ||
          a.account_code.startsWith("2-1") ||
          a.account_code.startsWith("3-1")
      );
      setAccounts(validAccounts);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- FILTER PRODUK BERDASARKAN TAB YANG DIPILIH & PENCARIAN ---
  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      selectedCategory === "SEMUA" ||
      (p.category || "LAINNYA") === selectedCategory;
    const matchesSearch = (p.name || "")
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const resetForm = () => {
    setFormData({
      name: "",
      category: "LAINNYA",
      unit: "pcs",
      price: 0,
      cost_price: 0,
      stock: 0,
      opening_balance_account: "3-1100", // Default Modal Awal (Equity)
    });
    setIsEditing(false);
    setEditId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    // Jika sedang di tab tertentu (bukan SEMUA), set kategori otomatis
    if (selectedCategory !== "SEMUA") {
      setFormData((prev) => ({ ...prev, category: selectedCategory }));
    }
    setIsModalOpen(true);
  };

  const handleEditClick = (product: any) => {
    setFormData({
      name: product.name,
      category: product.category || "LAINNYA",
      unit: product.unit,
      price: product.price,
      cost_price: product.cost_price,
      stock: product.stock,
      opening_balance_account: "3-1100",
    });
    setEditId(product.id);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return alert("Nama wajib diisi");

    try {
      if (isEditing && editId) {
        await api.put(`/products/${editId}`, {
          name: formData.name,
          category: formData.category,
          unit: formData.unit,
          price: formData.price,
          cost_price: formData.cost_price,
        });
        alert("✅ Produk Berhasil Diupdate!");
      } else {
        await api.post("/products", formData);
        alert("✅ Produk Berhasil Ditambah!");
      }
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      alert("Gagal: " + (error.response?.data?.detail || "Error backend"));
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin hapus produk ini?")) return;
    try {
      await api.delete(`/products/${id}`);
      fetchData();
    } catch {
      alert("Gagal menghapus (mungkin sudah ada transaksi)");
    }
  };

  // ... (handleOpnameClick & handleOpnameSubmit TETAP SAMA seperti sebelumnya) ...
  const handleOpnameClick = (product: any) => {
    setOpnameData({
      id: product.id,
      name: product.name,
      current_stock: product.stock,
      unit: product.unit,
      actual_stock: product.stock,
      description: "",
    });
    setIsOpnameModalOpen(true);
  };

  const handleOpnameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirm("Pastikan jumlah fisik sudah benar. Lanjutkan?")) return;
    try {
      await api.post("/inventory/adjust", {
        product_id: opnameData.id,
        actual_stock: opnameData.actual_stock,
        description: opnameData.description,
        transaction_date: new Date().toISOString().split("T")[0],
      });
      alert("✅ Stok berhasil disesuaikan!");
      setIsOpnameModalOpen(false);
      fetchData();
    } catch (error: any) {
      alert("Gagal: " + (error.response?.data?.detail || "Error backend"));
    }
  };

  const handleNumberChange = (field: string, value: string) => {
    const val = value === "" ? 0 : parseFloat(value);
    setFormData({ ...formData, [field]: val });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Stok Gudang</h1>
            <p className="text-slate-500">Manajemen master data & kategori</p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-200 transition"
          >
            <Plus size={20} /> Tambah Produk
          </button>
        </div>

        {/* SEARCH BAR */}
        <div className="relative mb-6">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Cari nama produk..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* --- TABS KATEGORI (SEPERTI SPREADSHEET) --- */}
        <div className="mb-6 overflow-x-auto pb-2">
          <div className="flex space-x-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-slate-800 text-white shadow-md"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Tabel Produk */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[300px]">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-4 font-bold text-slate-600">Nama Produk</th>
                <th className="p-4 font-bold text-slate-600">Kategori</th>
                <th className="p-4 font-bold text-slate-600 text-center">
                  Stok
                </th>
                <th className="p-4 font-bold text-slate-600 text-right">
                  Harga Jual
                </th>
                <th className="p-4 font-bold text-slate-600 text-right">
                  Harga Modal
                </th>
                <th className="p-4 font-bold text-slate-600 text-center">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!loading &&
                filteredProducts.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="p-4 font-medium text-slate-800">{p.name}</td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        {p.category || "-"}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          p.stock < 10
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {p.stock} {p.unit}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      Rp {p.price.toLocaleString()}
                    </td>
                    <td className="p-4 text-right text-slate-500">
                      Rp {p.cost_price.toLocaleString()}
                    </td>
                    <td className="p-4 text-center flex justify-center gap-2">
                      <button
                        onClick={() => handleOpnameClick(p)}
                        title="Stock Opname"
                        className="text-amber-600 hover:text-amber-800 bg-amber-50 p-2 rounded-lg"
                      >
                        <ClipboardList size={18} />
                      </button>
                      <button
                        onClick={() => handleEditClick(p)}
                        title="Edit Produk"
                        className="text-blue-400 hover:text-blue-600 bg-blue-50 p-2 rounded-lg"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        title="Hapus Produk"
                        className="text-red-400 hover:text-red-600 bg-red-50 p-2 rounded-lg"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {/* LOADING & EMPTY STATES */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 animate-pulse">
              <Loader2 size={40} className="animate-spin mb-4 text-blue-500" />
              <p>Sedang memuat data...</p>
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <div className="p-20 text-center text-slate-400 flex flex-col items-center">
              <div className="bg-slate-100 p-4 rounded-full mb-4">
                <LayoutGrid size={32} className="text-slate-300" />
              </div>
              <p className="mb-2 text-lg font-bold">
                Tidak ada produk di kategori ini.
              </p>
              <p className="text-sm">
                Pilih kategori lain atau klik "Tambah Produk".
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL EDIT / TAMBAH */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800">
                {isEditing ? "Edit Produk" : "Produk Baru"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* INPUT NAMA & KATEGORI */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Nama Produk
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Contoh: Beras Premium"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>

                {/* PILIHAN KATEGORI */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Kategori
                  </label>
                  <select
                    className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                  >
                    {CATEGORIES.filter((c) => c !== "SEMUA").map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Satuan
                  </label>
                  <input
                    type="text"
                    className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Pcs/Kg"
                    value={formData.unit}
                    onChange={(e) =>
                      setFormData({ ...formData, unit: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* HARGA */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Harga Beli (HPP)
                  </label>
                  <input
                    type="number"
                    className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.cost_price}
                    onChange={(e) =>
                      handleNumberChange("cost_price", e.target.value)
                    }
                    onFocus={(e) => e.target.select()}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Harga Jual
                  </label>
                  <input
                    type="number"
                    className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.price}
                    onChange={(e) =>
                      handleNumberChange("price", e.target.value)
                    }
                    onFocus={(e) => e.target.select()}
                  />
                </div>
              </div>

              {/* SETUP STOK AWAL (Hanya muncul saat Add New) */}
              {!isEditing && (
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 space-y-4">
                  <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                    Setup Stok Awal
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                        Stok Saat Ini
                      </label>
                      <input
                        type="number"
                        className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-amber-500"
                        value={formData.stock}
                        onChange={(e) =>
                          handleNumberChange("stock", e.target.value)
                        }
                        onFocus={(e) => e.target.select()}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                        Sumber Stok (Kredit)
                      </label>
                      <select
                        className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                        value={formData.opening_balance_account}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            opening_balance_account: e.target.value,
                          })
                        }
                      >
                        {accounts.map((acc, idx) => (
                          <option
                            key={acc.account_code || idx}
                            value={acc.account_code}
                          >
                            {acc.account_code} - {acc.account_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl mt-4">
                {isEditing ? "Simpan Perubahan" : "Simpan Produk"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL STOCK OPNAME (Tetap Sama) */}
      {isOpnameModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          {/* ... Konten Modal Opname tidak berubah ... */}
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            {/* ... (Copy paste isi modal opname dari kode sebelumnya di sini jika perlu, atau biarkan sama) ... */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-amber-50">
              <div>
                <h3 className="font-bold text-lg text-amber-900">
                  Stock Opname
                </h3>
                <p className="text-xs text-amber-700">
                  Penyesuaian stok fisik gudang
                </p>
              </div>
              <button
                onClick={() => setIsOpnameModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleOpnameSubmit} className="p-6 space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500 uppercase font-bold">
                  Produk
                </p>
                <p className="text-lg font-bold text-slate-800">
                  {opnameData.name}
                </p>
                <div className="flex justify-between mt-2 text-sm">
                  <span className="text-slate-500">Stok Sistem:</span>
                  <span className="font-mono font-bold">
                    {opnameData.current_stock} {opnameData.unit}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Stok Fisik (Actual)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  className="w-full border-2 border-amber-200 rounded-lg p-3 text-lg font-bold text-center outline-none focus:ring-2 focus:ring-amber-500"
                  value={opnameData.actual_stock}
                  onChange={(e) =>
                    setOpnameData({
                      ...opnameData,
                      actual_stock: parseFloat(e.target.value) || 0,
                    })
                  }
                  onFocus={(e) => e.target.select()}
                />
              </div>
              <div
                className={`text-center p-2 rounded-lg text-sm font-bold ${
                  opnameData.actual_stock - opnameData.current_stock < 0
                    ? "bg-red-100 text-red-700"
                    : opnameData.actual_stock - opnameData.current_stock > 0
                    ? "bg-green-100 text-green-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                Selisih:{" "}
                {(opnameData.actual_stock - opnameData.current_stock).toFixed(
                  2
                )}{" "}
                {opnameData.unit}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Keterangan
                </label>
                <textarea
                  className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  rows={2}
                  placeholder="Alasan selisih..."
                  value={opnameData.description}
                  onChange={(e) =>
                    setOpnameData({
                      ...opnameData,
                      description: e.target.value,
                    })
                  }
                ></textarea>
              </div>
              <button className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-amber-200">
                Simpan Penyesuaian
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
