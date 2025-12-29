"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { ShoppingCart, Trash2, Save, User, Box, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

// Tipe Data
type Product = {
  id: number;
  name: string;
  unit: string;
  price: number;
  stock: number;
};
type Contact = { id: number; name: string; address?: string; phone?: string };
type Issuer = { id: number; name: string; address: string; phone: string };
type CartItem = Product & { qty: number; subtotal: number };

export default function POSPage() {
  const router = useRouter();

  // Master Data
  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [issuers, setIssuers] = useState<Issuer[]>([]);

  // Selection State
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [selectedIssuer, setSelectedIssuer] = useState<Issuer | null>(null);

  // Cart & Form
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [invDate, setInvDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [invNumber, setInvNumber] = useState("");

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // 1. Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      setInitialLoading(true);
      try {
        const timestamp = new Date().getTime(); // Anti-cache
        const [resProd, resCont, resIss] = await Promise.all([
          api.get(`/products?limit=100&_t=${timestamp}`),
          api.get(`/contacts?_t=${timestamp}`),
          api.get(`/issuers?_t=${timestamp}`),
        ]);
        setProducts(resProd.data);
        setContacts(resCont.data);
        setIssuers(resIss.data);

        if (resIss.data.length > 0) {
          setSelectedIssuer(resIss.data[0]);
        }

        const now = new Date();
        const ymd = now.toISOString().slice(2, 10).replace(/-/g, ""); // 251225
        const hms = now.toTimeString().slice(0, 8).replace(/:/g, ""); // 143005
        setInvNumber(`INV-${ymd}-${hms}`);
      } catch (err) {
        console.error("Gagal load data:", err);
      } finally {
        setInitialLoading(false);
      }
    };
    fetchData();
  }, []);

  // 2. Cart Logic
  const addToCart = (product: Product) => {
    const existing = cart.find((c) => c.id === product.id);
    if (existing) {
      setCart(
        cart.map((c) =>
          c.id === product.id
            ? { ...c, qty: c.qty + 1, subtotal: (c.qty + 1) * c.price }
            : c
        )
      );
    } else {
      setCart([...cart, { ...product, qty: 1, subtotal: product.price }]);
    }
  };

  const updateQty = (id: number, qty: number) => {
    if (qty < 1) return;
    setCart(
      cart.map((c) =>
        c.id === id ? { ...c, qty, subtotal: qty * c.price } : c
      )
    );
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter((c) => c.id !== id));
  };

  const grandTotal = cart.reduce((sum, item) => sum + item.subtotal, 0);

  // 3. Checkout
  const handleCheckout = async () => {
    if (!selectedContact) return alert("Pilih Pelanggan dulu!");
    if (!selectedIssuer) return alert("Pilih Penerbit Invoice (Kop Surat)!");
    if (cart.length === 0) return alert("Keranjang masih kosong!");

    setLoading(true);
    const payload = {
      contact_id: selectedContact.id,
      invoice_number: invNumber,
      transaction_date: invDate,
      issuer_name: selectedIssuer.name,
      issuer_address: selectedIssuer.address,
      issuer_phone: selectedIssuer.phone,
      items: cart.map((item) => ({
        product_id: item.id,
        quantity: item.qty,
        price: item.price,
      })),
    };

    try {
      const res = await api.post("/invoices", payload);
      alert("✅ Transaksi Berhasil!");
      router.push(`/invoices/view/${res.data.invoice_id}`);
    } catch (error: any) {
      alert(`Gagal: ${error.response?.data?.detail || "Error sistem"}`);
      if (error.response?.data?.detail?.includes("already exists")) {
        const now = new Date();
        const hms = now.toTimeString().slice(0, 8).replace(/:/g, "");
        setInvNumber(
          (prev) => `${prev.split("-")[0]}-${prev.split("-")[1]}-${hms}`
        );
        alert(
          "Nomor Invoice bentrok, sistem telah memperbarui nomor. Silakan coba simpan lagi."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-100 text-blue-600">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={48} className="animate-spin" />
          <p className="font-bold">Menyiapkan Kasir...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-800 overflow-hidden">
      {/* KIRI: Katalog Produk */}
      <div className="w-2/3 p-6 flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Kasir / POS</h1>
            <p className="text-sm text-slate-500">
              Buat transaksi penjualan baru
            </p>
          </div>
          <input
            type="text"
            placeholder="Cari produk..."
            className="bg-white border border-slate-300 rounded-xl px-4 py-2 w-64 focus:ring-2 focus:ring-blue-500 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-3 gap-4 overflow-y-auto pb-20">
          {products
            .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
            .map((p) => (
              <div
                key={p.id}
                onClick={() => addToCart(p)}
                className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md cursor-pointer border border-slate-200 transition active:scale-95 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                      {p.unit}
                    </span>
                    <span
                      className={`text-[10px] font-bold ${
                        p.stock > 10 ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      Stok: {p.stock}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-800 leading-tight mb-1">
                    {p.name}
                  </h3>
                </div>
                <p className="text-blue-600 font-black mt-2">
                  Rp {p.price.toLocaleString()}
                </p>
              </div>
            ))}
        </div>
      </div>

      {/* KANAN: Cart & Checkout */}
      <div className="w-1/3 bg-white border-l border-slate-200 flex flex-col h-full shadow-xl z-10">
        <div className="p-6 bg-slate-50 border-b border-slate-200">
          {/* PILIH ISSUER */}
          <div className="mb-4">
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">
              Diterbitkan Oleh (Kop Surat)
            </label>
            <div className="relative">
              <select
                className="w-full appearance-none bg-white border border-slate-300 text-slate-700 py-2 px-3 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 font-bold text-sm"
                onChange={(e) => {
                  const iss = issuers.find(
                    (i) => i.id.toString() === e.target.value
                  );
                  setSelectedIssuer(iss || null);
                }}
                value={selectedIssuer?.id || ""}
              >
                {issuers.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-700">
                <Box size={14} />
              </div>
            </div>
            {selectedIssuer && (
              <p className="text-[10px] text-slate-400 mt-1 truncate">
                {selectedIssuer.address}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">
                No. Invoice
              </label>
              <input
                type="text"
                className="w-full bg-white border border-slate-300 rounded p-2 text-sm font-bold outline-none"
                value={invNumber}
                onChange={(e) => setInvNumber(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">
                Tanggal
              </label>
              <input
                type="date"
                className="w-full bg-white border border-slate-300 rounded p-2 text-sm outline-none"
                value={invDate}
                onChange={(e) => setInvDate(e.target.value)}
              />
            </div>
          </div>

          {/* PILIH KONTAK */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">
              Pelanggan
            </label>
            <div className="relative">
              <select
                className="w-full appearance-none bg-blue-50 border border-blue-200 text-blue-900 py-2.5 px-3 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 font-bold"
                onChange={(e) => {
                  const c = contacts.find(
                    (contact) => contact.id.toString() === e.target.value
                  );
                  setSelectedContact(c || null);
                }}
                value={selectedContact?.id || ""}
              >
                <option value="">-- Pilih Pelanggan --</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-blue-600">
                <User size={16} />
              </div>
            </div>
          </div>
        </div>

        {/* List Item Cart */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50">
              <ShoppingCart size={48} className="mb-2" />
              <p>Keranjang Kosong</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center bg-white border border-slate-100 p-3 rounded-lg shadow-sm"
              >
                <div className="flex-1">
                  <h4 className="font-bold text-sm text-slate-800">
                    {item.name}
                  </h4>
                  <p className="text-xs text-slate-500">
                    Rp {item.price.toLocaleString()} x {item.qty}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center border rounded-lg bg-slate-50">
                    <button
                      onClick={() => updateQty(item.id, item.qty - 1)}
                      className="px-2 py-1 text-slate-600 hover:bg-slate-200 rounded-l"
                    >
                      -
                    </button>
                    <span className="px-2 text-sm font-bold w-8 text-center">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => updateQty(item.id, item.qty + 1)}
                      className="px-2 py-1 text-slate-600 hover:bg-slate-200 rounded-r"
                    >
                      +
                    </button>
                  </div>
                  <div className="text-right w-20">
                    <p className="font-bold text-sm">
                      Rp {item.subtotal.toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-slate-300 hover:text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Total */}
        <div className="p-6 bg-slate-50 border-t border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <span className="text-slate-500">Total Tagihan</span>
            <span className="text-2xl font-black text-slate-900">
              Rp {grandTotal.toLocaleString()}
            </span>
          </div>
          <button
            onClick={handleCheckout}
            disabled={loading || cart.length === 0}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition disabled:opacity-50 flex justify-center items-center gap-2"
          >
            {loading ? (
              "Memproses..."
            ) : (
              <>
                <Save size={20} /> Simpan & Cetak Invoice
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
