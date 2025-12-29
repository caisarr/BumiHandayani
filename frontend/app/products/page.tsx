"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { Plus, Trash2, X, Pencil } from "lucide-react"; // Tambahkan Pencil

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // State untuk Edit Mode
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  // State Form
  const [formData, setFormData] = useState({
    name: "",
    unit: "pcs",
    price: 0,
    cost_price: 0,
    stock: 0,
    opening_balance_account: "3-1100",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resProd, resAcc] = await Promise.all([
        api.get("/products"),
        api.get("/accounts"),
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
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fungsi Reset Form
  const resetForm = () => {
    setFormData({
      name: "",
      unit: "pcs",
      price: 0,
      cost_price: 0,
      stock: 0,
      opening_balance_account: "3-1000",
    });
    setIsEditing(false);
    setEditId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  // Logic Klik Tombol Edit
  const handleEditClick = (product: any) => {
    setFormData({
      name: product.name,
      unit: product.unit,
      price: product.price,
      cost_price: product.cost_price,
      stock: product.stock, // Stock ditampilkan tapi didisable saat edit
      opening_balance_account: "3-1000", // Default dummy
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
        // --- LOGIC UPDATE ---
        // Kita hanya kirim data yang relevan (tanpa stock & akun saldo awal)
        const updatePayload = {
          name: formData.name,
          unit: formData.unit,
          price: formData.price,
          cost_price: formData.cost_price,
        };
        await api.put(`/products/${editId}`, updatePayload);
        alert("✅ Produk Berhasil Diupdate!");
      } else {
        // --- LOGIC CREATE BARU ---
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

  const handleNumberChange = (field: string, value: string) => {
    const val = value === "" ? 0 : parseFloat(value);
    setFormData({ ...formData, [field]: val });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Stok Gudang</h1>
            <p className="text-slate-500">Manajemen master data produk</p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-200 transition"
          >
            <Plus size={20} /> Tambah Produk
          </button>
        </div>

        {/* Tabel Produk */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-4 font-bold text-slate-600">Nama Produk</th>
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
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-4 font-medium text-slate-800">{p.name}</td>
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
                    {/* TOMBOL EDIT */}
                    <button
                      onClick={() => handleEditClick(p)}
                      className="text-blue-400 hover:text-blue-600 bg-blue-50 p-2 rounded-lg"
                    >
                      <Pencil size={18} />
                    </button>
                    {/* TOMBOL HAPUS */}
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-red-400 hover:text-red-600 bg-red-50 p-2 rounded-lg"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && !loading && (
            <div className="p-8 text-center text-slate-400">
              Belum ada data produk.
            </div>
          )}
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT PRODUK */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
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
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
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

              {/* SECTION STOK AWAL - HANYA MUNCUL SAAT TAMBAH BARU */}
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

              {/* JIKA EDITING, TAMPILKAN INFO BAHWA STOK TIDAK BISA DIEDIT DISINI */}
              {isEditing && (
                <div className="bg-slate-100 p-3 rounded-lg text-xs text-slate-500">
                  ℹ️ Stok saat ini:{" "}
                  <b>
                    {formData.stock} {formData.unit}
                  </b>
                  . Untuk mengubah stok, gunakan menu Pembelian atau Penjualan
                  agar jurnal keuangan tetap seimbang.
                </div>
              )}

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
