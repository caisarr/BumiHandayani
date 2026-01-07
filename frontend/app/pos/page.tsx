"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  ShoppingCart,
  Trash2,
  Save,
  User,
  Box,
  Search,
  Loader2,
  ArrowLeft,
  Calendar,
  FileText,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// Tipe Data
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

  // Master Data
  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [issuers, setIssuers] = useState<Issuer[]>([]);

  // Selection State
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [selectedIssuer, setSelectedIssuer] = useState<Issuer | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("SEMUA");

  // Cart & Form
  const [cart, setCart] = useState<CartItem[]>([]);
  // TAMBAHAN: State untuk menandai apakah load dari localstorage sudah selesai
  const [isCartLoaded, setIsCartLoaded] = useState(false);

  // TAMBAHAN 1: Load data dari LocalStorage saat pertama kali buka
  useEffect(() => {
    const savedCart = localStorage.getItem("pos_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (err) {
        console.error("Gagal load cart:", err);
      }
    }
    setIsCartLoaded(true); // Tandai bahwa proses load selesai
  }, []);

  // TAMBAHAN 2: Simpan ke LocalStorage setiap kali keranjang berubah
  useEffect(() => {
    // Hanya simpan jika proses load awal sudah selesai (agar tidak menimpa data tersimpan dengan array kosong)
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
  useEffect(() => {
    const fetchData = async () => {
      setInitialLoading(true);
      try {
        const timestamp = new Date().getTime(); // Anti-cache
        const [resProd, resCont, resIss] = await Promise.all([
          api.get(`/products?limit=1000&_t=${timestamp}`),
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
        const ymd = now.toISOString().slice(2, 10).replace(/-/g, "");
        const hms = now.toTimeString().slice(0, 8).replace(/:/g, "");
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

  // 1. Update fungsi updateQty (sekitar baris 118)
  // Hapus validasi ketat yang memblokir angka 0, agar user bisa menghapus angka di input.
  const updateQty = (id: number, qty: number) => {
    // Kita izinkan 0 masuk ke state sementara untuk keperluan editing (agar input bisa kosong)
    // Validasi negatif tetap ada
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

  // --- GROUP CART BY CATEGORY ---
  const groupedCart = cart.reduce((acc, item) => {
    const category = item.category || "LAINNYA";
    if (!acc[category]) acc[category] = [];
    acc[category].push(item);
    return acc;
  }, {} as Record<string, CartItem[]>);

  // 3. Checkout
  const handleCheckout = async () => {
    if (!selectedContact) return alert("⚠️ Pilih Pelanggan dulu!");
    if (!selectedIssuer) return alert("⚠️ Pilih Penerbit Invoice!");
    if (cart.length === 0) return alert("⚠️ Keranjang masih kosong!");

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
      // TAMBAHAN: Bersihkan LocalStorage setelah sukses
      localStorage.removeItem("pos_cart");
      setCart([]); // Kosongkan state keranjang

      router.push(`/invoices/view/${res.data.invoice_id}`);
    } catch (error: any) {
      alert(`Gagal: ${error.response?.data?.detail || "Error sistem"}`);
      if (error.response?.data?.detail?.includes("already exists")) {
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

  if (initialLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={40} className="animate-spin text-blue-600" />
          <p className="font-medium text-sm">Menyiapkan Kasir...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* --- KOLOM KIRI: KATALOG PRODUK --- */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header Katalog */}
        <div className="px-6 py-4 border-b border-slate-200 bg-white/90 backdrop-blur-sm sticky top-0 z-10 flex flex-col gap-4">
          <div className="flex justify-between items-center w-full">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
              >
                <ArrowLeft size={20} />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  Kasir / POS
                </h1>
                <p className="text-xs text-slate-500">
                  Pilih produk untuk ditambahkan
                </p>
              </div>
            </div>

            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Cari nama barang..."
                className="bg-white border border-slate-300 rounded-full pl-10 pr-4 py-2 w-64 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="overflow-x-auto pb-1 -mx-2 px-2 scrollbar-hide">
            <div className="flex space-x-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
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
        </div>

        {/* Grid Produk */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-20">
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
                  className="group bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 cursor-pointer transition-all active:scale-[0.98] flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wide border border-slate-200 group-hover:bg-blue-50 group-hover:text-blue-600 group-hover:border-blue-100 transition-colors">
                        {p.unit}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          p.stock > 10
                            ? "text-emerald-600 bg-emerald-50"
                            : "text-rose-600 bg-rose-50"
                        }`}
                      >
                        Stok: {p.stock}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-800 leading-snug mb-1 line-clamp-2 group-hover:text-blue-700 transition-colors">
                      {p.name}
                    </h3>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-50">
                    <p className="text-blue-600 font-bold text-lg">
                      Rp {p.price.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}

            {products.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center text-slate-400 py-10">
                <Box size={40} className="mb-2 opacity-50" />
                <p>Produk tidak ditemukan</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- KOLOM KANAN: KERANJANG & CHECKOUT --- */}
      <div className="w-[400px] bg-white border-l border-slate-200 flex flex-col h-full shadow-2xl shadow-slate-200/50 z-20">
        {/* Config Transaksi (Sticky Top) */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 space-y-3">
          {/* Baris 1: Issuer & Tanggal */}
          <div className="grid grid-cols-2 gap-3">
            <div className="relative group">
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
                <Box size={10} /> Penerbit
              </label>
              <select
                className="w-full bg-white border border-slate-300 text-slate-700 py-2 px-2 rounded-lg text-xs font-bold outline-none focus:border-blue-500 cursor-pointer"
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
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
                <Calendar size={10} /> Tanggal
              </label>
              <input
                type="date"
                className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
                value={invDate}
                onChange={(e) => setInvDate(e.target.value)}
              />
            </div>
          </div>

          {/* Baris 2: Invoice No */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
              <FileText size={10} /> No. Invoice
            </label>
            <input
              type="text"
              className="w-full bg-slate-100 border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold text-slate-600 outline-none"
              value={invNumber}
              onChange={(e) => setInvNumber(e.target.value)}
            />
          </div>

          {/* Baris 3: Pelanggan */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
              <User size={10} /> Pelanggan
            </label>
            <div className="relative">
              <select
                className="w-full appearance-none bg-blue-50 border border-blue-200 text-blue-900 py-2.5 px-3 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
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
            </div>
          </div>
        </div>

        {/* List Cart Items (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-3">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                <ShoppingCart size={32} />
              </div>
              <p className="text-sm font-medium">Keranjang Kosong</p>
            </div>
          ) : (
            Object.entries(groupedCart)
              .sort(([a], [b]) => {
                const idxA = CATEGORIES.indexOf(a);
                const idxB = CATEGORIES.indexOf(b);
                return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
              })
              .map(([category, items]) => (
                <div key={category} className="mb-2">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 sticky top-0 bg-white/95 backdrop-blur-sm py-2 z-10 border-b border-slate-100">
                    {category}
                  </div>
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="group flex justify-between items-center bg-white border border-slate-100 hover:border-blue-200 p-3 rounded-xl shadow-sm hover:shadow-md transition-all"
                      >
                        <div className="flex-1">
                          <h4 className="font-bold text-sm text-slate-800 line-clamp-1">
                            {item.name}
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5">
                            @ Rp {item.price.toLocaleString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          {/* Qty Control */}
                          <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 h-8">
                            <button
                              onClick={() => updateQty(item.id, item.qty - 1)}
                              className="px-2 h-full text-slate-500 hover:text-blue-600 hover:bg-white rounded-l-lg transition"
                            >
                              -
                            </button>

                            <input
                              type="number"
                              min="0"
                              step="any"
                              // JURNAL STYLE: Jika 0, tampilkan string kosong agar placeholder terlihat bersih
                              value={item.qty || ""}
                              placeholder="0"
                              // JURNAL STYLE: Auto-select saat diklik/fokus agar tidak perlu hapus manual
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => {
                                // JURNAL STYLE: Jika kosong/NaN, anggap 0.
                                const val = parseFloat(e.target.value) || 0;
                                updateQty(item.id, val);
                              }}
                              className="w-14 text-center text-xs font-bold text-slate-800 outline-none bg-white h-full border-x border-slate-200 focus:bg-blue-50 focus:text-blue-700 transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none placeholder:text-slate-300"
                            />

                            <button
                              onClick={() => updateQty(item.id, item.qty + 1)}
                              className="px-2 h-full text-slate-500 hover:text-blue-600 hover:bg-white rounded-r-lg transition"
                            >
                              +
                            </button>
                          </div>

                          {/* Subtotal */}
                          <div className="text-right w-20">
                            <p className="font-bold text-sm text-slate-800">
                              Rp {item.subtotal.toLocaleString()}
                            </p>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-slate-300 hover:text-rose-500 p-1 rounded-md hover:bg-rose-50 transition"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
          )}
        </div>

        {/* Footer Checkout */}
        <div className="p-6 bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-30">
          <div className="flex justify-between items-end mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Total Tagihan
            </span>
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              Rp {grandTotal.toLocaleString()}
            </span>
          </div>

          <button
            onClick={handleCheckout}
            disabled={loading || cart.length === 0}
            className="w-full bg-slate-900 hover:bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-slate-300 hover:shadow-blue-200 transition-all active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Save size={20} />
            )}
            {loading ? "Memproses Transaksi..." : "Simpan & Cetak Invoice"}
          </button>
        </div>
      </div>
    </div>
  );
}
