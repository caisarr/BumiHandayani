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
  Edit3,
  X,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SearchableSelect from "@/components/SearchableSelect";
import toast from "react-hot-toast";

type Product = {
  id: number;
  name: string;
  unit: string;
  price: number;
  cost_price: number;
  stock: number;
  category?: string;
};

type Contact = { id: number; name: string; address?: string; phone?: string };
type Issuer = { id: number; name: string; address: string; phone: string };
type CartItem = Product & {
  qty: number;
  subtotal: number;
  custom_cost: number;
};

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

  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [issuers, setIssuers] = useState<Issuer[]>([]);

  const [selectedContactId, setSelectedContactId] = useState<string | number>(
    "",
  );
  const [selectedIssuerId, setSelectedIssuerId] = useState<string | number>("");
  const [selectedCategory, setSelectedCategory] = useState("SEMUA");
  const [invoiceCategory, setInvoiceCategory] = useState("BAHAN_BAKU");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartLoaded, setIsCartLoaded] = useState(false);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  useEffect(() => {
    const savedCart = localStorage.getItem("pos_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (err) {}
    }
    setIsCartLoaded(true);
  }, []);

  useEffect(() => {
    if (isCartLoaded) localStorage.setItem("pos_cart", JSON.stringify(cart));
  }, [cart, isCartLoaded]);

  const [search, setSearch] = useState("");
  const [invDate, setInvDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [invNumber, setInvNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const fetchData = async () => {
    try {
      const timestamp = new Date().getTime();
      const [resProd, resCont, resIss] = await Promise.all([
        api.get(`/products?limit=2000&_t=${timestamp}`),
        api.get(`/contacts?_t=${timestamp}`),
        api.get(`/issuers?_t=${timestamp}`),
      ]);
      setProducts(resProd.data);
      setContacts(resCont.data);
      setIssuers(resIss.data);

      if (!selectedIssuerId && resIss.data.length > 0)
        setSelectedIssuerId(resIss.data[0].id);

      if (!invNumber) {
        const now = new Date();
        const ymd = now.toISOString().slice(2, 10).replace(/-/g, "");
        const hms = now.toTimeString().slice(0, 8).replace(/:/g, "");
        setInvNumber(`INV-${ymd}-${hms}`);
      }
    } catch (err) {
      toast.error("Gagal memuat data POS");
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addToCart = (
    product: Product,
    qtyToAdd: number = 1,
    priceOverride: number | null = null,
  ) => {
    const existingIdx = cart.findIndex((c) => c.id === product.id);
    let newCart = [...cart];
    const priceToUse = priceOverride !== null ? priceOverride : product.price;

    if (existingIdx >= 0) {
      const currentItem = newCart[existingIdx];
      const newQty = currentItem.qty + qtyToAdd;
      newCart[existingIdx] = {
        ...currentItem,
        qty: newQty,
        price: priceToUse,
        subtotal: newQty * priceToUse,
      };
    } else {
      newCart.push({
        ...product,
        qty: qtyToAdd,
        price: priceToUse,
        custom_cost: product.cost_price || 0,
        subtotal: qtyToAdd * priceToUse,
      });
    }
    setCart(newCart);
  };

  const updateQty = (id: number, qty: number) => {
    if (qty < 0) return;
    setCart(
      cart.map((c) =>
        c.id === id ? { ...c, qty, subtotal: qty * c.price } : c,
      ),
    );
  };

  const updatePrice = (id: number, newPrice: number) => {
    if (newPrice < 0) return;
    setCart(
      cart.map((c) =>
        c.id === id ? { ...c, price: newPrice, subtotal: c.qty * newPrice } : c,
      ),
    );
  };

  const updateCost = (id: number, newCost: number) => {
    if (newCost < 0) return;
    setCart(
      cart.map((c) => (c.id === id ? { ...c, custom_cost: newCost } : c)),
    );
  };

  const removeFromCart = (id: number) =>
    setCart(cart.filter((c) => c.id !== id));

  const handleAiImport = async () => {
    if (!importText.trim()) return toast.error("Catatan masih kosong!");

    setIsAiProcessing(true);
    setIsImportOpen(false);

    try {
      const res = await api.post("/ai/parse-order", { raw_text: importText });
      const aiItems = res.data.items;
      let count = 0;
      let currentCart = [...cart];

      if (!aiItems || !Array.isArray(aiItems))
        throw new Error("Format respon AI tidak valid");

      aiItems.forEach((item: any) => {
        const product = products.find(
          (p) => String(p.id) === String(item.product_id),
        );
        if (product) {
          const existingIdx = currentCart.findIndex((c) => c.id === product.id);
          const priceToUse =
            item.price !== null && item.price > 0 ? item.price : product.price;
          const qtyToAdd = parseFloat(item.qty) || 1;

          if (existingIdx >= 0) {
            currentCart[existingIdx].qty += qtyToAdd;
            if (item.price !== null && item.price > 0)
              currentCart[existingIdx].price = item.price;
            currentCart[existingIdx].subtotal =
              currentCart[existingIdx].qty * currentCart[existingIdx].price;
          } else {
            currentCart.push({
              ...product,
              qty: qtyToAdd,
              price: priceToUse,
              custom_cost: product.cost_price || 0,
              subtotal: qtyToAdd * priceToUse,
            });
          }
          count++;
        }
      });

      if (count === 0) {
        toast.error("AI tidak menemukan produk yang cocok.");
      } else {
        setCart(currentCart);
        setImportText("");
        toast.success(`Berhasil! ${count} item masuk keranjang.`);
      }
    } catch (error: any) {
      toast.error(
        "Gagal diproses AI: " + (error.response?.data?.detail || error.message),
      );
    } finally {
      setIsAiProcessing(false);
    }
  };

  const grandTotal = cart.reduce((sum, item) => sum + item.subtotal, 0);

  const groupedCart = cart.reduce(
    (acc, item) => {
      const category = item.category || "LAINNYA";
      if (!acc[category]) acc[category] = [];
      acc[category].push(item);
      return acc;
    },
    {} as Record<string, CartItem[]>,
  );

  const handleCheckout = async () => {
    if (!selectedContactId) return toast.error("Pilih Pelanggan dulu!");
    if (!selectedIssuerId) return toast.error("Pilih Penerbit Invoice!");
    if (cart.length === 0) return toast.error("Keranjang masih kosong!");

    const selectedContact = contacts.find(
      (c) => String(c.id) === String(selectedContactId),
    );
    const selectedIssuer = issuers.find(
      (i) => String(i.id) === String(selectedIssuerId),
    );

    setLoading(true);
    const toastId = toast.loading("Memproses transaksi...");

    const payload = {
      contact_id: selectedContact!.id,
      invoice_number: invNumber,
      transaction_date: invDate,
      issuer_name: selectedIssuer!.name,
      issuer_address: selectedIssuer!.address,
      issuer_phone: selectedIssuer!.phone,
      invoice_category: invoiceCategory,
      items: cart.map((item) => ({
        product_id: item.id,
        quantity: item.qty,
        price: item.price,
        cost: item.custom_cost,
      })),
    };

    try {
      const res = await api.post("/invoices", payload);
      toast.success("Transaksi Berhasil!", { id: toastId });
      localStorage.removeItem("pos_cart");
      setCart([]);
      router.push(`/invoices/view/${res.data.invoice_id}`);
    } catch (error: any) {
      toast.error(`Gagal: ${error.response?.data?.detail || "Error sistem"}`, {
        id: toastId,
      });
    } finally {
      setLoading(false);
    }
  };

  const contactOptions = contacts.map((c) => ({ value: c.id, label: c.name }));
  const issuerOptions = issuers.map((i) => ({ value: i.id, label: i.name }));

  if (initialLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 size={40} className="animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    // 🚀 PERUBAHAN UTAMA: Memaksa flex-row (side-by-side) secara permanen tanpa terputus menjadi atas-bawah
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden relative flex-row">
      {/* OVERLAY PROCESSING AI */}
      {isAiProcessing && (
        <div className="fixed inset-0 z-[999] bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
              <div className="h-full bg-purple-600 animate-pulse w-full"></div>
            </div>
            <div className="relative">
              <div className="w-24 h-24 mx-auto bg-purple-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                <Sparkles
                  size={40}
                  className="text-purple-600 animate-bounce"
                />
              </div>
              <h2 className="text-2xl font-black text-slate-800 mb-2">
                AI Sedang Membaca
              </h2>
              <p className="text-slate-500 text-sm font-medium leading-relaxed mb-6">
                Robot sedang membedah catatan dapur Anda dan memasukkannya ke
                keranjang. Mohon tunggu sebentar.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL INPUT TEXT AI */}
      {isImportOpen && !isAiProcessing && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-white/20">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Sparkles className="text-purple-600" size={24} /> AI Magic
                Import
              </h3>
              <button
                onClick={() => setIsImportOpen(false)}
                className="text-slate-400 hover:text-rose-500 bg-slate-50 hover:bg-rose-50 p-2 rounded-full transition"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 bg-slate-50/50">
              <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 mb-4 text-xs md:text-sm text-purple-900 shadow-sm">
                <b>Tips:</b> AI akan secara otomatis mengenali nama barang
                meskipun disingkat atau typo. Cukup tempel catatan WA pesanan
                pembeli di bawah ini.
              </div>
              <textarea
                className="w-full h-64 border border-slate-200 rounded-2xl p-5 font-medium text-sm focus:ring-4 focus:ring-purple-500/10 focus:border-purple-400 outline-none resize-none shadow-inner bg-white"
                placeholder="Contoh:&#10;Bwg mrh 2kg&#10;Ayam potong 5 ekor&#10;Telor 1 tray"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
            </div>
            <div className="p-5 border-t border-slate-100 bg-white flex justify-end gap-3">
              <button
                onClick={() => setIsImportOpen(false)}
                className="px-6 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Batal
              </button>
              <button
                onClick={handleAiImport}
                className="px-8 py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 shadow-lg shadow-purple-200 flex items-center gap-2 transition hover:-translate-y-0.5"
              >
                <Wand2 size={18} /> Proses Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- KOLOM KIRI: KATALOG BARANG --- */}
      <div className="flex-1 flex flex-col min-w-0 h-full border-r border-slate-200 bg-slate-50/80">
        {/* Header POS Kiri */}
        <div className="px-4 md:px-6 py-4 border-b border-slate-200 bg-white z-10 shrink-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full mb-4 gap-4">
            {/* Logo & Tombol Back */}
            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/"
                className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition shadow-sm"
              >
                <ArrowLeft size={18} />
              </Link>
              <div>
                <h1 className="text-xl font-black text-slate-800 flex items-center gap-2 leading-none">
                  <Store className="text-indigo-600" size={22} /> POS Kasir
                </h1>
                <span className="text-xs text-slate-400 font-medium">
                  Sistem Penjualan
                </span>
              </div>
            </div>

            {/* Kontrol Kanan (AI & Search) */}
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
              <button
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-800 text-white hover:bg-slate-900 rounded-xl font-bold text-xs shadow-md transition hover:-translate-y-0.5 shrink-0"
              >
                <Sparkles size={16} className="text-yellow-400" /> AI Import
              </button>

              <button
                onClick={() => fetchData()}
                className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 bg-slate-50 border border-slate-200 rounded-xl transition shadow-sm shrink-0"
                title="Refresh Data"
              >
                <RefreshCcw size={16} />
              </button>

              <div className="relative w-full sm:w-56 lg:w-72">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Cari nama barang..."
                  className="bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 w-full text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Scroll Kategori */}
          <div className="flex space-x-2 overflow-x-auto pb-1 custom-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all border ${selectedCategory === cat ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-700"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* DAFTAR PRODUK (Tinggi kartu fleksibel & break-words) */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4 pb-24">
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
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="bg-white border border-slate-200 p-3.5 rounded-2xl text-left hover:border-indigo-400 hover:shadow-lg hover:-translate-y-1 active:translate-y-0 active:scale-[0.98] transition-all flex flex-col h-full min-h-[130px] w-full group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-8 h-8 bg-indigo-50 rounded-bl-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Plus size={16} className="text-indigo-600" />
                  </div>

                  {/* Teks Wrap Sempurna untuk Nama Panjang */}
                  <span className="font-bold text-slate-700 text-[13px] leading-snug break-words mb-3 flex-1 pr-4">
                    {p.name}
                  </span>

                  <div className="mt-auto pt-2 border-t border-slate-100">
                    <span className="block text-[9px] font-bold text-slate-400 mb-0.5 uppercase tracking-wider">
                      {p.unit}
                    </span>
                    <span className="font-black text-slate-900 text-[15px]">
                      Rp {p.price.toLocaleString()}
                    </span>
                  </div>
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* --- KOLOM KANAN: KERANJANG (FLEXIBEL WIDTH UNTUK SPLIT SCREEN) --- */}
      {/* Menggunakan persentase untuk flexibilitas responsif yang rapi */}
      <div className="w-[45%] max-w-[420px] min-w-[300px] bg-white flex flex-col h-full shadow-[-10px_0_30px_rgba(0,0,0,0.05)] z-20 shrink-0">
        {/* HEADER KERANJANG */}
        <div className="p-4 bg-white border-b border-slate-100 space-y-4 shrink-0">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              <ShoppingCart size={18} className="text-indigo-600" /> Keranjang
            </h2>
            <div className="text-[11px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-lg">
              {invNumber}
            </div>
          </div>

          <div className="flex bg-slate-50 p-1.5 rounded-xl border border-slate-200">
            <button
              onClick={() => setInvoiceCategory("BAHAN_BAKU")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${invoiceCategory === "BAHAN_BAKU" ? "bg-white text-indigo-700 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-700"}`}
            >
              Bahan Baku
            </button>
            <button
              onClick={() => setInvoiceCategory("OPERASIONAL")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${invoiceCategory === "OPERASIONAL" ? "bg-white text-rose-600 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-700"}`}
            >
              Operasional
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="relative z-40">
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">
                Penerbit Nota
              </label>
              <SearchableSelect
                options={issuerOptions}
                value={selectedIssuerId}
                onChange={(val) => setSelectedIssuerId(val)}
                placeholder="Pilih..."
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">
                Tgl. Transaksi
              </label>
              <input
                type="date"
                className="w-full h-[38px] bg-white border border-slate-300 rounded-lg px-2 text-xs font-bold text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 transition-all shadow-sm"
                value={invDate}
                onChange={(e) => setInvDate(e.target.value)}
              />
            </div>
          </div>

          <div className="relative z-30">
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">
              Pelanggan
            </label>
            <SearchableSelect
              options={contactOptions}
              value={selectedContactId}
              onChange={(val) => setSelectedContactId(val)}
              placeholder="-- Cari Nama Pelanggan --"
              className="shadow-sm border-slate-300"
            />
          </div>
        </div>

        {/* ISI KERANJANG */}
        <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 bg-slate-50/50 relative z-0 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4 opacity-70">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                <ShoppingCart size={32} className="text-slate-400" />
              </div>
              <p className="text-sm font-bold text-slate-400">
                Keranjang masih kosong
              </p>
            </div>
          ) : (
            Object.entries(groupedCart)
              .sort(
                ([a], [b]) =>
                  (CATEGORIES.indexOf(a) === -1 ? 999 : CATEGORIES.indexOf(a)) -
                  (CATEGORIES.indexOf(b) === -1 ? 999 : CATEGORIES.indexOf(b)),
              )
              .map(([category, items]) => (
                <div
                  key={category}
                  className="mb-4 animate-in slide-in-from-right-4 duration-300"
                >
                  <div className="flex items-center gap-2 mb-2.5 px-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
                      {category}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white border border-slate-200 p-3 rounded-2xl shadow-sm flex flex-col gap-3 group hover:border-indigo-300 hover:shadow-md transition-all"
                      >
                        <div className="flex justify-between items-start">
                          {/* Nama Produk wrap di keranjang */}
                          <h4 className="font-bold text-[13px] text-slate-800 break-words pr-3 leading-snug">
                            {item.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-slate-300 hover:text-rose-500 bg-slate-50 hover:bg-rose-50 p-1.5 rounded-lg transition-colors shrink-0"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-slate-50 rounded-xl p-2 border border-slate-100">
                            <label className="text-[9px] font-bold text-indigo-500 uppercase block mb-1">
                              Harga Jual
                            </label>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-slate-400 font-bold">
                                Rp
                              </span>
                              <input
                                type="number"
                                step="any"
                                className="w-full text-xs font-bold text-slate-800 bg-transparent outline-none min-w-0"
                                value={item.price || ""}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) =>
                                  updatePrice(
                                    item.id,
                                    parseFloat(e.target.value) || 0,
                                  )
                                }
                              />
                            </div>
                          </div>
                          <div className="bg-slate-50 rounded-xl p-2 border border-slate-100">
                            <label className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                              Modal <Edit3 size={10} />
                            </label>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-slate-400 font-bold">
                                Rp
                              </span>
                              <input
                                type="number"
                                step="any"
                                className="w-full text-xs font-semibold text-slate-600 bg-transparent outline-none focus:text-orange-600 min-w-0"
                                value={item.custom_cost || ""}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) =>
                                  updateCost(
                                    item.id,
                                    parseFloat(e.target.value) || 0,
                                  )
                                }
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200">
                            <button
                              onClick={() => updateQty(item.id, item.qty - 1)}
                              className="w-7 h-7 flex justify-center items-center bg-white rounded-lg text-slate-600 shadow-sm hover:text-indigo-600 active:bg-slate-50 transition"
                            >
                              <Minus size={14} strokeWidth={3} />
                            </button>
                            <input
                              type="number"
                              step="any"
                              value={item.qty || ""}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) =>
                                updateQty(
                                  item.id,
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                              className="w-10 text-center text-[13px] font-black text-slate-800 bg-transparent outline-none appearance-none min-w-0"
                            />
                            <button
                              onClick={() => updateQty(item.id, item.qty + 1)}
                              className="w-7 h-7 flex justify-center items-center bg-white rounded-lg text-slate-600 shadow-sm hover:text-indigo-600 active:bg-slate-50 transition"
                            >
                              <Plus size={14} strokeWidth={3} />
                            </button>
                          </div>
                          <div className="font-black text-[15px] text-slate-800 shrink-0">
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

        {/* FOOTER CHECKOUT */}
        <div className="p-4 md:p-5 bg-white border-t border-slate-200 z-30 shadow-[0_-10px_30px_rgba(0,0,0,0.03)] shrink-0">
          <div className="flex justify-between items-end mb-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Total Tagihan
              </span>
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                {cart.length} Item
              </span>
            </div>
            <div className="text-3xl font-black text-slate-900 tracking-tighter flex items-start">
              <span className="text-sm font-bold text-slate-400 mt-1 mr-1">
                Rp
              </span>
              {grandTotal.toLocaleString()}
            </div>
          </div>
          <button
            onClick={handleCheckout}
            disabled={loading || cart.length === 0}
            className={`w-full text-white font-bold py-4 rounded-2xl shadow-lg transition-all active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none flex justify-center items-center gap-2 ${invoiceCategory === "OPERASIONAL" ? "bg-rose-600 hover:bg-rose-700 shadow-rose-200" : "bg-slate-900 hover:bg-slate-800 shadow-slate-300"}`}
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Save size={20} />
            )}{" "}
            {loading ? "Memproses..." : `SIMPAN TRANSAKSI`}
          </button>
        </div>
      </div>
    </div>
  );
}
