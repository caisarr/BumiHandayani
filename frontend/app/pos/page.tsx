"use client";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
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
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Package,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SearchableSelect from "@/components/SearchableSelect";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRole } from "@/lib/useRole";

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
  { key: "SEMUA", emoji: "🛒" },
  { key: "KARBOHIDRAT", emoji: "🌾" },
  { key: "BUMBU", emoji: "🌶️" },
  { key: "SAYUR", emoji: "🥬" },
  { key: "PROTEIN", emoji: "🥩" },
  { key: "KEDELAI", emoji: "🫘" },
  { key: "BUAH", emoji: "🍊" },
  { key: "SNACK", emoji: "🍿" },
  { key: "OPERASIONAL", emoji: "⚙️" },
  { key: "LAINNYA", emoji: "📦" },
];

const CATEGORY_COLORS: Record<string, string> = {
  KARBOHIDRAT: "bg-amber-100 text-amber-700 border-amber-200",
  BUMBU: "bg-red-100 text-red-700 border-red-200",
  SAYUR: "bg-green-100 text-green-700 border-green-200",
  PROTEIN: "bg-rose-100 text-rose-700 border-rose-200",
  KEDELAI: "bg-yellow-100 text-yellow-700 border-yellow-200",
  BUAH: "bg-orange-100 text-orange-700 border-orange-200",
  SNACK: "bg-purple-100 text-purple-700 border-purple-200",
  OPERASIONAL: "bg-blue-100 text-blue-700 border-blue-200",
  LAINNYA: "bg-slate-100 text-slate-600 border-slate-200",
};

const getCategoryEmoji = (cat: string) =>
  CATEGORIES.find((c) => c.key === cat)?.emoji ?? "📦";

export default function POSPage() {
  const router = useRouter();
  const { role, loading: roleLoading } = useRole();

  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [issuers, setIssuers] = useState<Issuer[]>([]);

  const [selectedContactId, setSelectedContactId] = useState<string | number>("");
  const [selectedIssuerId, setSelectedIssuerId] = useState<string | number>("");
  const [selectedCategory, setSelectedCategory] = useState("SEMUA");
  const [invoiceCategory, setInvoiceCategory] = useState("BAHAN_BAKU");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartLoaded, setIsCartLoaded] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  // Mobile cart sheet
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  // Proteksi: dapur tidak boleh ke sini
  useEffect(() => {
    if (!roleLoading && role === "pic_dapur") {
      router.replace("/dapur/pos");
    }
  }, [role, roleLoading, router]);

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
    new Date().toISOString().split("T")[0]
  );
  const [invNumber, setInvNumber] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Fetch all necessary data parallel using React Query
  const { data: posData, isLoading: initialLoading, refetch: refetchPos } = useQuery({
    queryKey: ["pos_data"],
    queryFn: async () => {
      const [resProd, resCont, resIss] = await Promise.all([
        api.get(`/products?limit=2000`),
        api.get(`/contacts`),
        api.get(`/issuers`),
      ]);
      return {
        products: resProd.data as Product[],
        contacts: resCont.data as Contact[],
        issuers: resIss.data as Issuer[],
      };
    },
  });

  useEffect(() => {
    if (posData) {
      setProducts(posData.products);
      setContacts(posData.contacts);
      setIssuers(posData.issuers);

      if (!selectedIssuerId && posData.issuers.length > 0) {
        setSelectedIssuerId(posData.issuers[0].id);
      }
    }
  }, [posData, selectedIssuerId]);

  useEffect(() => {
    if (!invNumber) {
      const now = new Date();
      const ymd = now.toISOString().slice(2, 10).replace(/-/g, "");
      const hms = now.toTimeString().slice(0, 8).replace(/:/g, "");
      setInvNumber(`INV-${ymd}-${hms}`);
    }
  }, [invNumber]);

  const addToCart = (
    product: Product,
    qtyToAdd: number = 1,
    priceOverride: number | null = null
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
    setCart(cart.map((c) => (c.id === id ? { ...c, custom_name: newName } : c)));
  };

  const updateItemUnit = (id: number, newUnit: string) => {
    setCart(cart.map((c) => (c.id === id ? { ...c, custom_unit: newUnit } : c)));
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
      })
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
      })
    );
  };

  const updateCost = (id: number, rawCost: string | number) => {
    setCart(cart.map((c) => (c.id === id ? { ...c, custom_cost: rawCost } : c)));
  };

  const removeFromCart = (id: number) =>
    setCart(cart.filter((c) => c.id !== id));

  const toggleItemExpand = (id: number) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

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
          (p) => String(p.id) === String(item.product_id)
        );

        if (!product) {
          product = products.find(
            (p) =>
              p.name.toLowerCase().includes("lain") ||
              p.name.toLowerCase().includes("custom")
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

          // Fix: normalisasi nama (lowercase+trim) dan harga (round) agar tidak double-add
          const normalizeStr = (s: string) => s.toLowerCase().trim();
          const normalizePrice = (p: number) => Math.round(p);

          const existingIdx = currentCart.findIndex(
            (c) =>
              c.id === product!.id &&
              normalizeStr(c.custom_name || c.name) === normalizeStr(itemName) &&
              normalizePrice(c.price as number) === normalizePrice(priceToUse)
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
        "Gagal diproses AI: " + (error.response?.data?.detail || error.message)
      );
    } finally {
      setIsAiProcessing(false);
    }
  };

  const grandTotal = cart.reduce((sum, item) => sum + item.subtotal, 0);

  // Compute totals for profit margin display
  const totalModal = cart.reduce((sum, item) => {
    const cost =
      typeof item.custom_cost === "string"
        ? parseFloat(item.custom_cost) || 0
        : item.custom_cost;
    const qty =
      typeof item.qty === "string" ? parseFloat(item.qty) || 0 : item.qty;
    return sum + cost * qty;
  }, 0);
  const totalProfit = grandTotal - totalModal;
  const marginPct =
    grandTotal > 0 ? Math.max(0, Math.min(100, (totalProfit / grandTotal) * 100)) : 0;

  const handleCheckout = async () => {
    if (!selectedContactId) return toast.error("Pilih Pelanggan dulu!");
    if (!selectedIssuerId) return toast.error("Pilih Penerbit Invoice!");
    if (cart.length === 0) return toast.error("Keranjang masih kosong!");

    const selectedContact = contacts.find(
      (c) => String(c.id) === String(selectedContactId)
    );
    const selectedIssuer = issuers.find(
      (i) => String(i.id) === String(selectedIssuerId)
    );

    setCheckoutLoading(true);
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
        custom_name: item.custom_name ?? item.name,
        custom_unit: item.custom_unit ?? item.unit,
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
      setCheckoutLoading(false);
    }
  };

  const contactOptions = contacts.map((c) => ({ value: c.id, label: c.name }));
  const issuerOptions = issuers.map((i) => ({ value: i.id, label: i.name }));

  // Product counts per category
  const productCountByCategory: Record<string, number> = {};
  products.forEach((p) => {
    const cat = p.category || "LAINNYA";
    productCountByCategory[cat] = (productCountByCategory[cat] || 0) + 1;
  });

  // Cart quantity map for quick counter lookup
  const cartQtyMap: Record<number, number> = {};
  cart.forEach((item) => {
    const qty =
      typeof item.qty === "string" ? parseFloat(item.qty) || 0 : item.qty;
    cartQtyMap[item.id] = (cartQtyMap[item.id] || 0) + qty;
  });

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      selectedCategory === "SEMUA" ||
      (p.category || "LAINNYA") === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (initialLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 size={40} className="animate-spin text-indigo-600" />
      </div>
    );
  }

  // ─── CART PANEL (shared between desktop and mobile sheet) ──────────────────
  const renderCartPanel = () => (
    <>
      {/* HEADER KERANJANG */}
      <div className="p-5 bg-transparent border-b border-slate-200 space-y-4">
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
            className={`flex-1 py-2 text-[11px] font-bold rounded-lg transition-all ${invoiceCategory === "BAHAN_BAKU" ? "bg-white text-indigo-600 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700"}`}
          >
            Bahan Baku
          </button>
          <button
            onClick={() => setInvoiceCategory("OPERASIONAL")}
            className={`flex-1 py-2 text-[11px] font-bold rounded-lg transition-all ${invoiceCategory === "OPERASIONAL" ? "bg-white text-rose-600 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700"}`}
          >
            Beban Ops
          </button>
          <button
            onClick={() => setInvoiceCategory("SUSU")}
            className={`flex-1 py-2 text-[11px] font-bold rounded-lg transition-all ${invoiceCategory === "SUSU" ? "bg-white text-blue-500 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700"}`}
          >
            Susu
          </button>
        </div>
      </div>

      {/* ISI KERANJANG */}
      <div className="flex-1 overflow-y-auto p-4 bg-transparent relative z-0 custom-scrollbar">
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
          <div className="space-y-2">
            {cart.map((item, idx) => {
              const isExpanded = expandedItems.has(item.id);
              const qty =
                typeof item.qty === "string"
                  ? parseFloat(item.qty) || 0
                  : item.qty;
              const cost =
                typeof item.custom_cost === "string"
                  ? parseFloat(item.custom_cost) || 0
                  : item.custom_cost;
              const itemProfit = item.subtotal - cost * qty;

              return (
                <div
                  key={`${item.id}-${idx}`}
                  className={`glass-panel rounded-2xl shadow-sm flex flex-col transition-all duration-200 overflow-hidden group ${isExpanded ? "border-indigo-200 shadow-indigo-100" : "border-slate-200"}`}
                >
                  {/* ── COMPACT ROW ── */}
                  <div
                    className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-indigo-50/30 transition-colors"
                    onClick={() => toggleItemExpand(item.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-slate-800 truncate">
                        {item.custom_name ?? item.name}
                      </p>
                      <p className="text-[11px] text-slate-400 font-semibold">
                        {qty} {item.custom_unit ?? item.unit} ×{" "}
                        Rp{" "}
                        {(typeof item.price === "string"
                          ? parseFloat(item.price) || 0
                          : item.price
                        ).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-black text-base text-slate-800">
                        Rp {item.subtotal.toLocaleString()}
                      </p>
                      {itemProfit > 0 && (
                        <p className="text-[10px] font-bold text-emerald-500">
                          +Rp {itemProfit.toLocaleString()}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {isExpanded ? (
                        <ChevronUp size={16} className="text-indigo-400" />
                      ) : (
                        <ChevronDown size={16} className="text-slate-300 group-hover:text-indigo-400 transition-colors" />
                      )}
                    </div>
                  </div>

                  {/* ── EXPANDED DETAIL ── */}
                  {isExpanded && (
                    <div className="px-4 pb-4 space-y-3 border-t border-slate-100/80 pt-3 bg-slate-50/30">
                      {/* Edit Nama */}
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Nama Barang</label>
                        <input
                          type="text"
                          value={item.custom_name ?? item.name}
                          onChange={(e) => updateItemName(item.id, e.target.value)}
                          className="w-full font-bold text-sm text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-2 mt-1 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 outline-none transition"
                          placeholder="Ketik nama barang..."
                        />
                      </div>

                      {/* Harga & Modal */}
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-white rounded-xl p-2.5 border border-slate-200">
                          <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-1">
                            Harga Jual
                          </label>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-slate-400 font-black">Rp</span>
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
                        <div className="flex-1 bg-orange-50/80 rounded-xl p-2.5 border border-orange-100">
                          <label className="text-[10px] font-bold text-orange-400 uppercase tracking-wider flex items-center gap-1 mb-1">
                            Modal Beli <Edit3 size={10} />
                          </label>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-orange-300 font-black">Rp</span>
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

                      {/* QTY Stepper */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
                          <button
                            onClick={() =>
                              updateQty(
                                item.id,
                                Math.max(
                                  0,
                                  (typeof item.qty === "string"
                                    ? parseFloat(item.qty) || 0
                                    : item.qty) - 1
                                )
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
                                  : item.qty) + 1
                              )
                            }
                            className="w-8 h-8 flex justify-center items-center bg-white rounded-md text-slate-600 shadow-sm hover:text-indigo-600 hover:bg-indigo-50 active:scale-95 transition-all"
                          >
                            <Plus size={14} strokeWidth={3} />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="flex items-center gap-1.5 text-slate-400 hover:text-rose-500 bg-white hover:bg-rose-50 px-3 py-2 rounded-lg border border-slate-200 hover:border-rose-200 transition-all text-xs font-bold"
                        >
                          <Trash2 size={14} />
                          Hapus
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FOOTER TOTAL & CHECKOUT */}
      <div className="p-5 bg-white border-t border-slate-200 z-30 shadow-[0_-15px_40px_rgba(0,0,0,0.05)] space-y-4">
        {/* Margin Progress */}
        {cart.length > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-400">
              <span className="flex items-center gap-1">
                <TrendingUp size={12} className="text-emerald-500" />
                Estimasi Profit
              </span>
              <span
                className={`font-black ${totalProfit >= 0 ? "text-emerald-600" : "text-rose-500"}`}
              >
                {totalProfit >= 0 ? "+" : ""}Rp {totalProfit.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${marginPct > 20 ? "bg-emerald-400" : marginPct > 5 ? "bg-yellow-400" : "bg-rose-400"}`}
                style={{ width: `${marginPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>Modal: Rp {totalModal.toLocaleString()}</span>
              <span>{marginPct.toFixed(1)}% margin</span>
            </div>
          </div>
        )}

        <div className="flex justify-between items-end">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
              Total Pembayaran
            </span>
            <span className="text-sm font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              {cart.length} Item
            </span>
          </div>
          <div className="text-4xl font-black text-slate-900 tracking-tighter flex items-start">
            <span className="text-lg font-bold text-slate-400 mt-1 mr-1">Rp</span>
            {grandTotal.toLocaleString()}
          </div>
        </div>
        <Button
          size="lg"
          onClick={handleCheckout}
          disabled={checkoutLoading || cart.length === 0}
          className={`w-full text-white font-black text-lg py-6 rounded-xl shadow-xl transition-all flex justify-center items-center gap-3 ${invoiceCategory === "OPERASIONAL" ? "bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 shadow-rose-200" : "bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-900 hover:to-black shadow-slate-300"}`}
        >
          {checkoutLoading ? (
            <Loader2 className="animate-spin" size={24} />
          ) : (
            <Save size={24} />
          )}
          {checkoutLoading ? "MEMPROSES..." : "SIMPAN TRANSAKSI"}
        </Button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-transparent font-sans text-slate-800 overflow-hidden relative">
      {/* 🔒 OVERLAY PROCESSING AI 🔒 */}
      {isAiProcessing && (
        <div className="fixed inset-0 z-[999] bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
              <div className="h-full bg-indigo-600 animate-pulse w-full"></div>
            </div>
            <div className="relative">
              <div className="w-24 h-24 mx-auto bg-indigo-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                <Sparkles size={40} className="text-indigo-600 animate-bounce" />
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
          <div className="glass-panel rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-slate-200">
            <div className="p-5 border-b border-slate-200/50 flex justify-between items-center bg-slate-50/60">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Sparkles className="text-indigo-600" size={24} /> AI Magic Import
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
                placeholder={"Contoh:\nBwg mrh 2kg\nJasa antar barang 50000"}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
            </div>
            <div className="p-5 border-t border-slate-200/50 bg-slate-50/60 flex justify-end gap-3">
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

      {/* MOBILE CART BOTTOM SHEET */}
      {isMobileCartOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex flex-col">
          <div
            className="flex-1 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setIsMobileCartOpen(false)}
          />
          <div className="bg-white rounded-t-3xl max-h-[90vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-300 border-t border-slate-200">
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-10 h-1 bg-slate-200 rounded-full" />
            </div>
            {renderCartPanel()}
          </div>
        </div>
      )}

      {/* --- BAGIAN KIRI: KATALOG PRODUK --- */}
      <div className="flex-1 flex flex-col min-w-0 bg-transparent">
        {/* HEADER KATALOG */}
        <div className="px-6 py-5 glass-panel !bg-white/70 border-b border-slate-200 z-10">
          <div className="flex flex-col xl:flex-row justify-between items-center w-full mb-4 gap-4">
            <div className="flex justify-between items-center w-full xl:w-auto gap-4">
              <Link
                href="/"
                className="p-2.5 rounded-xl glass-panel text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all shadow-sm"
              >
                <ArrowLeft size={20} />
              </Link>
              <div>
                <h1 className="text-xl font-black text-slate-800 flex items-center md:items-start md:justify-start gap-2">
                  <Store className="text-indigo-600 hidden sm:block" size={24} /> POS
                </h1>
                <p className="text-xs font-semibold text-slate-400 mt-0.5">
                  Kasir Pintar Koperasi
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto mt-2 xl:mt-0">
              <Button
                onClick={() => setIsImportOpen(true)}
                className="flex flex-1 md:flex-none items-center justify-center gap-2 px-4 shadow-md transition-all whitespace-nowrap"
              >
                <Sparkles size={16} className="text-yellow-400" /> AI Import
              </Button>
              <Button
                variant="outline"
                onClick={() => refetchPos()}
                className="p-2.5 flex-none text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 shadow-sm transition-all"
              >
                <RefreshCcw size={18} />
              </Button>
              <div className="relative w-full md:w-auto xl:w-72 flex-1 min-w-[200px]">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  type="text"
                  placeholder="Cari barang berdasarkan nama..."
                  className="pl-10 h-10 w-full"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* FILTER KATEGORI dengan emoji & count */}
          <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map(({ key, emoji }) => {
              const count =
                key === "SEMUA"
                  ? products.length
                  : productCountByCategory[key] || 0;
              const isActive = selectedCategory === key;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(key)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-2 ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700 border-indigo-300 shadow-sm shadow-indigo-100"
                      : "bg-white text-slate-500 border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span>{emoji}</span>
                  <span>{key}</span>
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? "bg-indigo-200 text-indigo-800"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* GRID PRODUK */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar pb-32 md:pb-6">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-300 gap-4">
              <Package size={48} className="opacity-30" />
              <p className="text-slate-400 font-semibold text-sm">Produk tidak ditemukan</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
              {filteredProducts.map((p) => {
                const qtyInCart = cartQtyMap[p.id] || 0;
                const isInCart = qtyInCart > 0;
                const catColor =
                  CATEGORY_COLORS[p.category || "LAINNYA"] ||
                  CATEGORY_COLORS["LAINNYA"];

                return (
                  <div
                    key={p.id}
                    className={`glass-panel p-4 rounded-2xl flex flex-col justify-between h-[130px] group relative overflow-hidden transition-all duration-200 cursor-pointer
                      ${isInCart
                        ? "border-indigo-400 shadow-lg shadow-indigo-500/15 hover:border-indigo-500"
                        : "hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-0.5"
                      }`}
                    onClick={() => addToCart(p)}
                  >
                    {/* Cart counter badge */}
                    {isInCart && (
                      <div className="absolute top-2 right-2 bg-indigo-600 text-white text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center shadow-md z-10 animate-in zoom-in duration-150">
                        {qtyInCart % 1 === 0 ? qtyInCart : qtyInCart.toFixed(1)}
                      </div>
                    )}

                    {/* Quick +1 button when not in cart */}
                    {!isInCart && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-indigo-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Plus size={14} className="text-indigo-600" />
                      </div>
                    )}

                    {/* Category badge */}
                    <div className={`text-[9px] font-black px-1.5 py-0.5 rounded border w-fit ${catColor}`}>
                      {getCategoryEmoji(p.category || "LAINNYA")}{" "}
                      {(p.category || "LAINNYA").slice(0, 5)}
                    </div>

                    <div>
                      <span
                        className={`font-bold text-sm leading-snug line-clamp-2 pr-5 transition-colors ${
                          isInCart ? "text-indigo-700" : "text-slate-700 group-hover:text-indigo-700"
                        }`}
                      >
                        {p.name}
                      </span>
                    </div>

                    <div className="flex items-end justify-between mt-1">
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 mb-0.5 uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded w-fit">
                          {p.unit}
                        </span>
                        <span className="font-black text-slate-900 text-sm">
                          Rp {p.price.toLocaleString()}
                        </span>
                      </div>
                      {isInCart && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updateQty(
                              p.id,
                              Math.max(
                                0,
                                (cartQtyMap[p.id] || 0) - 1
                              )
                            );
                            if (cartQtyMap[p.id] <= 1) removeFromCart(p.id);
                          }}
                          className="w-6 h-6 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-500 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50 transition-all shadow-sm"
                        >
                          <Minus size={11} strokeWidth={3} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* --- BAGIAN KANAN: KERANJANG (Desktop Only) --- */}
      <div className="hidden md:flex w-full md:w-[450px] glass-panel !bg-white/80 border-l border-slate-200 flex-col h-full shadow-2xl z-20 shrink-0">
        {renderCartPanel()}
      </div>

      {/* FLOATING CART BUTTON (Mobile Only) */}
      <div className="md:hidden fixed bottom-6 right-6 z-30">
        <button
          onClick={() => setIsMobileCartOpen(true)}
          className={`flex items-center gap-3 px-5 py-4 rounded-2xl font-black text-white shadow-2xl transition-all active:scale-95 ${
            invoiceCategory === "OPERASIONAL"
              ? "bg-gradient-to-r from-rose-500 to-pink-600 shadow-rose-300"
              : invoiceCategory === "SUSU"
              ? "bg-gradient-to-r from-blue-500 to-cyan-600 shadow-blue-300"
              : "bg-gradient-to-r from-indigo-600 to-slate-800 shadow-indigo-300"
          }`}
        >
          <div className="relative">
            <ShoppingCart size={22} />
            {cart.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-white text-indigo-700 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                {cart.length}
              </span>
            )}
          </div>
          <div className="text-left">
            <p className="text-[10px] font-bold opacity-75">Total</p>
            <p className="text-sm font-black leading-none">
              Rp {grandTotal.toLocaleString()}
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}
