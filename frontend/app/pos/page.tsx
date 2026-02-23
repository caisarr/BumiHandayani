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
    if (isCartLoaded) {
      localStorage.setItem("pos_cart", JSON.stringify(cart));
    }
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
        price: priceOverride !== null ? priceOverride : currentItem.price,
        subtotal:
          newQty * (priceOverride !== null ? priceOverride : currentItem.price),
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

  const removeFromCart = (id: number) => {
    setCart(cart.filter((c) => c.id !== id));
  };

  const handleAiImport = async () => {
    if (!importText.trim()) return;

    setIsAiProcessing(true);
    const toastId = toast.loading("🤖 AI sedang membaca catatan dapur...");

    try {
      const res = await api.post("/ai/parse-order", { raw_text: importText });
      const aiItems = res.data.items;
      let count = 0;
      let currentCart = [...cart];

      if (!aiItems || !Array.isArray(aiItems)) {
        throw new Error("Format respon AI tidak valid");
      }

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
            if (item.price !== null && item.price > 0) {
              currentCart[existingIdx].price = item.price;
            }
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
        toast.error("AI tidak menemukan produk yang cocok.", { id: toastId });
      } else {
        setCart(currentCart);
        setImportText("");
        setIsImportOpen(false);
        toast.success(`Berhasil! ${count} item masuk keranjang.`, {
          id: toastId,
        });
      }
    } catch (error: any) {
      toast.error("Gagal: " + (error.response?.data?.detail || error.message), {
        id: toastId,
      });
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
    if (!selectedContactId) return toast.error("⚠️ Pilih Pelanggan dulu!");
    if (!selectedIssuerId) return toast.error("⚠️ Pilih Penerbit Invoice!");
    if (cart.length === 0) return toast.error("⚠️ Keranjang masih kosong!");

    const selectedContact = contacts.find(
      (c) => String(c.id) === String(selectedContactId),
    );
    const selectedIssuer = issuers.find(
      (i) => String(i.id) === String(selectedIssuerId),
    );

    if (!selectedContact || !selectedIssuer)
      return toast.error("Data kontak/issuer tidak valid");

    setLoading(true);
    const toastId = toast.loading("Memproses transaksi...");

    const payload = {
      contact_id: selectedContact.id,
      invoice_number: invNumber,
      transaction_date: invDate,
      issuer_name: selectedIssuer.name,
      issuer_address: selectedIssuer.address,
      issuer_phone: selectedIssuer.phone,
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
      toast.success("✅ Transaksi Berhasil!", { id: toastId });
      localStorage.removeItem("pos_cart");
      setCart([]);
      router.push(`/invoices/view/${res.data.invoice_id}`);
    } catch (error: any) {
      toast.error(`Gagal: ${error.response?.data?.detail || "Error sistem"}`, {
        id: toastId,
      });
      if (error.response?.data?.detail?.includes("already exists")) {
        const now = new Date();
        const hms = now.toTimeString().slice(0, 8).replace(/:/g, "");
        setInvNumber(
          (prev) => `${prev.split("-")[0]}-${prev.split("-")[1]}-${hms}`,
        );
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
        <Loader2 size={40} className="animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-900 overflow-hidden relative">
      {isImportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Sparkles
                  className="text-purple-600 fill-purple-100"
                  size={24}
                />{" "}
                AI Magic Import
              </h3>
              <button
                onClick={() => setIsImportOpen(false)}
                className="text-slate-400 hover:text-rose-500"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 flex-1 overflow-y-auto touch-scroll">
              <div className="bg-purple-50 border border-purple-100 rounded-lg p-3 mb-4 text-xs text-purple-900 flex items-start gap-2">
                <Sparkles
                  size={20}
                  className="shrink-0 mt-0.5 text-purple-600"
                />
                <div>
                  <p className="font-bold text-sm">
                    Gunakan AI untuk Membaca Catatan Dapur!
                  </p>
                  <p className="mt-1 opacity-90 leading-relaxed">
                    AI akan secara otomatis mengenali nama barang meskipun
                    disingkat, typo, atau menggunakan nama lain. <br />
                    Contoh: <strong>"Bwg mrh 2kg, Sawi 3ik"</strong> akan
                    otomatis dideteksi dengan benar.
                  </p>
                </div>
              </div>
              <textarea
                className="w-full h-64 border border-slate-300 rounded-xl p-4 font-mono text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none resize-none placeholder:text-slate-400"
                placeholder={`Tempel catatan dari Excel/WhatsApp di sini...`}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button
                onClick={() => setIsImportOpen(false)}
                className="px-5 py-2.5 rounded-lg font-bold text-slate-600 hover:bg-slate-200 transition"
              >
                Batal
              </button>
              <button
                onClick={handleAiImport}
                disabled={isAiProcessing}
                className="px-6 py-2.5 rounded-lg font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-lg shadow-purple-200 transition flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isAiProcessing ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Wand2 size={18} />
                )}
                {isAiProcessing ? "AI Sedang Berpikir..." : "Proses dengan AI"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- KOLOM KIRI: KATALOG BARANG --- */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-6 py-4 border-b border-slate-200 bg-white shadow-sm z-10">
          <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center w-full mb-3 gap-3">
            <div className="flex items-center gap-3 w-full xl:w-auto">
              <Link
                href="/"
                className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all shadow-sm"
              >
                <ArrowLeft size={18} />
              </Link>
              <div>
                <h1 className="text-lg font-black text-slate-800 flex items-center gap-2">
                  <Store className="text-indigo-600" size={20} /> POS System
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full xl:w-auto">
              <button
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 text-white hover:bg-slate-900 rounded-lg font-bold text-xs shadow-md transition group"
                title="Paste dari Excel"
              >
                <Sparkles
                  size={14}
                  className="text-yellow-400 group-hover:animate-pulse"
                />{" "}
                AI Import
              </button>
              <button
                onClick={() => fetchData()}
                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition"
              >
                <RefreshCcw size={16} />
              </button>
              <div className="relative group w-full xl:w-auto">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Cari barang..."
                  className="bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 w-full xl:w-64 text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex space-x-2 overflow-x-auto pb-1 scrollbar-hide touch-scroll">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all border ${selectedCategory === cat ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-500 border-slate-200 hover:bg-indigo-50"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* --- DAFTAR PRODUK SUPER SIMPEL --- */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar touch-scroll bg-slate-100/50">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8 gap-2.5 pb-20">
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
                  className="bg-white border border-slate-200 p-3 rounded-xl text-left hover:border-indigo-400 hover:shadow-sm active:border-indigo-600 active:bg-indigo-50 active:scale-[0.97] transition-all flex flex-col justify-between min-h-[85px] w-full"
                >
                  <span className="font-bold text-slate-700 text-[11px] md:text-xs leading-tight line-clamp-2">
                    {p.name}
                  </span>
                  <span className="font-black text-slate-900 text-xs md:text-sm mt-1">
                    Rp {p.price.toLocaleString()}
                  </span>
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* --- KOLOM KANAN: KERANJANG --- */}
      <div className="w-[420px] bg-white border-l border-slate-200 flex flex-col h-full shadow-2xl z-20 relative flex-shrink-0">
        <div className="p-5 bg-white border-b border-slate-200 space-y-4 relative z-30">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              <ShoppingCart size={16} /> Keranjang
            </h2>
            <div className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded">
              {invNumber}
            </div>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setInvoiceCategory("BAHAN_BAKU")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${invoiceCategory === "BAHAN_BAKU" ? "bg-white text-indigo-600 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700"}`}
            >
              Bahan Baku
            </button>
            <button
              onClick={() => setInvoiceCategory("OPERASIONAL")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${invoiceCategory === "OPERASIONAL" ? "bg-white text-rose-600 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700"}`}
            >
              Operasional
            </button>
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
                className="w-full bg-white border border-slate-300 rounded-lg px-2 py-2 text-xs font-bold text-slate-700 outline-none"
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

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30 relative z-0 touch-scroll">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4 opacity-60">
              <ShoppingCart size={36} />
              <p className="text-sm font-medium">Belum ada barang</p>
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
                        className="group flex flex-col gap-2 bg-white border border-slate-200 p-3 rounded-xl shadow-sm hover:shadow-md transition-all"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-bold text-sm text-slate-800 line-clamp-1">
                              {item.name}
                            </h4>
                            <div className="flex items-center gap-4 mt-2">
                              <div>
                                <label className="text-[9px] font-bold text-indigo-400 uppercase block mb-0.5">
                                  Harga Jual
                                </label>
                                <div className="flex items-center gap-1 group/price">
                                  <span className="text-[10px] text-slate-400 font-sans">
                                    Rp
                                  </span>
                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    className="w-20 text-base md:text-xs font-bold text-slate-700 bg-transparent border-b border-dotted border-slate-300 focus:border-indigo-500 outline-none px-0 py-0.5"
                                    value={item.price}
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
                              <div>
                                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5 flex items-center gap-1">
                                  Modal <Edit3 size={8} />
                                </label>
                                <div className="flex items-center gap-1">
                                  <span className="text-[10px] text-slate-400 font-sans">
                                    Rp
                                  </span>
                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    className="w-20 text-base md:text-xs font-medium text-slate-500 bg-slate-50 border-b border-dotted border-slate-300 focus:border-orange-500 focus:text-orange-600 focus:bg-orange-50 outline-none px-0 py-0.5 rounded"
                                    value={item.custom_cost}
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
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-slate-300 hover:text-rose-500 transition-colors p-2"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-50 mt-1">
                          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 shadow-inner">
                            <button
                              onClick={() => updateQty(item.id, item.qty - 1)}
                              className="w-9 h-9 flex items-center justify-center bg-white rounded-md text-slate-500 shadow-sm hover:text-indigo-600 active:bg-slate-200 transition"
                            >
                              <Minus size={14} strokeWidth={3} />
                            </button>
                            <input
                              type="text"
                              inputMode="decimal"
                              value={item.qty || ""}
                              onChange={(e) =>
                                updateQty(
                                  item.id,
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                              className="w-12 text-center text-base md:text-xs font-bold text-slate-700 bg-transparent outline-none appearance-none"
                            />
                            <button
                              onClick={() => updateQty(item.id, item.qty + 1)}
                              className="w-9 h-9 flex items-center justify-center bg-white rounded-md text-slate-500 shadow-sm hover:text-indigo-600 active:bg-slate-200 transition"
                            >
                              <Plus size={14} strokeWidth={3} />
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
            className={`w-full text-white font-bold py-4 rounded-xl shadow-xl transition-all active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 flex justify-center items-center gap-3 ${invoiceCategory === "OPERASIONAL" ? "bg-rose-600 hover:bg-rose-700 hover:shadow-rose-200" : "bg-slate-900 hover:bg-indigo-600 hover:shadow-indigo-200"}`}
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Save size={20} />
            )}{" "}
            {loading
              ? "Memproses..."
              : `SIMPAN (${invoiceCategory.replace("_", " ")})`}
          </button>
        </div>
      </div>
    </div>
  );
}
