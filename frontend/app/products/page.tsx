"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { Plus, Trash2, X, Pencil, LayoutGrid, Search } from "lucide-react";
import toast from "react-hot-toast";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import CurrencyInput from "@/components/CurrencyInput";
import Pagination from "@/components/Pagination";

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
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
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
    future_price: 0, // <--- FIELD BARU
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().getTime();
      const resProd = await api.get(`/products?limit=5000&_t=${timestamp}`);
      setProducts(resProd.data);
    } catch (error) {
      toast.error("Gagal memuat produk");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- FILTERING & PAGINATION LOGIC ---
  const filteredProducts = products.filter((p) => {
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
      future_price: 0, // <--- RESET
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
      future_price: product.future_price || 0, // <--- LOAD DATA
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
    <div className="min-h-screen bg-transparent p-4 md:p-6 lg:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row flex-wrap justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              Master Produk
            </h1>
            <p className="text-sm text-slate-500">
              Manajemen harga jual dan modal (Total: {filteredProducts.length}{" "}
              item)
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-200 transition"
          >
            <Plus size={20} /> Tambah Produk
          </button>
        </div>

        {/* Search & Filter */}
        <div className="relative mb-6">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Cari nama produk..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm glass-panel"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="mb-6 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex space-x-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs md:text-sm font-bold whitespace-nowrap transition-all ${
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

        {/* Tabel Data */}
        <div className="glass-panel rounded-3xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px] flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[700px]">
              <thead className="bg-slate-50/50 border-b border-slate-200/60">
                <tr>
                  <th className="p-4 font-bold text-slate-600 text-sm">
                    Nama Produk
                  </th>
                  <th className="p-4 font-bold text-slate-600 text-sm">
                    Kategori
                  </th>
                  <th className="p-4 font-bold text-slate-600 text-right text-sm">
                    Harga Jual
                  </th>
                  <th className="p-4 font-bold text-slate-600 text-right text-sm">
                    Harga Modal
                  </th>
                  <th className="p-4 font-bold text-slate-600 text-center text-sm">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [1, 2, 3, 4, 5].map((i) => (
                    <tr key={i}>
                      <td className="p-4">
                        <Skeleton width={150} />
                      </td>
                      <td className="p-4">
                        <Skeleton width={80} />
                      </td>
                      <td className="p-4 text-right">
                        <Skeleton width={100} />
                      </td>
                      <td className="p-4 text-right">
                        <Skeleton width={100} />
                      </td>
                      <td className="p-4 text-center">
                        <Skeleton width={60} />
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
                  paginatedProducts.map((p) => (
                    <tr
                      key={p.id}
                      className="even:bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <td className="p-4 font-medium text-slate-800 text-sm">
                        {p.name}
                        <div className="text-xs text-slate-400 mt-0.5">
                          /{p.unit}
                        </div>
                        {/* INDICATOR FUTURE PRICE */}
                        {p.future_price > 0 && (
                          <span className="text-[10px] text-orange-500 font-bold ml-1 bg-orange-50 px-1 rounded">
                            (Next: {p.future_price.toLocaleString()})
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 whitespace-nowrap">
                          {p.category || "-"}
                        </span>
                      </td>
                      <td className="p-4 text-right text-sm font-bold text-slate-700">
                        Rp {p.price.toLocaleString()}
                      </td>
                      <td className="p-4 text-right text-slate-500 text-sm font-medium">
                        Rp {p.cost_price.toLocaleString()}
                      </td>
                      <td className="p-4 text-center flex justify-center gap-2">
                        <button
                          onClick={() => handleEditClick(p)}
                          className="text-blue-400 hover:text-blue-600 bg-blue-50 p-2 rounded-lg transition"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="text-red-400 hover:text-red-600 bg-red-50 p-2 rounded-lg transition"
                        >
                          <Trash2 size={16} />
                        </button>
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
                  <select
                    className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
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
                    value={formData.unit}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, unit: e.target.value }))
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
