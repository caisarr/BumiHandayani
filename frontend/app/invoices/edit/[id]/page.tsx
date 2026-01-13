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
} from "lucide-react";
// Pastikan komponen ini sudah ada
import SearchableSelect from "@/components/SearchableSelect";

// --- TIPE DATA ---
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
type Row = {
  product_id: string | number; // Izinkan string atau number agar fleksibel
  qty: number;
  price: number;
  cost: number;
  subtotal: number;
};

export default function EditInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const invoiceId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  // --- STATE ---
  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [issuers, setIssuers] = useState<Issuer[]>([]);

  // Form State
  const [invNumber, setInvNumber] = useState("");
  const [invDate, setInvDate] = useState("");
  const [selectedContactId, setSelectedContactId] = useState<string | number>(
    ""
  );
  const [selectedIssuer, setSelectedIssuer] = useState<Issuer | null>(null);
  const [custName, setCustName] = useState("");
  const [custAddress, setCustAddress] = useState("");

  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState(
    "Barang yang sudah dibeli tidak dapat ditukar. Ini adalah revisi faktur."
  );

  // --- LOAD DATA ---
  useEffect(() => {
    if (!invoiceId) return;

    const initData = async () => {
      setLoading(true);
      setErrorMsg("");

      try {
        const [pRes, cRes, invRes, issRes] = await Promise.all([
          api.get("/products?limit=2000"), // Naikkan limit jaga-jaga produk banyak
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
          header.transaction_date || new Date().toISOString().split("T")[0]
        );

        // Set Issuer
        if (header.issuer_name) {
          const found = issRes.data.find(
            (i: Issuer) => i.name === header.issuer_name
          );
          setSelectedIssuer(
            found || {
              id: 0,
              name: header.issuer_name,
              address: header.issuer_address,
              phone: header.issuer_phone,
            }
          );
        } else if (issRes.data.length > 0) {
          setSelectedIssuer(issRes.data[0]);
        }

        // Set Contact
        const cId = header.contact_id ? header.contact_id : "";
        setSelectedContactId(cId);

        const currentContact = cRes.data.find(
          (c: any) => String(c.id) === String(cId)
        );
        if (currentContact) {
          setCustName(currentContact.name);
          setCustAddress(currentContact.address || "");
        } else if (header.contacts) {
          setCustName(header.contacts.name);
          setCustAddress(header.contacts.address || "");
        }

        // Mapping Item Lama
        const formattedRows = items.map((item: any) => ({
          product_id: item.product_id,
          qty: parseFloat(item.quantity) || 0,
          price: parseFloat(item.price) || 0,
          cost: 0, // Cost biasanya tidak ditarik dari detail invoice lama, tapi bisa dari master jika perlu
          subtotal:
            (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0),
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
          err.response?.data?.detail || err.message || "Gagal memuat data."
        );
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [invoiceId]);

  // --- HANDLERS ---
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
    // 1. Buat salinan dalam (Deep Copy) dari array baris agar React sadar ada perubahan
    const newRows = rows.map((r, i) => (i === index ? { ...r } : r));

    // 2. Update field yang berubah
    // @ts-ignore
    newRows[index][field] = value;

    // 3. LOGIKA KHUSUS JIKA PRODUK DIGANTI
    if (field === "product_id") {
      // Cari produk dengan membandingkan ID sebagai String agar aman (1 vs "1")
      const prod = products.find((p) => String(p.id) === String(value));

      if (prod) {
        // Jika produk ketemu, isi harga otomatis
        newRows[index].price = Number(prod.price) || 0;
        newRows[index].cost = Number(prod.cost_price) || 0;
      } else {
        // Jika tidak ketemu (misal dihapus), reset atau biarkan
        console.warn("Produk tidak ditemukan di master data:", value);
      }
    }

    // 4. Hitung ulang Subtotal (selalu jalankan ini setiap ada perubahan apapun)
    const qty = Number(newRows[index].qty) || 0;
    const price = Number(newRows[index].price) || 0;
    newRows[index].subtotal = qty * price;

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
    if (!selectedContactId) return alert("⚠️ Pilih Pelanggan!");
    if (!selectedIssuer) return alert("⚠️ Pilih Penerbit Invoice!");
    if (rows.length === 0 || !rows[0].product_id)
      return alert("⚠️ Item kosong atau belum dipilih!");

    setSaving(true);
    const payload = {
      contact_id: Number(selectedContactId),
      invoice_number: invNumber,
      transaction_date: invDate,
      issuer_name: selectedIssuer.name,
      issuer_address: selectedIssuer.address,
      issuer_phone: selectedIssuer.phone,
      items: rows.map((r) => ({
        product_id: Number(r.product_id),
        quantity: Number(r.qty),
        price: Number(r.price),
        cost: Number(r.cost),
      })),
    };

    try {
      await api.put(`/invoices/${invoiceId}`, payload);
      alert("✅ Revisi Berhasil Disimpan!");
      router.push("/transactions");
    } catch (error: any) {
      alert(`❌ Error: ${error.response?.data?.detail || "Gagal update"}`);
    } finally {
      setSaving(false);
    }
  };

  // --- DATA OPTIONS FOR SELECT ---
  const productOptions = products.map((p) => ({
    value: p.id,
    label: p.name,
  }));

  const contactOptions = contacts.map((c) => ({
    value: c.id,
    label: c.name,
  }));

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
      {/* --- NAVBAR --- */}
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

      {/* --- MAIN CONTENT --- */}
      <main className="py-8 px-4 flex justify-center">
        {/* KERTAS INVOICE (A4 Style) */}
        <div className="bg-white shadow-2xl shadow-slate-200/50 rounded-xl overflow-hidden w-full max-w-[210mm] border border-slate-200">
          {/* HEADER WARNA */}
          <div className="bg-gradient-to-r from-slate-50 to-white border-b border-slate-100 p-8">
            <div className="flex justify-between items-start">
              {/* Kiri: Judul */}
              <div>
                <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">
                  INVOICE <span className="text-amber-500">REVISI</span>
                </h1>
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <FileText size={16} />
                  <span className="font-mono">{invNumber}</span>
                </div>
              </div>

              {/* Kanan: Tanggal */}
              <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
                  <Calendar size={12} /> Tanggal Transaksi
                </label>
                <input
                  type="date"
                  value={invDate}
                  onChange={(e) => setInvDate(e.target.value)}
                  className="text-right font-bold text-slate-700 outline-none bg-transparent w-full text-sm cursor-pointer hover:text-amber-600 transition"
                />
              </div>
            </div>
          </div>

          <div className="p-8">
            {/* GRID INFORMASI (FROM & TO) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              {/* FROM (ISSUER) */}
              <div className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                <label className="text-xs font-bold text-amber-600 uppercase mb-3 flex items-center gap-2">
                  <Box size={14} /> Penerbit (From)
                </label>

                {/* Select Issuer */}
                <div className="relative mb-2">
                  <select
                    className="w-full appearance-none bg-transparent text-lg font-bold text-slate-800 border-b border-dashed border-slate-300 pb-1 hover:border-amber-500 focus:border-amber-500 outline-none cursor-pointer transition-colors"
                    value={
                      issuers.find((i) => i.name === selectedIssuer?.name)
                        ?.id || ""
                    }
                    onChange={(e) => {
                      const iss = issuers.find(
                        (i) => String(i.id) === String(e.target.value)
                      );
                      if (iss) setSelectedIssuer(iss);
                    }}
                  >
                    {issuers.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1 text-sm text-slate-500 pl-1">
                  <div className="flex items-start gap-2">
                    <MapPin
                      size={14}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />
                    <span>{selectedIssuer?.address || "-"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={14} className="shrink-0 text-slate-400" />
                    <span>{selectedIssuer?.phone || "-"}</span>
                  </div>
                </div>
              </div>

              {/* TO (CUSTOMER) */}
              <div className="p-5 rounded-xl border border-amber-100 bg-amber-50/30 overflow-visible relative group">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-amber-100 to-transparent rounded-bl-full -mr-4 -mt-4 opacity-50"></div>

                <label className="text-xs font-bold text-slate-600 uppercase mb-3 flex items-center gap-2 relative z-10">
                  <User size={14} /> Tagihan Kepada (Bill To)
                </label>

                {/* SEARCHABLE SELECT CUSTOMER */}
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
            <div className="mb-10">
              <div className="overflow-visible rounded-lg border border-slate-200">
                <table className="w-full text-left border-collapse overflow-visible">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4 w-[40%]">Deskripsi Barang</th>
                      <th className="py-3 px-4 text-center w-[15%]">Qty</th>
                      <th className="py-3 px-4 text-right w-[20%]">
                        Harga (@)
                      </th>
                      <th className="py-3 px-4 text-right w-[20%]">Subtotal</th>
                      <th className="py-3 px-2 w-[5%]"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((row, idx) => (
                      <tr
                        key={idx}
                        className="group hover:bg-amber-50/40 transition-colors"
                      >
                        {/* PRODUCT SELECT */}
                        <td className="py-3 px-4 align-top">
                          <SearchableSelect
                            options={productOptions}
                            value={row.product_id}
                            onChange={(val) =>
                              updateRow(idx, "product_id", val)
                            }
                            placeholder="Pilih Produk..."
                          />
                        </td>

                        {/* QTY INPUT */}
                        <td className="py-3 px-4 align-top">
                          <input
                            type="number"
                            step="any"
                            min="0"
                            className="w-full text-center py-2 px-1 text-sm font-bold text-slate-700 bg-white border border-slate-200 rounded-md focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                            value={row.qty || ""}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) =>
                              updateRow(
                                idx,
                                "qty",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            placeholder="0"
                          />
                        </td>

                        {/* PRICE (DISPLAY ONLY) */}
                        <td className="py-3 px-4 text-right align-middle font-mono text-sm text-slate-600">
                          {Number(row.price).toLocaleString("id-ID")}
                        </td>

                        {/* SUBTOTAL (DISPLAY ONLY) */}
                        <td className="py-3 px-4 text-right align-middle font-mono font-bold text-slate-800 text-sm">
                          {Number(row.subtotal).toLocaleString("id-ID")}
                        </td>

                        {/* DELETE BTN */}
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

              {/* TOMBOL TAMBAH BARIS */}
              <button
                onClick={addRow}
                className="mt-4 w-full py-3 flex items-center justify-center gap-2 text-slate-500 hover:text-amber-600 text-xs font-bold uppercase tracking-wider border border-dashed border-slate-300 hover:border-amber-300 hover:bg-amber-50 rounded-lg transition-all"
              >
                <Plus size={16} /> Tambah Barang Lain
              </button>
            </div>

            {/* FOOTER TOTAL */}
            <div className="flex flex-col md:flex-row justify-between gap-8 pt-4 border-t-2 border-slate-100">
              {/* CATATAN */}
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

              {/* GRAND TOTAL */}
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
