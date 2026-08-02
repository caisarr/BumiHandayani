"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useRole } from "@/lib/useRole";
import {
  Search, Plus, Minus, Trash2, Loader2, Sparkles, Wand2,
  Send, ClipboardList, X, Package,
} from "lucide-react";
import { toast } from "sonner";

type Product = {
  id: number;
  name: string;
  unit: string;
  category?: string;
};

type CartItem = {
  product_id: number;
  name: string;
  unit: string;
  qty: number;
  notes: string;
  category?: string;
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

export default function DapurPOSPage() {
  const router = useRouter();
  const { role, picContactId, picContactName, loading: roleLoading } = useRole();

  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("SEMUA");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [generalNotes, setGeneralNotes] = useState("");

  // AI Import states
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  // Proteksi: hanya pic_dapur yang boleh akses
  useEffect(() => {
    if (!roleLoading && role !== "pic_dapur") {
      router.replace("/");
    }
  }, [role, roleLoading, router]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get("/products");
        setProducts(res.data || []);
      } catch {
        toast.error("Gagal memuat produk");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Filter produk berdasarkan search dan kategori
  const filteredProducts = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory =
      selectedCategory === "SEMUA" ||
      (p.category || "LAINNYA") === selectedCategory;
    return matchSearch && matchCategory;
  });

  // Tambah ke keranjang
  const addToCart = (product: Product) => {
    const existing = cart.findIndex((c) => c.product_id === product.id);
    if (existing >= 0) {
      const updated = [...cart];
      updated[existing].qty += 1;
      setCart(updated);
    } else {
      setCart([
        ...cart,
        {
          product_id: product.id,
          name: product.name,
          unit: product.unit,
          qty: 1,
          notes: "",
          category: product.category,
        },
      ]);
    }
  };

  // Update qty
  const updateQty = (idx: number, delta: number) => {
    const updated = [...cart];
    updated[idx].qty = Math.max(0.5, updated[idx].qty + delta);
    setCart(updated);
  };

  const setQty = (idx: number, val: number) => {
    const updated = [...cart];
    updated[idx].qty = val > 0 ? val : 0.5;
    setCart(updated);
  };

  // Update catatan per item
  const updateNotes = (idx: number, val: string) => {
    const updated = [...cart];
    updated[idx].notes = val;
    setCart(updated);
  };

  // Hapus item
  const removeItem = (idx: number) => {
    setCart(cart.filter((_, i) => i !== idx));
  };

  // AI Import handler
  const handleAiImport = async () => {
    if (!importText.trim()) return toast.error("Catatan masih kosong!");
    setIsAiProcessing(true);
    setIsImportOpen(false);

    try {
      const res = await api.post("/ai/parse-order", { raw_text: importText });
      const aiItems = res.data.items;

      if (!aiItems || !Array.isArray(aiItems))
        throw new Error("Format respon AI tidak valid");

      let count = 0;
      let unmatchedCount = 0;
      const newCart = [...cart];

      aiItems.forEach((item: any) => {
        // Skip item yang tidak ter-match dan tidak punya fallback
        if (item.unmatched || !item.product_id) {
          unmatchedCount++;
          return;
        }

        const product = products.find(
          (p) => String(p.id) === String(item.product_id)
        );
        if (!product) return;

        const qtyToAdd = parseFloat(item.qty) || 1;
        const existingIdx = newCart.findIndex(
          (c) => c.product_id === product.id
        );

        if (existingIdx >= 0) {
          newCart[existingIdx] = {
            ...newCart[existingIdx],
            qty: newCart[existingIdx].qty + qtyToAdd,
          };
        } else {
          newCart.push({
            product_id: product.id,
            name: product.name,
            unit: product.unit,
            qty: qtyToAdd,
            notes: item.custom_name && item.custom_name !== product.name ? item.custom_name : "",
            category: product.category,
          });
        }
        count++;
      });

      if (count === 0) {
        toast.error("AI gagal memproses catatan Anda. Coba tulis lebih detail.");
      } else {
        setCart(newCart);
        setImportText("");
        const msg = `Berhasil! ${count} item ditambahkan ke keranjang.`;
        if (unmatchedCount > 0) {
          toast.warning(`${msg} (${unmatchedCount} item tidak dikenali)`);
        } else {
          toast.success(msg);
        }
      }
    } catch (error: any) {
      toast.error(
        "Gagal diproses AI: " + (error.response?.data?.detail || error.message)
      );
    } finally {
      setIsAiProcessing(false);
    }
  };

  // Kirim Permintaan (buat PR)
  const handleSubmit = async () => {
    if (cart.length === 0) return toast.error("Keranjang masih kosong!");
    if (!picContactId) return toast.error("Data dapur tidak ditemukan. Coba login ulang.");

    setIsSending(true);
    try {
      await api.post("/purchase-requests", {
        request_date: new Date().toISOString().split("T")[0],
        contact_id: picContactId,
        notes: generalNotes || `Permintaan dari ${picContactName || "Dapur"}`,
        items: cart.map((c) => ({
          product_id: c.product_id,
          quantity: c.qty,
          unit: c.unit,
          notes: c.notes || null,
        })),
      });

      toast.success("✅ Permintaan berhasil dikirim! Tim koperasi akan segera memproses.");
      setCart([]);
      setGeneralNotes("");
      router.push("/dapur/dashboard");
    } catch (error: any) {
      toast.error(
        "Gagal mengirim: " + (error.response?.data?.detail || error.message)
      );
    } finally {
      setIsSending(false);
    }
  };

  if (roleLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-slate-400" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
              <ClipboardList size={24} className="text-indigo-600" />
              Permintaan Barang
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {picContactName || "Dapur"} · {new Date().toLocaleDateString("id-ID", {
                weekday: "long", day: "numeric", month: "long", year: "numeric",
              })}
            </p>
          </div>
          <button
            onClick={() => setIsImportOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-200 transition-all active:scale-95"
          >
            <Sparkles size={16} /> AI Import
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* KATALOG PRODUK — kiri */}
          <div className="lg:col-span-3">
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari produk..."
                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent shadow-sm"
              />
            </div>

            {/* Kategori tabs */}
            <div className="flex gap-2 flex-wrap mb-4">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all
                    ${selectedCategory === cat.key
                      ? "bg-indigo-600 text-white shadow-md"
                      : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-300"
                    }
                  `}
                >
                  {cat.emoji} {cat.key}
                </button>
              ))}
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto pr-1">
              {filteredProducts.map((p) => {
                const inCart = cart.find((c) => c.product_id === p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => addToCart(p)}
                    className={`relative p-4 rounded-2xl border text-left transition-all hover:shadow-md hover:-translate-y-0.5 active:scale-95
                      ${inCart
                        ? "bg-indigo-50 border-indigo-300 shadow-sm"
                        : "bg-white border-slate-200 hover:border-indigo-200"
                      }
                    `}
                  >
                    <p className="font-bold text-slate-800 text-sm truncate">{p.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{p.unit}</p>
                    {inCart && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-[10px] font-black">
                        {inCart.qty}
                      </div>
                    )}
                  </button>
                );
              })}
              {filteredProducts.length === 0 && (
                <div className="col-span-full text-center py-12 text-slate-400 text-sm">
                  Produk tidak ditemukan
                </div>
              )}
            </div>
          </div>

          {/* KERANJANG — kanan */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm sticky top-6">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-bold text-slate-800 flex items-center gap-2">
                  <Package size={18} className="text-indigo-600" />
                  Daftar Permintaan
                  <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                    {cart.length}
                  </span>
                </h2>
                {cart.length > 0 && (
                  <button
                    onClick={() => setCart([])}
                    className="text-xs text-rose-500 hover:text-rose-600 font-bold"
                  >
                    Kosongkan
                  </button>
                )}
              </div>

              <div className="max-h-[50vh] overflow-y-auto divide-y divide-slate-50">
                {cart.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-sm">
                    Belum ada barang dipilih.<br />
                    Klik produk di sebelah kiri untuk menambahkan.
                  </div>
                ) : (
                  cart.map((item, idx) => (
                    <div key={idx} className="p-4 hover:bg-slate-50 transition">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-800 text-sm truncate">{item.name}</p>
                          <p className="text-xs text-slate-500">{item.unit}</p>
                        </div>
                        <button
                          onClick={() => removeItem(idx)}
                          className="text-slate-300 hover:text-rose-500 p-1 transition shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {/* Qty Controls */}
                      <div className="flex items-center gap-2 mt-3">
                        <button
                          onClick={() => updateQty(idx, -1)}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition"
                        >
                          <Minus size={14} />
                        </button>
                        <input
                          type="number"
                          value={item.qty}
                          onChange={(e) => setQty(idx, parseFloat(e.target.value) || 0)}
                          className="w-20 text-center border border-slate-200 rounded-lg py-1.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        />
                        <button
                          onClick={() => updateQty(idx, 1)}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition"
                        >
                          <Plus size={14} />
                        </button>
                        <span className="text-xs text-slate-500">{item.unit}</span>
                      </div>

                      {/* Notes per item */}
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => updateNotes(idx, e.target.value)}
                        placeholder="Catatan (opsional)"
                        className="w-full mt-2 text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-400 placeholder:text-slate-400"
                      />
                    </div>
                  ))
                )}
              </div>

              {/* Bottom — notes + submit */}
              {cart.length > 0 && (
                <div className="p-5 border-t border-slate-100 space-y-3">
                  <input
                    type="text"
                    value={generalNotes}
                    onChange={(e) => setGeneralNotes(e.target.value)}
                    placeholder="Catatan umum untuk permintaan ini..."
                    className="w-full text-sm border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 placeholder:text-slate-400"
                  />
                  <button
                    onClick={handleSubmit}
                    disabled={isSending}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSending ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <>
                        <Send size={16} /> Kirim Permintaan ({cart.length} item)
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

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
                Robot sedang membedah catatan Anda dan memasukkannya ke daftar permintaan. Mohon tunggu sebentar.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL INPUT TEXT AI */}
      {isImportOpen && !isAiProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-slate-200">
            <div className="p-5 border-b border-slate-200/50 flex justify-between items-center bg-slate-50/60">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Sparkles className="text-indigo-600" size={24} /> AI Import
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
                Ketik daftar kebutuhan Anda secara bebas. AI akan mengenali nama barang dan jumlahnya.
              </div>
              <textarea
                className="w-full h-64 border-2 border-slate-200 rounded-xl p-4 font-mono text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none resize-none transition-all"
                placeholder={"Contoh:\nBawang merah 50kg\nGula pasir 20kg\nMinyak goreng 10 liter"}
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
    </div>
  );
}
