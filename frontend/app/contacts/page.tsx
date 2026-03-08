"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  Plus,
  Edit,
  Trash,
  Save,
  X,
  Search,
  Users,
  Loader2,
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

interface Contact {
  id: number;
  name: string;
  type: "customer" | "vendor";
  phone: string;
  email: string;
  address: string;
  sales_account_code?: string;
  receivable_account_code?: string;
}

interface Account {
  account_code: string;
  account_name: string;
  account_type: string;
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Form State
  const [formData, setFormData] = useState<Partial<Contact>>({
    type: "customer",
    name: "",
    phone: "",
    email: "",
    address: "",
    sales_account_code: "",
    receivable_account_code: "",
  });

  useEffect(() => {
    fetchContacts();
    fetchAccounts();
  }, []);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().getTime();
      const res = await api.get(`/contacts?_t=${timestamp}`);
      setContacts(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Gagal memuat data kontak");
    } finally {
      setLoading(false);
    }
  };

  const fetchAccounts = async () => {
    try {
      const timestamp = new Date().getTime();
      const res = await api.get(`/chart-of-accounts?_t=${timestamp}`);
      setAccounts(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Gagal memuat data akun");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        sales_account_code: formData.sales_account_code || null,
        receivable_account_code: formData.receivable_account_code || null,
      };

      if (formData.id) {
        await api.put(`/contacts/${formData.id}`, payload);
      } else {
        await api.post("/contacts", payload);
      }

      toast.success("Data Berhasil Disimpan!");
      setShowModal(false);
      fetchContacts();
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.detail || "Gagal menyimpan kontak.";
      toast.error(`Gagal menyimpan: ${msg}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (contact: Contact) => {
    setFormData({
      ...contact,
      sales_account_code: contact.sales_account_code || "",
      receivable_account_code: contact.receivable_account_code || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Yakin hapus kontak ini?")) {
      setDeletingId(id);
      try {
        await api.delete(`/contacts/${id}`);
        toast.success("Kontak berhasil dihapus");
        fetchContacts();
      } catch (e) {
        toast.error("Gagal menghapus data.");
      } finally {
        setDeletingId(null);
      }
    }
  };

  const openNewModal = () => {
    setFormData({
      type: "customer",
      name: "",
      phone: "",
      email: "",
      address: "",
      sales_account_code: "",
      receivable_account_code: "",
    });
    setShowModal(true);
  };

  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-transparent p-8 font-sans text-slate-900">
      <Toaster position="top-right" />
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Users className="text-blue-600" /> Data Dapur
            </h1>
            <p className="text-slate-500 text-sm">Kelola Pelanggan & Vendor</p>
          </div>
          <button
            onClick={openNewModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 font-medium transition shadow-sm"
          >
            <Plus size={18} /> Tambah Kontak
          </button>
        </div>

        {/* Search */}
        <div className="glass-panel p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-3 text-slate-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Cari nama kontak..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 placeholder:text-slate-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Tabel */}
        <div className="glass-panel rounded-2xl shadow-sm border border-slate-200 overflow-x-auto min-h-[300px]">
          <table className="w-full text-left min-w-[700px]">
            <thead className="bg-slate-50/50 border-b border-slate-200/60">
              <tr>
                <th className="p-4 font-bold text-slate-700">Nama</th>
                <th className="p-4 font-bold text-slate-700">Tipe</th>
                <th className="p-4 font-bold text-slate-700">Mapping Akun</th>
                <th className="p-4 font-bold text-slate-700 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-20 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center animate-pulse">
                      <Loader2
                        size={40}
                        className="animate-spin mb-4 text-blue-500"
                      />
                      <p>Memuat data kontak...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredContacts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-20 text-center text-slate-400">
                    Belum ada data kontak.
                  </td>
                </tr>
              ) : (
                filteredContacts.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-medium text-slate-900">{c.name}</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          c.type === "customer"
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {c.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4 text-xs font-mono">
                      {c.sales_account_code && (
                        <div className="text-green-700 font-semibold mb-1">
                          Rev: {c.sales_account_code}
                        </div>
                      )}
                      {c.receivable_account_code && (
                        <div className="text-blue-700 font-semibold">
                          AR : {c.receivable_account_code}
                        </div>
                      )}
                      {!c.sales_account_code && !c.receivable_account_code && (
                        <span className="text-slate-400">Default</span>
                      )}
                    </td>
                    <td className="p-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => handleEdit(c)}
                        className="text-blue-600 hover:bg-blue-50 p-2 rounded transition"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        disabled={deletingId === c.id}
                        className="text-red-600 hover:bg-red-50 p-2 rounded transition"
                      >
                        {deletingId === c.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash size={16} />
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL (SAMA) */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-panel rounded-3xl w-full max-w-lg p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6 border-b border-slate-200/50 pb-4">
              <h2 className="text-xl font-bold text-slate-900">
                {formData.id ? "Edit Kontak" : "Kontak Baru"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="bg-slate-100 p-1 rounded-full hover:bg-red-100 hover:text-red-600 transition"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">
                    Nama <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-blue-500 bg-white"
                    placeholder="Contoh: Toko Berkah"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">
                    Tipe
                  </label>
                  <select
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 bg-white"
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value as any })
                    }
                  >
                    <option value="customer">Pelanggan</option>
                    <option value="vendor">Vendor</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Info Kontak
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="No. Telepon"
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 bg-white"
                    value={formData.phone || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 bg-white"
                    value={formData.email || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Alamat
                </label>
                <textarea
                  placeholder="Alamat Lengkap"
                  rows={2}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 bg-white resize-none"
                  value={formData.address || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                />
              </div>
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 mt-2">
                <h3 className="text-xs font-extrabold text-slate-500 mb-4 uppercase tracking-wider flex items-center gap-2">
                  <Users size={14} /> Mapping Akuntansi (Opsional)
                </h3>
                <div className="mb-4">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Akun Pendapatan (Kredit)
                  </label>
                  <select
                    className="w-full border border-slate-300 rounded-lg p-2 text-sm text-slate-900 bg-white"
                    value={formData.sales_account_code || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        sales_account_code: e.target.value,
                      })
                    }
                  >
                    <option value="">
                      -- Gunakan Default (Pendapatan Penjualan) --
                    </option>
                    {accounts
                      .filter((acc) => acc.account_type === "Revenue")
                      .map((acc) => (
                        <option key={acc.account_code} value={acc.account_code}>
                          {acc.account_code} - {acc.account_name}
                        </option>
                      ))}
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Digunakan saat membuat Invoice Penjualan.
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Akun Piutang (Debit)
                  </label>
                  <select
                    className="w-full border border-slate-300 rounded-lg p-2 text-sm text-slate-900 bg-white"
                    value={formData.receivable_account_code || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        receivable_account_code: e.target.value,
                      })
                    }
                  >
                    <option value="">
                      -- Gunakan Default (Piutang Umum) --
                    </option>
                    {accounts
                      .filter((acc) => acc.account_type === "Asset")
                      .map((acc) => (
                        <option key={acc.account_code} value={acc.account_code}>
                          {acc.account_code} - {acc.account_name}
                        </option>
                      ))}
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Digunakan untuk mencatat piutang pelanggan ini.
                  </p>
                </div>
              </div>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 mt-4 flex justify-center items-center gap-2 shadow-lg shadow-blue-200 transition disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="animate-spin" size={20} /> Menyimpan...
                  </>
                ) : (
                  <>
                    <Save size={20} /> Simpan Data Kontak
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
