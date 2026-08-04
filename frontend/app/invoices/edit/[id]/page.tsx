"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { useParams, useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Save,
  ArrowLeft,
  User,
  Box,
  Calendar,
  FileText,
  MapPin,
  Phone,
  FileEdit,
  Loader2,
  DollarSign,
  Edit3,
  Tags,
} from "lucide-react";
import SearchableSelect from "@/components/SearchableSelect";
import { toast } from "sonner";

type Product = {
  id: number;
  name: string;
  unit: string;
  price: number;
  stock: number;
  cost_price: number;
};
type Contact = { id: number; name: string; address?: string };
type Issuer = { id: number; name: string; address: string; phone: string };

// 🔥 FITUR BARU: Mengizinkan string pada qty, price, dan cost agar koma (desimal) bisa diketik bebas
// Ditambah custom_name dan custom_unit untuk mengedit nama barang.
type Row = {
  product_id: string | number;
  qty: number | string;
  price: number | string;
  cost: number | string;
  subtotal: number;
  custom_name?: string;
  custom_unit?: string;
  default_name?: string;
  default_unit?: string;
};

export default function EditInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const invoiceId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  // --- STATE ---
  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [issuers, setIssuers] = useState<Issuer[]>([]);

  const [invNumber, setInvNumber] = useState("");
  const [invDate, setInvDate] = useState("");
  const [selectedContactId, setSelectedContactId] = useState<string | number>(
    "",
  );
  const [selectedIssuer, setSelectedIssuer] = useState<Issuer | null>(null);
  const [custName, setCustName] = useState("");
  const [custAddress, setCustAddress] = useState("");

  // 🔥 FITUR BARU: State Kategori Invoice
  const [invoiceCategory, setInvoiceCategory] = useState("BAHAN_BAKU");

  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState(
    "Barang yang sudah dibeli tidak dapat ditukar. Ini adalah revisi faktur.",
  );

  useEffect(() => {
    if (!invoiceId) return;

    const initData = async () => {
      setLoading(true);
      setErrorMsg("");

      try {
        const [pRes, cRes, invRes, issRes] = await Promise.all([
          api.get("/products?limit=2000"),
          api.get("/contacts"),
          api.get(`/invoices/${invoiceId}/detail`),
          api.get("/issuers"),
        ]);

        setProducts(pRes.data);
        setContacts(cRes.data);
        setIssuers(issRes.data);

        if (!invRes.data || !invRes.data.header)
          throw new Error("Data invoice rusak atau tidak ditemukan.");

        const header = invRes.data.header;
        const items = invRes.data.items || [];

        setInvNumber(header.invoice_number || "");
        setInvDate(
          header.transaction_date || new Date().toISOString().split("T")[0],
        );

        // Memuat kategori invoice lama
        setInvoiceCategory(header.invoice_category || "BAHAN_BAKU");

        if (header.issuer_name) {
          const found = issRes.data.find(
            (i: Issuer) => i.name === header.issuer_name,
          );
          setSelectedIssuer(
            found || {
              id: 0,
              name: header.issuer_name,
              address: header.issuer_address,
              phone: header.issuer_phone,
            },
          );
        } else if (issRes.data.length > 0) {
          setSelectedIssuer(issRes.data[0]);
        }

        const cId = header.contact_id ? header.contact_id : "";
        setSelectedContactId(cId);

        const currentContact = cRes.data.find(
          (c: any) => String(c.id) === String(cId),
        );
        if (currentContact) {
          setCustName(currentContact.name);
          setCustAddress(currentContact.address || "");
        } else if (header.contacts) {
          setCustName(header.contacts.name);
          setCustAddress(header.contacts.address || "");
        }

        // --- LOAD ITEMS & COST HISTORY (DENGAN NAMA CUSTOM) ---
        const formattedRows: Row[] = items.map((item: any) => ({
          product_id: item.product_id,
          qty: parseFloat(item.quantity) || 0,
          price: parseFloat(item.price) || 0,
          cost: parseFloat(item.cost_at_time) || 0,
          subtotal:
            (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0),
          custom_name: item.product_name_snapshot || item.products?.name || "",
          custom_unit: item.product_unit_snapshot || item.products?.unit || "",
          default_name: item.products?.name || "",
          default_unit: item.products?.unit || "",
        }));

        if (formattedRows.length === 0) {
          formattedRows.push({
            product_id: "",
            qty: 1,
            price: 0,
            cost: 0,
            subtotal: 0,
          });
        }
        setRows(formattedRows);
      } catch (err: any) {
        console.error("Error loading invoice:", err);
        setErrorMsg(
          err.response?.data?.detail || err.message || "Gagal memuat data.",
        );
        toast.error("Gagal memuat data invoice");
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [invoiceId]);

  const handleContactChange = (val: string | number) => {
    setSelectedContactId(val);
    const contact = contacts.find((c) => String(c.id) === String(val));
    if (contact) {
      setCustName(contact.name);
      setCustAddress(contact.address || "");
    } else {
      setCustName("");
      setCustAddress("");
    }
  };

  const updateRow = (index: number, field: keyof Row, value: any) => {
    const newRows = [...rows];
    // @ts-ignore
    newRows[index][field] = value;

    // Jika produk berubah, reset harga dan nama defaultnya
    if (field === "product_id") {
      const prod = products.find((p) => String(p.id) === String(value));
      if (prod) {
        newRows[index].price = Number(prod.price) || 0;
        newRows[index].cost = Number(prod.cost_price) || 0;
        newRows[index].custom_name = prod.name;
        newRows[index].custom_unit = prod.unit;
        newRows[index].default_name = prod.name;
        newRows[index].default_unit = prod.unit;
      }
    }

    // Kalkulasi subtotal yang aman untuk koma/desimal
    const qtyNum =
      typeof newRows[index].qty === "string"
        ? parseFloat(newRows[index].qty as string) || 0
        : (newRows[index].qty as number);
    const priceNum =
      typeof newRows[index].price === "string"
        ? parseFloat(newRows[index].price as string) || 0
        : (newRows[index].price as number);
    newRows[index].subtotal = qtyNum * priceNum;

    setRows(newRows);
  };

  const addRow = () =>
    setRows([
      ...rows,
      { product_id: "", qty: 1, price: 0, cost: 0, subtotal: 0 },
    ]);

  const removeRow = (index: number) => {
    if (rows.length > 1) setRows(rows.filter((_, i) => i !== index));
  };

  const grandTotal = rows.reduce((acc, curr) => acc + curr.subtotal, 0);

  const handleUpdate = async () => {
    if (!selectedContactId) return toast.error("⚠️ Pilih Pelanggan!");
    if (!selectedIssuer) return toast.error("⚠️ Pilih Penerbit Invoice!");
    if (rows.length === 0 || rows.some(r => !r.product_id))
      return toast.error("⚠️ Ada baris item yang belum memilih produk!");

    setSaving(true);
    const toastId = toast.loading("Menyimpan revisi...");

    const payload = {
      contact_id: Number(selectedContactId),
      invoice_number: invNumber,
      transaction_date: invDate,
      issuer_name: selectedIssuer.name,
      issuer_address: selectedIssuer.address,
      issuer_phone: selectedIssuer.phone,
      invoice_category: invoiceCategory, // 🔥 Mengirim kategori hasil revisi
      items: rows.map((r) => ({
        product_id: Number(r.product_id),
        quantity: typeof r.qty === "string" ? parseFloat(r.qty) || 0 : r.qty,
        price: typeof r.price === "string" ? parseFloat(r.price) || 0 : r.price,
        cost: typeof r.cost === "string" ? parseFloat(r.cost) || 0 : r.cost,
        custom_name: r.custom_name,
        custom_unit: r.custom_unit,
      })),
    };

    try {
      await api.put(`/invoices/${invoiceId}`, payload);
      toast.success("✅ Revisi Berhasil Disimpan!", { id: toastId });
      router.push(`/invoices/view/${invoiceId}`);
    } catch (error: any) {
      toast.error(
        `❌ Gagal: ${error.response?.data?.detail || "Error sistem"}`,
        { id: toastId },
      );
    } finally {
      setSaving(false);
    }
  };

  const productOptions = products.map((p) => ({
    value: p.id,
    label: p.name,
  }));

  const contactOptions = contacts.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const issuerOptions = issuers.map(i => ({ value: i.id, label: i.name }));

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-400 gap-2">
        <Loader2 className="animate-spin text-amber-500" size={32} />
        <span className="font-medium">Memuat Data Revisi...</span>
      </div>
    );

  if (errorMsg)
    return (
      <div className="p-10 text-center text-red-500 bg-red-50 m-4 rounded-xl border border-red-200">
        <p className="font-bold text-lg mb-2">Terjadi Kesalahan</p>
        <p>{errorMsg}</p>
        <button
          onClick={() => router.back()}
          className="mt-4 px-4 py-2 bg-white border border-red-200 rounded shadow-sm hover:bg-red-50"
        >
          Kembali
        </button>
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 pb-20">
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                <h1 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                  Mode Revisi Invoice
                </h1>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                Ref: {invNumber}
              </p>
            </div>
          </div>

          <button
            onClick={handleUpdate}
            disabled={saving}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-lg shadow-slate-200 transition-all active:scale-95"
          >
            {saving ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </nav>

      <main className="py-8 px-4 flex justify-center">
        <div className="bg-white shadow-2xl shadow-slate-200/50 rounded-xl overflow-visible w-full max-w-[210mm] border border-slate-200">
          <div className="bg-gradient-to-r from-slate-50 to-white border-b border-slate-100 p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div>
                <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">
                  INVOICE <span className="text-amber-500">REVISI</span>
                </h1>
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <FileText size={16} />
                  <span className="font-mono">{invNumber}</span>
                </div>
              </div>

              {/* 🔥 KOTAK KANAN: KATEGORI & TANGGAL 🔥 */}
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm flex flex-col justify-center">
                  <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 flex items-center gap-1">
                    <Tags size={12} /> Kategori Transaksi
                  </label>
                  <div className="flex bg-slate-100/80 p-0.5 rounded-md border border-slate-200/60">
                    <button
                      onClick={() => setInvoiceCategory("BAHAN_BAKU")}
                      className={`px-3 py-1.5 text-xs font-bold rounded shadow-sm transition-all ${invoiceCategory === "BAHAN_BAKU" ? "bg-white text-indigo-600" : "text-slate-500 hover:text-slate-700 bg-transparent shadow-none"}`}
                    >
                      Bahan Baku
                    </button>
                    <button
                      onClick={() => setInvoiceCategory("OPERASIONAL")}
                      className={`px-3 py-1.5 text-xs font-bold rounded shadow-sm transition-all ${invoiceCategory === "OPERASIONAL" ? "bg-white text-rose-600" : "text-slate-500 hover:text-slate-700 bg-transparent shadow-none"}`}
                    >
                      Ops
                    </button>
                    <button
                      onClick={() => setInvoiceCategory("SUSU")}
                      className={`px-3 py-1.5 text-xs font-bold rounded shadow-sm transition-all ${invoiceCategory === "SUSU" ? "bg-white text-blue-500" : "text-slate-500 hover:text-slate-700 bg-transparent shadow-none"}`}
                    >
                      Susu
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm flex flex-col justify-center">
                  <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 flex items-center gap-1">
                    <Calendar size={12} /> Tanggal Transaksi
                  </label>
                  <input
                    type="date"
                    value={invDate}
                    onChange={(e) => setInvDate(e.target.value)}
                    className="font-bold text-slate-700 outline-none bg-transparent w-full text-sm cursor-pointer hover:text-amber-600 transition"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-8">
            {/* Header From / Bill To */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              <div className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                <label className="text-xs font-bold text-amber-600 uppercase mb-3 flex items-center gap-2">
                  <Box size={14} /> Penerbit (From)
                </label>

                <div className="relative mb-2">
                  <SearchableSelect
                    value={issuers.find((i) => i.name === selectedIssuer?.name)?.id || ""}
                    onChange={(val) => {
                      const iss = issuers.find((i) => String(i.id) === String(val));
                      if (iss) setSelectedIssuer(iss);
                    }}
                    options={issuerOptions}
                    placeholder="-- Pilih Penerbit --"
                    className="w-full bg-white shadow-sm"
                  />
                </div>
              </div>

              <div className="p-5 rounded-xl border border-amber-100 bg-amber-50/30 overflow-visible relative group">
                <label className="text-xs font-bold text-slate-600 uppercase mb-3 flex items-center gap-2 relative z-10">
                  <User size={14} /> Tagihan Kepada (Bill To)
                </label>
                <div className="mb-3 relative z-20">
                  <SearchableSelect
                    options={contactOptions}
                    value={selectedContactId}
                    onChange={(val) => handleContactChange(val)}
                    placeholder="Cari Pelanggan..."
                    className="bg-white shadow-sm"
                  />
                </div>
                <div className="pl-1 relative z-10">
                  <p className="font-bold text-slate-800 text-base">
                    {custName || "Nama Pelanggan"}
                  </p>
                  <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                    {custAddress || "Alamat belum diisi"}
                  </p>
                </div>
              </div>
            </div>

            {/* TABEL ITEM */}
            <div className="mb-10 overflow-x-auto">
              <div className="overflow-visible rounded-lg border border-slate-200 min-w-[600px]">
                <table className="w-full text-left border-collapse overflow-visible">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4 w-[30%] min-w-[200px]">
                        Deskripsi Barang
                      </th>
                      <th className="py-3 px-4 text-center w-[15%] min-w-[100px]">
                        Qty
                      </th>
                      <th className="py-3 px-4 text-right w-[30%] min-w-[200px]">
                        Harga & Modal
                      </th>
                      <th className="py-3 px-4 text-right w-[20%] min-w-[120px]">
                        Subtotal
                      </th>
                      <th className="py-3 px-2 w-[5%] min-w-[50px]"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((row, idx) => (
                      <tr
                        key={idx}
                        className="group hover:bg-amber-50/40 transition-colors"
                      >
                        <td className="py-3 px-4 align-top">
                          <SearchableSelect
                            options={productOptions}
                            value={row.product_id}
                            onChange={(val) =>
                              updateRow(idx, "product_id", val)
                            }
                            placeholder="Pilih Produk..."
                          />
                          {/* 🔥 EDIT NAMA BARANG DAN SATUAN (Muncul jika produk sudah dipilih) 🔥 */}
                          {row.product_id && (
                            <div className="flex gap-2 mt-2 pl-1 animate-in fade-in">
                              <div className="flex-1 relative">
                                <input
                                  type="text"
                                  value={
                                    row.custom_name !== undefined
                                      ? row.custom_name
                                      : row.default_name || ""
                                  }
                                  onChange={(e) =>
                                    updateRow(
                                      idx,
                                      "custom_name",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full text-xs font-bold text-slate-700 bg-transparent border-b border-dashed border-slate-300 hover:border-amber-400 focus:border-amber-500 outline-none pb-0.5 transition-colors"
                                  placeholder="Edit Nama Barang"
                                  title="Edit nama barang untuk invoice ini saja"
                                />
                                <Edit3
                                  size={10}
                                  className="absolute right-0 top-1 text-slate-300 pointer-events-none"
                                />
                              </div>
                              <div className="w-12 relative">
                                <input
                                  type="text"
                                  value={
                                    row.custom_unit !== undefined
                                      ? row.custom_unit
                                      : row.default_unit || ""
                                  }
                                  onChange={(e) =>
                                    updateRow(
                                      idx,
                                      "custom_unit",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full text-[10px] font-bold text-slate-400 uppercase bg-transparent border-b border-dashed border-slate-300 hover:border-amber-400 focus:border-amber-500 outline-none pb-0.5 transition-colors text-center"
                                  placeholder="Unit"
                                  title="Edit satuan"
                                />
                              </div>
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4 align-top">
                          {/* 🔥 INPUT QTY BISA KOMA DAN AUTO-BLOCK 🔥 */}
                          <input
                            type="number"
                            step="any"
                            min="0"
                            className="w-full text-center py-2 px-1 text-sm font-bold text-slate-700 bg-white border border-slate-200 rounded-md focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                            value={row.qty}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) =>
                              updateRow(idx, "qty", e.target.value)
                            }
                            placeholder="0"
                          />
                        </td>

                        <td className="py-3 px-4 text-right align-top">
                          {/* INPUT HARGA JUAL */}
                          <div className="flex items-center justify-end gap-1 mb-1">
                            <label className="text-[10px] text-slate-400 font-bold uppercase mr-1">
                              Jual:
                            </label>
                            <input
                              type="number"
                              step="any"
                              className="w-24 text-right py-1 px-1 text-sm font-mono font-bold text-slate-700 bg-white border border-slate-200 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-200 outline-none"
                              value={row.price}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) =>
                                updateRow(idx, "price", e.target.value)
                              }
                            />
                          </div>

                          {/* INPUT MODAL (TALANGAN) */}
                          <div className="flex items-center justify-end gap-1">
                            <label className="text-[10px] text-orange-400 font-bold uppercase mr-1 flex items-center gap-0.5">
                              Modal <Edit3 size={8} />:
                            </label>
                            <input
                              type="number"
                              step="any"
                              className="w-24 text-right py-1 px-1 text-xs font-mono font-medium text-slate-500 bg-orange-50/50 border border-orange-200 rounded focus:border-orange-500 focus:bg-white outline-none"
                              value={row.cost}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) =>
                                updateRow(idx, "cost", e.target.value)
                              }
                            />
                          </div>
                        </td>

                        <td className="py-3 px-4 text-right align-middle font-mono font-bold text-slate-800 text-sm">
                          {Number(row.subtotal).toLocaleString("id-ID")}
                        </td>

                        <td className="py-3 px-2 text-center align-middle">
                          <button
                            onClick={() => removeRow(idx)}
                            className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                            title="Hapus Baris"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                onClick={addRow}
                className="mt-4 w-full py-3 flex items-center justify-center gap-2 text-slate-500 hover:text-amber-600 text-xs font-bold uppercase tracking-wider border border-dashed border-slate-300 hover:border-amber-300 hover:bg-amber-50 rounded-lg transition-all"
              >
                <Plus size={16} /> Tambah Barang Lain
              </button>
            </div>

            <div className="flex flex-col md:flex-row justify-between gap-8 pt-4 border-t-2 border-slate-100">
              <div className="w-full md:w-1/2">
                <label className="text-xs font-bold text-slate-400 uppercase mb-2 block flex items-center gap-2">
                  <FileEdit size={12} /> Catatan / Keterangan
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm text-slate-600 focus:border-amber-500 focus:bg-white outline-none transition h-24 resize-none"
                  placeholder="Tambahkan catatan untuk pelanggan..."
                />
              </div>

              <div className="w-full md:w-1/3 flex flex-col items-end justify-center">
                <span className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Total Tagihan
                </span>
                <div className="text-4xl font-black text-slate-800 flex items-center gap-1">
                  <span className="text-xl text-slate-400 font-medium mt-1">
                    Rp
                  </span>
                  {grandTotal.toLocaleString("id-ID")}
                </div>
                <div className="mt-2 text-xs text-slate-400 italic">
                  * Harga sudah termasuk pajak (jika ada)
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
