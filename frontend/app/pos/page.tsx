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

type CartItem = Omit<Product, "price" | "cost_price"> & {
  qty: number | string;
  price: number | string;
  custom_cost: number | string;
  subtotal: number;
  custom_name?: string;
  custom_unit?: string;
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
      const currentQtyNum =
        typeof currentItem.qty === "string"
          ? parseFloat(currentItem.qty) || 0
          : currentItem.qty;
      const newQty = currentQtyNum + qtyToAdd;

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
        custom_name: product.name,
        custom_unit: product.unit,
      });
    }
    setCart(newCart);
  };

  const updateItemName = (id: number, newName: string) => {
    setCart(
      cart.map((c) => (c.id === id ? { ...c, custom_name: newName } : c)),
    );
  };

  const updateItemUnit = (id: number, newUnit: string) => {
    setCart(
      cart.map((c) => (c.id === id ? { ...c, custom_unit: newUnit } : c)),
    );
  };

  const updateQty = (id: number, rawQty: string | number) => {
    setCart(
      cart.map((c) => {
        if (c.id === id) {
          const parsedQty =
            typeof rawQty === "string" ? parseFloat(rawQty) || 0 : rawQty;
          const currentPrice =
            typeof c.price === "string" ? parseFloat(c.price) || 0 : c.price;
          return { ...c, qty: rawQty, subtotal: parsedQty * currentPrice };
        }
        return c;
      }),
    );
  };

  const updatePrice = (id: number, rawPrice: string | number) => {
    setCart(
      cart.map((c) => {
        if (c.id === id) {
          const parsedPrice =
            typeof rawPrice === "string" ? parseFloat(rawPrice) || 0 : rawPrice;
          const currentQty =
            typeof c.qty === "string" ? parseFloat(c.qty) || 0 : c.qty;
          return { ...c, price: rawPrice, subtotal: currentQty * parsedPrice };
        }
        return c;
      }),
    );
  };

  const updateCost = (id: number, rawCost: string | number) => {
    setCart(
      cart.map((c) => (c.id === id ? { ...c, custom_cost: rawCost } : c)),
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
            const currentItem = currentCart[existingIdx];
            const currentQtyNum =
              typeof currentItem.qty === "string"
                ? parseFloat(currentItem.qty) || 0
                : currentItem.qty;
            currentCart[existingIdx].qty = currentQtyNum + qtyToAdd;

            if (item.price !== null && item.price > 0)
              currentCart[existingIdx].price = item.price;

            const finalPrice =
              typeof currentCart[existingIdx].price === "string"
                ? parseFloat(currentCart[existingIdx].price as string) || 0
                : (currentCart[existingIdx].price as number);
            currentCart[existingIdx].subtotal =
              (currentCart[existingIdx].qty as number) * finalPrice;
          } else {
            currentCart.push({
              ...product,
              qty: qtyToAdd,
              price: priceToUse,
              custom_cost: product.cost_price || 0,
              subtotal: qtyToAdd * priceToUse,
              custom_name: product.name,
              custom_unit: product.unit,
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
        quantity:
          typeof item.qty === "string" ? parseFloat(item.qty) || 0 : item.qty,
        price:
          typeof item.price === "string"
            ? parseFloat(item.price) || 0
            : item.price,
        cost:
          typeof item.custom_cost === "string"
            ? parseFloat(item.custom_cost) || 0
            : item.custom_cost,
        custom_name: item.custom_name || item.name,
        custom_unit: item.custom_unit || item.unit,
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
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden relative">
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

      {isImportOpen && !isAiProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Sparkles className="text-purple-600" size={24} /> AI Magic
                Import
              </h3>
              <button
                onClick={() => setIsImportOpen(false)}
                className="text-slate-400 hover:text-rose-500"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              <div className="bg-purple-50 border border-purple-100 rounded-lg p-3 mb-4 text-xs text-purple-900">
                AI akan secara otomatis mengenali nama barang meskipun disingkat
                atau typo. (Contoh: "Bwg mrh 2kg")
              </div>
              <textarea
                className="w-full h-64 border border-slate-300 rounded-xl p-4 font-mono text-sm focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                placeholder="Tempel catatan WA / pesanan di sini..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button
                onClick={() => setIsImportOpen(false)}
                className="px-5 py-2.5 rounded-lg font-bold text-slate-600 hover:bg-slate-200"
              >
                Batal
              </button>
              <button
                onClick={handleAiImport}
                className="px-6 py-2.5 rounded-lg font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 shadow-lg flex items-center gap-2"
              >
                <Wand2 size={18} /> Proses Data
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-6 py-4 border-b border-slate-200 bg-white shadow-sm z-10">
          <div className="flex flex-col xl:flex-row justify-between items-center w-full mb-3 gap-3">
            <div className="flex items-center gap-3 w-full xl:w-auto">
              <Link
                href="/"
                className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all shadow-sm"
              >
                <ArrowLeft size={18} />
              </Link>
              <h1 className="text-lg font-black text-slate-800 flex items-center gap-2">
                <Store className="text-indigo-600" size={20} /> POS Kasir
              </h1>
            </div>
            <div className="flex items-center gap-2 w-full xl:w-auto">
              <button
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 text-white hover:bg-slate-900 rounded-lg font-bold text-xs shadow-md transition"
              >
                <Sparkles size={14} className="text-yellow-400" /> AI Import
              </button>
              <button
                onClick={() => fetchData()}
                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition"
              >
                <RefreshCcw size={16} />
              </button>
              <div className="relative w-full xl:w-64">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Cari barang..."
                  className="bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 w-full text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="flex space-x-2 overflow-x-auto pb-1 scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all border ${selectedCategory === cat ? "bg-slate-800 text-white border-slate-800 shadow-sm" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 custom-scrollbar pb-24">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 md:gap-4">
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
                  className="bg-white border border-slate-200 p-3 md:p-4 rounded-2xl text-left hover:border-indigo-400 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all flex flex-col justify-between h-[100px] w-full group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-8 h-8 bg-indigo-50 rounded-bl-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Plus size={14} className="text-indigo-600" />
                  </div>
                  <span className="font-bold text-slate-700 text-xs md:text-sm leading-snug line-clamp-2 pr-4">
                    {p.name}
                  </span>
                  <div className="mt-2">
                    <span className="block text-[10px] font-semibold text-slate-400 mb-0.5 uppercase">
                      {p.unit}
                    </span>
                    <span className="font-black text-slate-900 text-sm">
                      Rp {p.price.toLocaleString()}
                    </span>
                  </div>
                </button>
              ))}
          </div>
        </div>
      </div>

      <div className="w-full md:w-[420px] bg-white border-l border-slate-200 flex flex-col h-full shadow-2xl z-20 shrink-0">
        <div className="p-4 md:p-5 bg-white border-b border-slate-100 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              <ShoppingCart size={16} /> Keranjang
            </h2>
            <div className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
              {invNumber}
            </div>
          </div>

          <div className="flex bg-slate-100/80 p-1 rounded-lg border border-slate-200/60">
            <button
              onClick={() => setInvoiceCategory("BAHAN_BAKU")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${invoiceCategory === "BAHAN_BAKU" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              Bahan Baku
            </button>
            <button
              onClick={() => setInvoiceCategory("OPERASIONAL")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${invoiceCategory === "OPERASIONAL" ? "bg-white text-rose-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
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
                className="w-full bg-white border border-slate-300 rounded-lg px-2 py-2 text-xs font-bold text-slate-700 outline-none focus:border-indigo-400"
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
              className="shadow-sm border-slate-300"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 relative z-0 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4 opacity-60">
              <ShoppingCart size={40} />
              <p className="text-sm font-medium">Keranjang masih kosong</p>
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
                  className="mb-3 animate-in slide-in-from-right-4 duration-300"
                >
                  <div className="flex items-center gap-2 mb-2 px-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                    <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">
                      {category}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm flex flex-col gap-3 group hover:border-indigo-200 transition-colors"
                      >
                        {/* 🔥 EDIT NAMA DAN SATUAN BARANG 🔥 */}
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1 flex flex-col gap-1 pr-2">
                            <div className="relative">
                              <input
                                type="text"
                                value={item.custom_name || item.name}
                                onChange={(e) =>
                                  updateItemName(item.id, e.target.value)
                                }
                                className="w-full font-bold text-sm text-slate-800 bg-transparent border-b border-dashed border-slate-300 hover:border-indigo-400 focus:border-indigo-500 outline-none pb-0.5 transition-colors"
                                title="Klik untuk mengubah nama barang"
                                placeholder="Nama Barang"
                              />
                              <Edit3
                                size={10}
                                className="absolute right-0 top-1 text-slate-300 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
                              />
                            </div>
                            <div className="relative w-16">
                              <input
                                type="text"
                                value={item.custom_unit || item.unit}
                                onChange={(e) =>
                                  updateItemUnit(item.id, e.target.value)
                                }
                                className="w-full text-[10px] font-bold text-slate-400 uppercase tracking-wide bg-transparent border-b border-dashed border-slate-200 hover:border-indigo-400 focus:border-indigo-500 outline-none pb-0.5 transition-colors"
                                title="Ubah satuan barang (misal: kg, pax)"
                                placeholder="Satuan"
                              />
                            </div>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-slate-300 hover:text-rose-500 p-1 -mr-1 mt-1 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex-1 bg-slate-50 rounded-lg p-2 border border-slate-100">
                            <label className="text-[9px] font-bold text-indigo-400 uppercase block mb-1">
                              Harga Jual
                            </label>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-slate-400 font-bold">
                                Rp
                              </span>
                              <input
                                type="number"
                                step="any"
                                className="w-full text-xs font-bold text-slate-800 bg-transparent outline-none"
                                value={item.price || ""}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) =>
                                  updatePrice(item.id, e.target.value)
                                }
                              />
                            </div>
                          </div>
                          <div className="flex-1 bg-slate-50 rounded-lg p-2 border border-slate-100">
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
                                className="w-full text-xs font-semibold text-slate-600 bg-transparent outline-none focus:text-orange-600"
                                value={item.custom_cost || ""}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) =>
                                  updateCost(item.id, e.target.value)
                                }
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                            <button
                              onClick={() =>
                                updateQty(
                                  item.id,
                                  (typeof item.qty === "string"
                                    ? parseFloat(item.qty) || 0
                                    : item.qty) - 1,
                                )
                              }
                              className="w-8 h-8 flex justify-center items-center bg-white rounded-md text-slate-500 shadow-sm hover:text-indigo-600 active:bg-slate-50"
                            >
                              <Minus size={14} strokeWidth={3} />
                            </button>

                            <input
                              type="number"
                              step="any"
                              value={item.qty || ""}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) =>
                                updateQty(item.id, e.target.value)
                              }
                              className="w-12 text-center text-xs font-bold text-slate-800 bg-transparent outline-none appearance-none"
                            />

                            <button
                              onClick={() =>
                                updateQty(
                                  item.id,
                                  (typeof item.qty === "string"
                                    ? parseFloat(item.qty) || 0
                                    : item.qty) + 1,
                                )
                              }
                              className="w-8 h-8 flex justify-center items-center bg-white rounded-md text-slate-500 shadow-sm hover:text-indigo-600 active:bg-slate-50"
                            >
                              <Plus size={14} strokeWidth={3} />
                            </button>
                          </div>
                          <div className="font-black text-sm text-slate-800">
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

        <div className="p-5 bg-white border-t border-slate-200 z-30 shadow-[0_-10px_30px_rgba(0,0,0,0.03)]">
          <div className="flex justify-between items-end mb-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Total Tagihan
              </span>
              <span className="text-xs font-medium text-slate-500">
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
            className={`w-full text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none flex justify-center items-center gap-2 ${invoiceCategory === "OPERASIONAL" ? "bg-rose-600 hover:bg-rose-700 shadow-rose-200" : "bg-slate-900 hover:bg-slate-800 shadow-slate-300"}`}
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
