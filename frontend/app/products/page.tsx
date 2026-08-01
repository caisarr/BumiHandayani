"use client";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { Plus, Trash2, X, Pencil, LayoutGrid, Search } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import CurrencyInput from "@/components/CurrencyInput";
import Pagination from "@/components/Pagination";
import SearchableSelect from "@/components/SearchableSelect";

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
const ITEMS_PER_PAGE = 20;

export default function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState("SEMUA");
  const [searchQuery, setSearchQuery] = useState("");

  // PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  // State Form
  const [formData, setFormData] = useState({
    name: "",
    category: "LAINNYA",
    unit: "pcs",
    price: 0,
    cost_price: 0,
    stock: 0,
    opening_balance_account: "3-1100",
    future_price: 0, 
    location: "", // <--- FIELD BARU FASE C
  });

  const {
    data: products = [],
    isLoading: loading,
    refetch: fetchData,
  } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await api.get("/products?limit=5000");
      return res.data;
    },
  });

  // --- FILTERING & PAGINATION LOGIC ---
  const filteredProducts = products.filter((p: any) => {
    const matchesCategory =
      selectedCategory === "SEMUA" ||
      (p.category || "LAINNYA") === selectedCategory;
    const matchesSearch = (p.name || "")
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery]);

  const resetForm = () => {
    setFormData({
      name: "",
      category: "LAINNYA",
      unit: "pcs",
      price: 0,
      cost_price: 0,
      stock: 0,
      opening_balance_account: "3-1100",
      future_price: 0, 
      location: "", 
    });
    setIsEditing(false);
    setEditId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    if (selectedCategory !== "SEMUA")
      setFormData((prev) => ({ ...prev, category: selectedCategory }));
    setIsModalOpen(true);
  };

  const handleEditClick = (product: any) => {
    setFormData({
      name: product.name,
      category: product.category || "LAINNYA",
      unit: product.unit,
      price: product.price,
      cost_price: product.cost_price,
      stock: 0,
      opening_balance_account: "3-1100",
      future_price: product.future_price || 0,
      location: product.location || "",
    });
    setEditId(product.id);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return toast.error("Nama wajib diisi");
    const toastId = toast.loading("Menyimpan...");
    try {
      if (isEditing && editId) {
        await api.put(`/products/${editId}`, { ...formData });
        toast.success("✅ Produk Diupdate!", { id: toastId });
      } else {
        await api.post("/products", formData);
        toast.success("✅ Produk Ditambah!", { id: toastId });
      }
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      toast.error(
        "Gagal: " + (error.response?.data?.detail || "Error backend"),
        { id: toastId },
      );
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin hapus produk ini?")) return;
    const toastId = toast.loading("Menghapus...");
    try {
      await api.delete(`/products/${id}`);
      toast.success("Dihapus", { id: toastId });
      fetchData();
    } catch {
      toast.error("Gagal hapus", { id: toastId });
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto">
        {/* ─── HEADER ─── */}
        <div className="flex flex-col md:flex-row flex-wrap justify-between items-start md:items-center mb-6 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
              <LayoutGrid size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Master Produk</h1>
              <p className="text-sm text-slate-400">{filteredProducts.length} item ditemukan</p>
            </div>
          </div>
          <button
            onClick={handleOpenAdd}
            className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-purple-500/25 hover:-translate-y-0.5 transition-all"
          >
            <Plus size={19} /> Tambah Produk
          </button>
        </div>

        {/* ─── SEARCH ─── */}
        <div className="relative mb-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
          <input
            type="text"
            placeholder="Cari nama produk..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-300/50 transition shadow-sm bg-white/80 backdrop-blur-sm text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* ─── CATEGORY PILLS ─── */}
        <div className="mb-5 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex space-x-2">
            {CATEGORIES.map((cat) => {
              const catColors: Record<string, string> = {
                SEMUA: "from-slate-600 to-slate-800",
                KARBOHIDRAT: "from-amber-400 to-orange-500",
                BUMBU: "from-red-400 to-rose-500",
                SAYUR: "from-emerald-400 to-green-500",
                PROTEIN: "from-blue-400 to-indigo-500",
                KEDELAI: "from-yellow-400 to-amber-500",
                BUAH: "from-pink-400 to-rose-500",
                SNACK: "from-purple-400 to-violet-500",
                OPERASIONAL: "from-teal-400 to-cyan-500",
                LAINNYA: "from-slate-400 to-slate-500",
              };
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-black whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? `bg-gradient-to-r ${catColors[cat] || "from-slate-600 to-slate-800"} text-white shadow-md scale-105`
                      : "bg-white text-slate-500 border border-slate-200 hover:border-slate-300 hover:shadow-sm"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* ─── TABLE ─── */}
        <div className="glass-panel rounded-3xl overflow-hidden min-h-[400px] flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[700px] table-premium">
              <thead>
                <tr className="text-xs font-black text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <th className="p-4 pl-5">Nama Produk</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4 text-right">Harga Jual</th>
                  <th className="p-4 text-right">Harga Modal</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [1, 2, 3, 4, 5].map((i) => (
                    <tr key={i}>
                      <td className="p-4">
                        <Skeleton className="w-[200px]" />
                      </td>
                      <td className="px-4 py-4">
                        <Skeleton className="w-[80px]" />
                      </td>
                      <td className="px-4 py-4">
                        <Skeleton className="w-[120px]" />
                      </td>
                      <td className="px-4 py-4">
                        <Skeleton className="w-[50px]" />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex justify-center">
                          <Skeleton className="w-[80px]" />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : paginatedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-slate-400">
                      <div className="flex flex-col items-center">
                        <div className="bg-slate-100 p-4 rounded-full mb-4">
                          <LayoutGrid size={32} className="text-slate-300" />
                        </div>
                        <p>Tidak ada produk.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedProducts.map((p: any) => (
                    <tr key={p.id} className="hover:bg-violet-50/40 transition-colors border-b border-slate-100 last:border-0">
                      <td className="p-4 pl-5">
                        <p className="font-bold text-slate-800 text-sm">{p.name}</p>
                        <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                          <span>/{p.unit}</span>
                          {p.location && (
                            <span className="badge badge-indigo">Lokasi: {p.location}</span>
                          )}
                          {p.future_price > 0 && (
                            <span className="badge badge-amber">Next: Rp {p.future_price.toLocaleString()}</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="badge badge-slate">{p.category || "-"}</span>
                      </td>
                      <td className="p-4 text-right text-sm font-black text-slate-800">
                        Rp {p.price.toLocaleString()}
                      </td>
                      <td className="p-4 text-right text-slate-500 text-sm font-semibold">
                        Rp {p.cost_price.toLocaleString()}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEditClick(p)}
                            className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id)}
                            className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && filteredProducts.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredProducts.length}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      </div>

      {/* MODAL INPUT PRODUK */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="glass-panel w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 my-auto">
            <div className="p-6 border-b border-slate-100/50 flex justify-between items-center bg-slate-50/50">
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

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-4 max-h-[80vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Nama Produk
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Kategori
                  </label>
                  <SearchableSelect
                    value={formData.category}
                    onChange={(val) =>
                      setFormData((prev) => ({
                        ...prev,
                        category: String(val),
                      }))
                    }
                    options={CATEGORIES.filter((c) => c !== "SEMUA").map(c => ({ value: c, label: c }))}
                    placeholder="-- Pilih Kategori --"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Satuan
                  </label>
                  <input
                    type="text"
                    className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.unit}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, unit: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Lokasi Gudang
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Rak A1"
                    className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, location: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Harga Beli (HPP)
                  </label>
                  {/* UPDATE: Pakai Functional Update & onFocus Select */}
                  <CurrencyInput
                    className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.cost_price}
                    onValueChange={(vals) =>
                      setFormData((prev) => ({
                        ...prev,
                        cost_price: vals.floatValue || 0,
                      }))
                    }
                    onFocus={(e: any) => e.target.select()} // Biar user bisa langsung timpa angka 0
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Harga Jual (Aktif)
                  </label>
                  <CurrencyInput
                    className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.price}
                    onValueChange={(vals) =>
                      setFormData((prev) => ({
                        ...prev,
                        price: vals.floatValue || 0,
                      }))
                    }
                    onFocus={(e: any) => e.target.select()} // Biar user bisa langsung timpa angka 0
                  />
                </div>
              </div>

              {/* SECTION HARGA MINGGU DEPAN */}
              <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                <label className="block text-xs font-bold text-orange-600 uppercase mb-1">
                  Harga Minggu Depan (Pricelist)
                </label>
                <CurrencyInput
                  className="w-full border border-orange-200 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                  value={formData.future_price}
                  onValueChange={(vals) =>
                    setFormData((prev) => ({
                      ...prev,
                      future_price: vals.floatValue || 0,
                    }))
                  }
                  onFocus={(e: any) => e.target.select()}
                />
                <p className="text-[10px] text-orange-400 mt-1">
                  *Isi hanya jika harga akan berubah minggu depan.
                </p>
              </div>

              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl mt-4">
                {isEditing ? "Simpan Perubahan" : "Simpan Produk"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
