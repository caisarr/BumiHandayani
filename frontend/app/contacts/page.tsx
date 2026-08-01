"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  Plus, Edit, Trash, Save, X, Search, Users, Loader2, PhoneCall, Mail, MapPin
} from "lucide-react";
import { toast } from "sonner";
import SearchableSelect from "@/components/SearchableSelect";

interface Contact {
  id: number;
  name: string;
  type: "customer" | "Dapur";
  phone: string;
  email: string;
  address: string;
  pic_name?: string;
  pic_phone?: string;
  sales_account_code?: string;
  receivable_account_code?: string;
  default_role?: string;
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

  const [formData, setFormData] = useState<Partial<Contact>>({
    type: "customer", name: "", phone: "", email: "", address: "", pic_name: "", pic_phone: "",
    sales_account_code: "", receivable_account_code: "", default_role: "pic_dapur",
  });

  useEffect(() => { fetchContacts(); fetchAccounts(); }, []);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/contacts?_t=${Date.now()}`);
      setContacts(res.data);
    } catch { toast.error("Gagal memuat data kontak"); }
    finally { setLoading(false); }
  };

  const fetchAccounts = async () => {
    try {
      const res = await api.get(`/chart-of-accounts?_t=${Date.now()}`);
      setAccounts(res.data);
    } catch { toast.error("Gagal memuat data akun"); }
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
      if (formData.id) await api.put(`/contacts/${formData.id}`, payload);
      else await api.post("/contacts", payload);
      toast.success("Data Berhasil Disimpan!");
      setShowModal(false);
      fetchContacts();
    } catch (error: any) {
      toast.error(`Gagal menyimpan: ${error.response?.data?.detail || "Error"}`);
    } finally { setIsSaving(false); }
  };

  const handleEdit = (contact: Contact) => {
    setFormData({ ...contact, sales_account_code: contact.sales_account_code || "", receivable_account_code: contact.receivable_account_code || "" });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin hapus kontak ini?")) return;
    setDeletingId(id);
    try {
      await api.delete(`/contacts/${id}`);
      toast.success("Kontak berhasil dihapus");
      fetchContacts();
    } catch { toast.error("Gagal menghapus data."); }
    finally { setDeletingId(null); }
  };

  const openNewModal = () => {
    setFormData({ type: "customer", name: "", phone: "", email: "", address: "", pic_name: "", pic_phone: "", sales_account_code: "", receivable_account_code: "", default_role: "pic_dapur" });
    setShowModal(true);
  };

  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Semua dapur dianggap sebagai customer
  const dapurList = filteredContacts.filter(c => 
    c.type?.toLowerCase() === "customer" || 
    c.type?.toLowerCase() === "costumer" || 
    c.type?.toLowerCase() === "dapur"
  );

  const revenueAccountOptions = accounts.filter(a => a.account_type === "Revenue").map(acc => ({ value: acc.account_code, label: `${acc.account_code} - ${acc.account_name}` }));
  const assetAccountOptions = accounts.filter(a => a.account_type === "Asset").map(acc => ({ value: acc.account_code, label: `${acc.account_code} - ${acc.account_name}` }));

  return (
    <div className="min-h-screen p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">

        {/* ─── HEADER ─── */}
        <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Users size={20} className="text-white" />
              </div>
              <h1 className="text-2xl font-black text-slate-900">Master Dapur</h1>
            </div>
            <p className="text-slate-400 text-sm ml-13">
              Total {dapurList.length} Dapur terdaftar
            </p>
          </div>
          <button
            onClick={openNewModal}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-5 py-2.5 rounded-xl hover:from-blue-600 hover:to-indigo-700 flex items-center gap-2 font-bold transition shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5"
          >
            <Plus size={18} /> Tambah Dapur
          </button>
        </div>

        {/* ─── SEARCH ─── */}
        <div className="glass-panel p-3 rounded-2xl mb-6 flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
            <input
              type="text"
              placeholder="Cari nama kontak..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300/50 text-slate-800 placeholder:text-slate-400 text-sm transition"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500 font-medium px-3 shrink-0">
            <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> {dapurList.length} Dapur
          </div>
        </div>

        {/* ─── CONTACT CARD GRID ─── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="glass-panel rounded-2xl p-5 space-y-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : dapurList.length === 0 ? (
          <div className="text-center py-24 glass-panel rounded-3xl">
            <Users className="mx-auto mb-4 opacity-10 text-slate-400" size={56} />
            <p className="font-semibold text-slate-400">Belum ada data Dapur.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {dapurList.map((c) => (
              <div
                key={c.id}
                className="glass-panel rounded-2xl p-5 flex flex-col gap-3 group hover:shadow-md transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shadow-sm bg-gradient-to-br from-blue-400 to-indigo-500 text-white`}>
                      {c.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm leading-tight">{c.name}</p>
                      <span className="badge text-[10px] mt-0.5 badge-blue">
                        Dapur
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEdit(c)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <Edit size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      disabled={deletingId === c.id}
                      className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition"
                    >
                      {deletingId === c.id ? <Loader2 size={15} className="animate-spin" /> : <Trash size={15} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-500">
                  {c.phone && (
                    <div className="flex items-center gap-2">
                      <PhoneCall size={12} className="text-slate-400 shrink-0" />
                      <span>{c.phone}</span>
                    </div>
                  )}
                  {c.email && (
                    <div className="flex items-center gap-2">
                      <Mail size={12} className="text-slate-400 shrink-0" />
                      <span className="truncate">{c.email}</span>
                    </div>
                  )}
                  {c.address && (
                    <div className="flex items-start gap-2">
                      <MapPin size={12} className="text-slate-400 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{c.address}</span>
                    </div>
                  )}
                  {c.pic_name && (
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100">
                      <Users size={12} className="text-indigo-400 shrink-0" />
                      <span className="font-semibold text-indigo-700">PIC: {c.pic_name} {c.pic_phone ? `(${c.pic_phone})` : ""}</span>
                    </div>
                  )}
                  {c.default_role && (
                    <div className="mt-2 pt-2 border-t border-slate-100 text-[10px] uppercase font-bold text-slate-400">
                      Role: {c.default_role}
                    </div>
                  )}
                </div>


              </div>
            ))}
          </div>
        )}
      </div>

      {/* ─── MODAL ─── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="glass rounded-3xl w-full max-w-lg p-6 shadow-2xl overflow-y-auto max-h-[90vh] border border-white/60">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-slate-900">
                {formData.id ? "Edit Dapur" : "Dapur Baru"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl hover:bg-rose-50 hover:text-rose-600 text-slate-400 transition"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-slate-600 mb-1.5 uppercase tracking-wide">
                    Nama Dapur <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text" required
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-300/50 bg-slate-50 text-sm transition"
                    placeholder="Dapur MBG 01"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-600 mb-1.5 uppercase tracking-wide">
                    Nama PIC
                  </label>
                  <input
                    type="text"
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-800 bg-slate-50 text-sm"
                    placeholder="Budi Santoso"
                    value={formData.pic_name || ""}
                    onChange={(e) => setFormData({ ...formData, pic_name: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text" placeholder="No. Telepon Dapur"
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-800 bg-slate-50 text-sm"
                  value={formData.phone || ""}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
                <input
                  type="text" placeholder="No. Telepon PIC"
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-800 bg-slate-50 text-sm"
                  value={formData.pic_phone || ""}
                  onChange={(e) => setFormData({ ...formData, pic_phone: e.target.value })}
                />
              </div>

              <textarea
                placeholder="Alamat Lengkap"
                rows={2}
                className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-800 bg-slate-50 resize-none text-sm"
                value={formData.address || ""}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />

              <div>
                <label className="block text-xs font-black text-slate-600 mb-1.5 uppercase tracking-wide">
                  Default Role Login
                </label>
                <select
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-800 bg-slate-50 text-sm"
                  value={formData.default_role || "pic_dapur"}
                  onChange={(e) => setFormData({ ...formData, default_role: e.target.value })}
                >
                  <option value="pic_dapur">PIC Dapur (Terbatas)</option>
                  <option value="admin_pusat">Admin Pusat</option>
                  <option value="admin_pengadaan">Admin Pengadaan</option>
                  <option value="manager">Manager</option>
                  <option value="bendahara">Bendahara</option>
                  <option value="akuntan">Akuntan</option>
                  <option value="purchasing">Purchasing</option>
                  <option value="gudang">Bagian Gudang</option>
                  <option value="driver">Driver/Pengiriman</option>
                </select>
              </div>

              <button
                type="submit" disabled={isSaving}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-black py-3 rounded-xl hover:from-blue-600 hover:to-indigo-700 flex justify-center items-center gap-2 shadow-lg shadow-blue-500/25 transition disabled:opacity-60"
              >
                {isSaving ? <><Loader2 className="animate-spin" size={18} /> Menyimpan...</> : <><Save size={18} /> Simpan Kontak</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
