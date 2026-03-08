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
  Tag,
  User,
  CalendarDays,
  FileText,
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
        let product = products.find(
          (p) => String(p.id) === String(item.product_id),
        );

        if (!product) {
          product = products.find(
            (p) =>
              p.name.toLowerCase().includes("lain") ||
              p.name.toLowerCase().includes("custom"),
          );
          if (!product && products.length > 0) product = products[0];
        }

        if (product) {
          const itemName =
            item.custom_name && item.custom_name.trim() !== ""
              ? item.custom_name
              : product.name;
          const priceToUse =
            item.price !== null && item.price > 0 ? item.price : product.price;
          const qtyToAdd = parseFloat(item.qty) || 1;

          const existingIdx = currentCart.findIndex(
            (c) =>
              c.id === product.id &&
              (c.custom_name || c.name) === itemName &&
              c.price === priceToUse,
          );

          if (existingIdx >= 0) {
            const currentQtyNum =
              typeof currentCart[existingIdx].qty === "string"
                ? parseFloat(currentCart[existingIdx].qty as string) || 0
                : (currentCart[existingIdx].qty as number);
            currentCart[existingIdx].qty = currentQtyNum + qtyToAdd;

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
              custom_name: itemName,
              custom_unit: product.unit,
            });
          }
          count++;
        }
      });

      if (count === 0) {
        toast.error("AI gagal memproses catatan Anda.");
      } else {
        setCart(currentCart);
        setImportText("");
        toast.success(`Berhasil! ${count} item ditarik oleh AI.`);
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
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden relative">
      {/* 🔒 OVERLAY PROCESSING AI 🔒 */}
      {isAiProcessing && (
        <div className="fixed inset-0 z-[999] bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
              <div className="h-full bg-indigo-600 animate-pulse w-full"></div>
            </div>
            <div className="relative">
              <div className="w-24 h-24 mx-auto bg-indigo-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                <Sparkles
                  size={40}
                  className="text-indigo-600 animate-bounce"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Sparkles className="text-indigo-600" size={24} /> AI Magic
                Import
              </h3>
              <button
                onClick={() => setIsImportOpen(false)}
                className="text-slate-400 hover:text-rose-500 bg-white p-1.5 rounded-lg border border-slate-200"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-5 text-sm text-indigo-900 font-medium">
                AI akan mengenali barang, bahkan jika itu{" "}
                <strong className="font-bold">
                  barang baru yang tidak ada di sistem
                </strong>
                , AI akan otomatis memasukkannya sebagai barang custom!
              </div>
              <textarea
                className="w-full h-64 border-2 border-slate-200 rounded-xl p-4 font-mono text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none resize-none transition-all"
                placeholder="Contoh:&#10;Bwg mrh 2kg&#10;Jasa antar barang 50000"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
            </div>
            <div className="p-5 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button
                onClick={() => setIsImportOpen(false)}
                className="px-6 py-2.5 rounded-xl font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                onClick={handleAiImport}
                className="px-8 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 flex items-center gap-2 transition-all active:scale-95"
              >
                <Wand2 size={18} /> Ekstrak Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- BAGIAN KIRI: KATALOG PRODUK --- */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50">
        {/* HEADER KATALOG */}
        <div className="px-6 py-5 bg-white border-b border-slate-200 shadow-[0_2px_10px_rgba(0,0,0,0.02)] z-10">
          <div className="flex flex-col xl:flex-row justify-between items-center w-full mb-4 gap-4">
            <div className="flex items-center gap-4 w-full xl:w-auto">
              <Link
                href="/"
                className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all shadow-sm"
              >
                <ArrowLeft size={20} />
              </Link>
              <div>
                <h1 className="text-xl font-black text-slate-800 flex items-center gap-2">
                  <Store className="text-indigo-600" size={24} /> Point of Sale
                </h1>
                <p className="text-xs font-semibold text-slate-400 mt-0.5">
                  Kasir Pintar Koperasi
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full xl:w-auto">
              <button
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 text-white hover:bg-slate-900 rounded-xl font-bold text-sm shadow-md transition-all active:scale-95"
              >
                <Sparkles size={16} className="text-yellow-400" /> AI Import
              </button>
              <button
                onClick={() => fetchData()}
                className="p-2.5 text-slate-400 bg-white border border-slate-200 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl shadow-sm transition-all"
              >
                <RefreshCcw size={18} />
              </button>
              <div className="relative w-full xl:w-72">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Cari barang berdasarkan nama..."
                  className="bg-slate-100 border border-transparent rounded-xl pl-10 pr-4 py-2.5 w-full text-sm font-semibold text-slate-700 focus:bg-white focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* FILTER KATEGORI */}
          <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-2 ${selectedCategory === cat ? "bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm" : "bg-white text-slate-500 border-slate-100 hover:border-slate-200 hover:bg-slate-50"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* GRID PRODUK */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar pb-24">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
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
                  className="bg-white border border-slate-200 p-4 rounded-2xl text-left hover:border-indigo-400 hover:shadow-lg hover:-translate-y-1 active:translate-y-0 active:scale-95 transition-all flex flex-col justify-between h-[120px] group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-10 h-10 bg-indigo-50 rounded-bl-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Plus size={18} className="text-indigo-600" />
                  </div>
                  <span className="font-bold text-slate-700 text-sm leading-snug line-clamp-2 pr-6 group-hover:text-indigo-700 transition-colors">
                    {p.name}
                  </span>
                  <div className="mt-2 flex items-end justify-between">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 mb-0.5 uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded w-fit">
                        {p.unit}
                      </span>
                      <span className="font-black text-slate-900 text-base">
                        Rp {p.price.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* --- BAGIAN KANAN: KERANJANG (CART) --- */}
      <div className="w-full md:w-[450px] bg-white border-l border-slate-200 flex flex-col h-full shadow-2xl z-20 shrink-0">
        {/* HEADER KERANJANG: INFORMASI TRANSAKSI */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 space-y-4 shadow-inner">
          <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
                <ShoppingCart size={20} />
              </div>
              <div>
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                  Keranjang
                </h2>
                <div className="text-[10px] font-mono font-bold text-slate-400 mt-0.5">
                  {invNumber}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                <CalendarDays size={14} />
              </span>
              <input
                type="date"
                className="bg-transparent font-bold text-sm text-slate-800 outline-none cursor-pointer hover:text-indigo-600 transition-colors"
                value={invDate}
                onChange={(e) => setInvDate(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="relative z-40">
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
                <Store size={12} /> Penerbit Transaksi
              </label>
              <SearchableSelect
                options={issuerOptions}
                value={selectedIssuerId}
                onChange={(val) => setSelectedIssuerId(val)}
                placeholder="Pilih Cabang Penerbit..."
              />
            </div>

            <div className="relative z-30">
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
                <User size={12} /> Tagihan Kepada (Pelanggan)
              </label>
              <SearchableSelect
                options={contactOptions}
                value={selectedContactId}
                onChange={(val) => setSelectedContactId(val)}
                placeholder="Pilih Pelanggan..."
              />
            </div>
          </div>

          <div className="flex bg-slate-200/60 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setInvoiceCategory("BAHAN_BAKU")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${invoiceCategory === "BAHAN_BAKU" ? "bg-white text-indigo-600 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700"}`}
            >
              Bahan Baku
            </button>
            <button
              onClick={() => setInvoiceCategory("OPERASIONAL")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${invoiceCategory === "OPERASIONAL" ? "bg-white text-rose-600 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700"}`}
            >
              Beban Operasional
            </button>
          </div>
        </div>

        {/* ISI KERANJANG */}
        <div className="flex-1 overflow-y-auto p-4 bg-white relative z-0 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4 opacity-70">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center border-2 border-dashed border-slate-200">
                <ShoppingCart size={40} className="text-slate-300" />
              </div>
              <p className="text-sm font-bold text-slate-400">
                Keranjang belanja kosong
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="bg-white border-2 border-slate-100 p-4 rounded-2xl shadow-sm flex flex-col gap-3 group hover:border-indigo-100 transition-colors relative"
                >
                  {/* TOMBOL HAPUS (ABSOLUTE DI KANAN ATAS) */}
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="absolute top-4 right-4 text-slate-300 hover:text-rose-500 bg-white hover:bg-rose-50 p-1.5 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>

                  {/* EDIT NAMA DAN SATUAN */}
                  <div className="pr-10">
                    <div className="relative">
                      <input
                        type="text"
                        value={item.custom_name || item.name}
                        onChange={(e) =>
                          updateItemName(item.id, e.target.value)
                        }
                        className="w-full font-black text-sm text-slate-800 bg-transparent border-b border-dashed border-transparent hover:border-slate-300 focus:border-indigo-500 outline-none pb-0.5 transition-colors"
                        title="Edit nama barang"
                        placeholder="Ketik nama barang..."
                      />
                    </div>
                  </div>

                  {/* BARIS HARGA & MODAL */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                      <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-1">
                        Harga Jual
                      </label>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-400 font-black">
                          Rp
                        </span>
                        <input
                          type="number"
                          step="any"
                          className="w-full text-sm font-black text-slate-800 bg-transparent outline-none"
                          value={item.price || ""}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => updatePrice(item.id, e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="flex-1 bg-orange-50/50 rounded-xl p-2.5 border border-orange-100/50">
                      <label className="text-[10px] font-bold text-orange-400 uppercase tracking-wider flex items-center gap-1 mb-1">
                        Modal Beli <Edit3 size={10} />
                      </label>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-orange-300 font-black">
                          Rp
                        </span>
                        <input
                          type="number"
                          step="any"
                          className="w-full text-sm font-bold text-orange-700 bg-transparent outline-none"
                          value={item.custom_cost || ""}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => updateCost(item.id, e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* BARIS QTY & SUBTOTAL */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-1">
                    <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
                      <button
                        onClick={() =>
                          updateQty(
                            item.id,
                            Math.max(
                              0,
                              (typeof item.qty === "string"
                                ? parseFloat(item.qty) || 0
                                : item.qty) - 1,
                            ),
                          )
                        }
                        className="w-8 h-8 flex justify-center items-center bg-white rounded-md text-slate-600 shadow-sm hover:text-indigo-600 hover:bg-indigo-50 active:scale-95 transition-all"
                      >
                        <Minus size={14} strokeWidth={3} />
                      </button>

                      <input
                        type="number"
                        step="any"
                        value={item.qty || ""}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => updateQty(item.id, e.target.value)}
                        className="w-14 text-center text-sm font-black text-slate-800 bg-transparent outline-none appearance-none"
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
                        className="w-8 h-8 flex justify-center items-center bg-white rounded-md text-slate-600 shadow-sm hover:text-indigo-600 hover:bg-indigo-50 active:scale-95 transition-all"
                      >
                        <Plus size={14} strokeWidth={3} />
                      </button>
                    </div>

                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
                        Subtotal
                      </span>
                      <div className="font-black text-base text-slate-800 flex items-start gap-1">
                        <span className="text-[10px] font-bold text-slate-400 mt-1">
                          Rp
                        </span>
                        {item.subtotal.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* FOOTER TOTAL & CHECKOUT */}
        <div className="p-6 bg-white border-t border-slate-200 z-30 shadow-[0_-15px_40px_rgba(0,0,0,0.05)]">
          <div className="flex justify-between items-end mb-5">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                Total Pembayaran
              </span>
              <span className="text-sm font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                {cart.length} Item
              </span>
            </div>
            <div className="text-4xl font-black text-slate-900 tracking-tighter flex items-start">
              <span className="text-lg font-bold text-slate-400 mt-1 mr-1">
                Rp
              </span>
              {grandTotal.toLocaleString()}
            </div>
          </div>
          <button
            onClick={handleCheckout}
            disabled={loading || cart.length === 0}
            className={`w-full text-white font-black text-lg py-4 rounded-xl shadow-xl transition-all active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none flex justify-center items-center gap-3 ${invoiceCategory === "OPERASIONAL" ? "bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 shadow-rose-200" : "bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-900 hover:to-black shadow-slate-300"}`}
          >
            {loading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : (
              <Save size={24} />
            )}
            {loading ? "MEMPROSES..." : `SIMPAN TRANSAKSI`}
          </button>
        </div>
      </div>
    </div>
  );
}
