"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  ShoppingCart,
  Trash2,
  Save,
  Search,
  Loader2,
  ArrowLeft,
  Plus,
  Minus,
  Store,
  RefreshCcw,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SearchableSelect from "@/components/SearchableSelect";

// --- TIPE DATA ---
type Product = {
  id: number;
  name: string;
  unit: string;
  price: number;
  stock: number;
  category?: string;
};
type Contact = { id: number; name: string; address?: string; phone?: string };
type Issuer = { id: number; name: string; address: string; phone: string };
type CartItem = Product & { qty: number; subtotal: number };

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

export default function POSPage() {
  const router = useRouter();

  // --- MASTER DATA ---
  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [issuers, setIssuers] = useState<Issuer[]>([]);

  // --- SELECTION STATE ---
  const [selectedContactId, setSelectedContactId] = useState<string | number>(
    ""
  );
  const [selectedIssuerId, setSelectedIssuerId] = useState<string | number>("");
  const [selectedCategory, setSelectedCategory] = useState("SEMUA");

  // --- CART & FORM ---
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartLoaded, setIsCartLoaded] = useState(false);

  // Load Cart dari LocalStorage
  useEffect(() => {
    const savedCart = localStorage.getItem("pos_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (err) {
        console.error("Gagal load cart:", err);
      }
    }
    setIsCartLoaded(true);
  }, []);

  // Simpan Cart ke LocalStorage
  useEffect(() => {
    if (isCartLoaded) {
      localStorage.setItem("pos_cart", JSON.stringify(cart));
    }
  }, [cart, isCartLoaded]);

  const [search, setSearch] = useState("");
  const [invDate, setInvDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [invNumber, setInvNumber] = useState("");

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // 1. Fetch Data
  const fetchData = async () => {
    try {
      const timestamp = new Date().getTime();
      const [resProd, resCont, resIss] = await Promise.all([
        api.get(`/products?limit=1000&_t=${timestamp}`),
        api.get(`/contacts?_t=${timestamp}`),
        api.get(`/issuers?_t=${timestamp}`),
      ]);
      setProducts(resProd.data);
      setContacts(resCont.data);
      setIssuers(resIss.data);

      if (!selectedIssuerId && resIss.data.length > 0) {
        setSelectedIssuerId(resIss.data[0].id);
      }

      if (!invNumber) {
        const now = new Date();
        const ymd = now.toISOString().slice(2, 10).replace(/-/g, "");
        const hms = now.toTimeString().slice(0, 8).replace(/:/g, "");
        setInvNumber(`INV-${ymd}-${hms}`);
      }
    } catch (err) {
      console.error("Gagal load data:", err);
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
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
    if (qty < 0) return;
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

  const groupedCart = cart.reduce((acc, item) => {
    const category = item.category || "LAINNYA";
    if (!acc[category]) acc[category] = [];
    acc[category].push(item);
    return acc;
  }, {} as Record<string, CartItem[]>);

  // 3. Checkout
  const handleCheckout = async () => {
    if (!selectedContactId) return alert("⚠️ Pilih Pelanggan dulu!");
    if (!selectedIssuerId) return alert("⚠️ Pilih Penerbit Invoice!");
    if (cart.length === 0) return alert("⚠️ Keranjang masih kosong!");

    const selectedContact = contacts.find(
      (c) => c.id.toString() === selectedContactId.toString()
    );
    const selectedIssuer = issuers.find(
      (i) => i.id.toString() === selectedIssuerId.toString()
    );

    if (!selectedContact || !selectedIssuer)
      return alert("Data kontak/issuer tidak valid");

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
      localStorage.removeItem("pos_cart");
      setCart([]);
      router.push(`/invoices/view/${res.data.invoice_id}`);
    } catch (error: any) {
      alert(`Gagal: ${error.response?.data?.detail || "Error sistem"}`);
      if (
        error.response?.data?.detail?.includes("already exists") ||
        error.message?.includes("duplicate")
      ) {
        const now = new Date();
        const hms = now.toTimeString().slice(0, 8).replace(/:/g, "");
        setInvNumber(
          (prev) => `${prev.split("-")[0]}-${prev.split("-")[1]}-${hms}`
        );
        alert("Nomor Invoice diperbarui otomatis. Silakan simpan lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  const contactOptions = contacts.map((c) => ({ value: c.id, label: c.name }));
  const issuerOptions = issuers.map((i) => ({ value: i.id, label: i.name }));

  if (initialLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={40} className="animate-spin text-indigo-600" />
          <p className="font-medium text-sm">Menyiapkan Kasir...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-900 overflow-hidden">
      {/* --- KOLOM KIRI: KATALOG PRODUK --- */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* HEADER KATALOG (RESPONSIVE) */}
        <div className="px-6 py-5 border-b border-slate-200 bg-white shadow-sm z-10">
          {/* Baris Atas: Judul & Search */}
          {/* Menggunakan flex-wrap agar responsif saat layar split/sempit */}
          <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center w-full mb-4 gap-4">
            {/* Judul & Back Button */}
            <div className="flex items-center gap-4 w-full xl:w-auto">
              <Link
                href="/"
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-100 transition-all shadow-sm"
              >
                <ArrowLeft size={20} />
              </Link>
              <div>
                <h1 className="text-xl font-black text-slate-800 flex items-center gap-2">
                  <Store className="text-indigo-600" size={24} />
                  POS <span className="text-slate-400 font-medium">System</span>
                </h1>
              </div>
            </div>

            {/* Tombol Refresh & Search Bar */}
            <div className="flex items-center gap-3 w-full xl:w-auto">
              <button
                onClick={() => fetchData()}
                className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-xl border border-transparent hover:border-slate-200 transition"
                title="Refresh Data"
              >
                <RefreshCcw size={18} />
              </button>

              {/* Search Container: Lebar full di mobile, fix di desktop */}
              <div className="relative group w-full xl:w-auto">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Search size={18} />
                </div>
                <input
                  type="text"
                  placeholder="Cari nama barang..."
                  className="bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 w-full xl:w-72 text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-inner"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex space-x-2 overflow-x-auto pb-1 scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all border ${
                  selectedCategory === cat
                    ? "bg-slate-800 text-white border-slate-800 shadow-lg shadow-slate-800/20"
                    : "bg-white text-slate-500 border-slate-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid Produk */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-slate-100/50">
          {/* Grid responsif: 2 kolom di mobile, naik bertahap */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 pb-20">
            {products
              .filter((p) => {
                const matchesSearch = p.name
                  .toLowerCase()
                  .includes(search.toLowerCase());
                const matchesCategory =
                  selectedCategory === "SEMUA" ||
                  (p.category || "LAINNYA") === selectedCategory;
                return matchesSearch && matchesCategory;
              })
              .map((p) => (
                <div
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="group bg-white p-4 rounded-2xl border border-slate-200 hover:border-indigo-400 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 cursor-pointer transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-full"
                >
                  <div className="absolute inset-0 bg-indigo-50/0 group-hover:bg-indigo-50/30 transition-colors duration-300" />

                  <div className="relative z-10">
                    <div className="flex justify-start items-start mb-3">
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md uppercase">
                        {p.unit}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-700 text-sm leading-snug mb-1 line-clamp-2 group-hover:text-indigo-700 transition-colors">
                      {p.name}
                    </h3>
                  </div>

                  <div className="relative z-10 mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <p className="text-slate-800 font-black text-sm">
                      Rp {p.price.toLocaleString()}
                    </p>
                    <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      <Plus size={14} strokeWidth={3} />
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* --- KOLOM KANAN: KERANJANG & CHECKOUT --- */}
      {/* Lebar fixed 420px di desktop, mungkin perlu disesuaikan jika layar sangat kecil, tapi oke untuk split 50% */}
      <div className="w-[420px] bg-white border-l border-slate-200 flex flex-col h-full shadow-2xl shadow-slate-300/50 z-20 relative flex-shrink-0">
        {/* Config Transaksi */}
        <div className="p-5 bg-white border-b border-slate-200 space-y-4 relative z-30">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              <ShoppingCart size={16} /> Keranjang
            </h2>
            <div className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded">
              {invNumber}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="relative z-40">
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">
                Penerbit
              </label>
              <SearchableSelect
                options={issuerOptions}
                value={selectedIssuerId}
                onChange={(val) => setSelectedIssuerId(val)}
                placeholder="Pilih..."
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">
                Tanggal
              </label>
              <input
                type="date"
                className="w-full bg-white border border-slate-300 rounded-lg px-2 py-2 text-xs font-bold text-slate-700 outline-none focus:border-indigo-500 h-[42px]"
                value={invDate}
                onChange={(e) => setInvDate(e.target.value)}
              />
            </div>
          </div>

          <div className="relative z-30">
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">
              Pelanggan
            </label>
            <SearchableSelect
              options={contactOptions}
              value={selectedContactId}
              onChange={(val) => setSelectedContactId(val)}
              placeholder="-- Cari Pelanggan --"
              className="shadow-sm"
            />
          </div>
        </div>

        {/* List Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30 relative z-0">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4 opacity-60">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center border-2 border-dashed border-slate-200">
                <ShoppingCart size={36} />
              </div>
              <p className="text-sm font-medium">Belum ada barang</p>
            </div>
          ) : (
            Object.entries(groupedCart)
              .sort(([a], [b]) => {
                const idxA = CATEGORIES.indexOf(a);
                const idxB = CATEGORIES.indexOf(b);
                return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
              })
              .map(([category, items]) => (
                <div
                  key={category}
                  className="mb-2 animate-in slide-in-from-right-4 duration-300"
                >
                  <div className="flex items-center gap-2 mb-2 px-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
                      {category}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="group flex flex-col gap-2 bg-white border border-slate-200 p-3 rounded-xl shadow-sm hover:shadow-md hover:border-indigo-200 transition-all"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-sm text-slate-800 line-clamp-1">
                              {item.name}
                            </h4>
                            <p className="text-[11px] text-slate-400">
                              @ Rp {item.price.toLocaleString()}
                            </p>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-slate-300 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-50 mt-1">
                          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 shadow-inner">
                            <button
                              onClick={() => updateQty(item.id, item.qty - 1)}
                              className="w-7 h-7 flex items-center justify-center bg-white rounded-md text-slate-500 shadow-sm hover:text-indigo-600 active:scale-95 transition-all"
                            >
                              <Minus size={12} strokeWidth={3} />
                            </button>

                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={item.qty || ""}
                              placeholder="0"
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                updateQty(item.id, val);
                              }}
                              className="w-12 text-center text-xs font-bold text-slate-700 bg-transparent outline-none appearance-none"
                            />

                            <button
                              onClick={() => updateQty(item.id, item.qty + 1)}
                              className="w-7 h-7 flex items-center justify-center bg-white rounded-md text-slate-500 shadow-sm hover:text-indigo-600 active:scale-95 transition-all"
                            >
                              <Plus size={12} strokeWidth={3} />
                            </button>
                          </div>

                          <div className="font-mono font-bold text-sm text-slate-800">
                            Rp {item.subtotal.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
          )}
        </div>

        {/* Footer Checkout */}
        <div className="p-6 bg-white border-t border-slate-200 z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <div className="flex justify-between items-end mb-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Total Tagihan
              </span>
              <span className="text-xs text-slate-400">
                {cart.length} Item di keranjang
              </span>
            </div>
            <div className="text-3xl font-black text-slate-900 tracking-tight flex items-start">
              <span className="text-sm font-medium text-slate-400 mt-1 mr-1">
                Rp
              </span>
              {grandTotal.toLocaleString()}
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={loading || cart.length === 0}
            className="w-full bg-slate-900 hover:bg-indigo-600 text-white font-bold py-4 rounded-xl shadow-xl shadow-slate-200 hover:shadow-indigo-200 transition-all active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed flex justify-center items-center gap-3"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Save size={20} />
            )}
            {loading ? "Memproses Transaksi..." : "BAYAR & SIMPAN"}
          </button>
        </div>
      </div>
    </div>
  );
}
