"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ShoppingBag,
  MapPin,
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  Check,
  LayoutTemplate,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Upload,
  RotateCcw,
  Save,
  Phone,
  Lock,
  LogOut,
  ExternalLink,
  Palette,
  Sparkles,
  Star,
  X,
  Compass,
} from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import {
  formatRupiah,
  Product,
  LocationItem,
  StoryItem,
  Seller,
  SiteLayoutConfig,
  PARTNER_LOGOS,
  PartnerLogoItem,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/coffeeData";

type AdminTab =
  | "layout"
  | "produk"
  | "lokasi"
  | "cerita"
  | "pengaturan";

export default function AdminDashboardPage() {
  const {
    user,
    loginAdmin,
    logout,
    changeAdminCredentials,
    products,
    locations,
    stories,
    sellers,
    siteSettings,
    updateSiteSettings,
    resetSiteSettings,
    previewThemePreset,
    uploadImage,
    addProduct,
    updateProduct,
    deleteProduct,
    addLocation,
    updateLocation,
    deleteLocation,
    addStory,
    updateStory,
    deleteStory,
    addSeller,
    updateSeller,
    deleteSeller,
    setPrimarySeller,
  } = useAppStore();

  // Auth Guard Login State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<AdminTab>("layout");

  // Local editable copy of SiteLayoutConfig
  const [draftLayout, setDraftLayoutState] =
    useState<SiteLayoutConfig>(siteSettings);
  const draftLayoutRef = useRef<SiteLayoutConfig>(siteSettings);
  const setDraftLayout = (
    updater:
      | SiteLayoutConfig
      | ((prev: SiteLayoutConfig) => SiteLayoutConfig)
  ) => {
    setDraftLayoutState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      draftLayoutRef.current = next;
      return next;
    });
    if (typeof updater !== "function") {
      draftLayoutRef.current = updater;
    }
  };
  const [savingLayout, setSavingLayout] = useState(false);
  const [savingSegment, setSavingSegment] = useState<string | null>(null);
  const [savedSegment, setSavedSegment] = useState<string | null>(null);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  // Menyimpan pratinjau foto baru per kartu item sebelum ditekan tombol "Simpan Foto"
  const [pendingCardPhotos, setPendingCardPhotos] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    draftLayoutRef.current = siteSettings;
    setDraftLayoutState(siteSettings);
  }, [siteSettings]);

  // Deteksi perubahan belum tersimpan untuk melindungi petani dari kehilangan ketikan/pengaturan
  const isDirty = useMemo(() => {
    try {
      return JSON.stringify(draftLayout) !== JSON.stringify(siteSettings);
    } catch {
      return false;
    }
  }, [draftLayout, siteSettings]);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const saveLayoutSegment = async (
    segmentKey: string,
    segmentLabel: string,
    partialUpdate:
      | Partial<SiteLayoutConfig>
      | ((current: SiteLayoutConfig) => Partial<SiteLayoutConfig>)
  ) => {
    setSavingSegment(segmentKey);
    try {
      const current = draftLayoutRef.current;
      const resolvedPartial =
        typeof partialUpdate === "function"
          ? partialUpdate(current)
          : partialUpdate;
      const nextLayout: SiteLayoutConfig = {
        ...current,
        ...resolvedPartial,
      };
      setDraftLayout(nextLayout);
      await updateSiteSettings(nextLayout, segmentLabel);
      setSavedSegment(segmentKey);
      setTimeout(() => {
        setSavedSegment((prev) => (prev === segmentKey ? null : prev));
      }, 3000);
    } finally {
      setSavingSegment(null);
    }
  };

  // Update credentials form when user changes
  const [credForm, setCredForm] = useState({
    currentPassword: "",
    newNama: user?.nama || "Admin Bumi Handayani",
    newEmail: user?.email || "admin@kopibumihandayani.id",
    newPassword: "",
  });

  useEffect(() => {
    if (user) {
      setCredForm((prev) => ({
        ...prev,
        newNama: user.nama,
        newEmail: user.email,
      }));
    }
  }, [user]);

  // -----------------------------------------------------------------
  // Helper: Upload Image File & Callback with Public URL
  // -----------------------------------------------------------------
  const handleFileUpload = async (
    file: File | undefined,
    folder: string,
    fieldKey: string,
    onSuccess: (url: string) => Promise<void> | void
  ) => {
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const url = await uploadImage(file, folder);
      if (url) {
        await onSuccess(url);
      }
    } finally {
      setUploadingField(null);
    }
  };

  // -----------------------------------------------------------------
  // 1. STATE & HANDLERS FOR LAYOUT CMS
  // -----------------------------------------------------------------
  const moveSection = (index: number, direction: "up" | "down") => {
    const list = [...(draftLayout.homeSections || [])];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    setDraftLayout({ ...draftLayout, homeSections: list });
  };

  const toggleSection = (index: number) => {
    const list = [...(draftLayout.homeSections || [])];
    list[index] = { ...list[index], enabled: !list[index].enabled };
    setDraftLayout({ ...draftLayout, homeSections: list });
  };

  const handleSelectTheme = (preset: SiteLayoutConfig["themePreset"]) => {
    previewThemePreset(preset);
    setDraftLayout({ ...draftLayout, themePreset: preset });
  };

  const handleSaveLayout = async () => {
    setSavingLayout(true);
    try {
      await updateSiteSettings(
        draftLayoutRef.current,
        "Seluruh Layout Beranda"
      );
    } finally {
      setSavingLayout(false);
    }
  };

  const addHeroSlide = () => {
    const currentSlides = draftLayout.hero.slides || [];
    const nextNum = String(currentSlides.length + 1).padStart(2, "0");
    const newSlide = {
      id: nextNum,
      tab: `SLIDE ${nextNum}`,
      subtitle: "KELOMPOK PETANI KOPI BUMI HANDAYANI",
      title: "KOPI LERENG MERAPI BALERANTE.",
      image: "/hero.jpg",
      ctaLabel: "Belanja Kopi",
      ctaHref: "/products",
    };
    setDraftLayout({
      ...draftLayout,
      hero: {
        ...draftLayout.hero,
        slides: [...currentSlides, newSlide],
      },
    });
  };

  const removeHeroSlide = (idx: number) => {
    const currentSlides = draftLayout.hero.slides || [];
    if (currentSlides.length <= 1) return;
    const nextSlides = currentSlides
      .filter((_, i) => i !== idx)
      .map((s, i) => ({
        ...s,
        id: String(i + 1).padStart(2, "0"),
      }));
    setDraftLayout({
      ...draftLayout,
      hero: {
        ...draftLayout.hero,
        slides: nextSlides,
      },
    });
  };

  // -----------------------------------------------------------------
  // 2. STATE & HANDLERS FOR PRODUK KOPI
  // -----------------------------------------------------------------
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    nama: "",
    harga: 85000,
    kategori: "Roast Bean",
    berat: 250,
    stok: 50,
    origin: "Desa Balerante, Kemalang, Klaten (1.000–1.200 mdpl)",
    roast_level: "Medium",
    processing: "Full Washed",
    deskripsi: "",
    fotoUrl:
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
    extraFotos: [] as string[],
    rating: 4.9,
    terjual: 100,
    farmer_id: "f1000000-0000-0000-0000-000000000001",
  });

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const allFotos = [
      prodForm.fotoUrl,
      ...prodForm.extraFotos.filter((u) => u && u.trim() !== ""),
    ].filter(Boolean);

    const payload = {
      nama: prodForm.nama,
      harga: Number(prodForm.harga),
      kategori: prodForm.kategori,
      berat: Number(prodForm.berat),
      stok: Number(prodForm.stok),
      origin: prodForm.origin,
      roast_level: prodForm.roast_level,
      processing: prodForm.processing,
      deskripsi:
        prodForm.deskripsi ||
        "Kopi spesialti pilihan dari Kelompok Petani Kopi Merapi Bumi Handayani.",
      foto:
        allFotos.length > 0
          ? allFotos
          : [
              "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
            ],
      rating: Number(prodForm.rating) || 4.9,
      terjual: Number(prodForm.terjual) || 0,
      farmer_id: prodForm.farmer_id,
      featured: true,
    };

    if (editingProductId) {
      await updateProduct(editingProductId, payload);
      setEditingProductId(null);
    } else {
      await addProduct(payload);
    }
    setProdForm({
      ...prodForm,
      nama: "",
      deskripsi: "",
      extraFotos: [],
    });
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProdForm({
      nama: p.nama,
      harga: p.harga,
      kategori: p.kategori,
      berat: p.berat,
      stok: p.stok,
      origin: p.origin,
      roast_level: p.roast_level,
      processing: p.processing,
      deskripsi: p.deskripsi,
      fotoUrl: p.foto?.[0] || "",
      extraFotos: p.foto && p.foto.length > 1 ? p.foto.slice(1) : [],
      rating: p.rating || 4.9,
      terjual: p.terjual || 0,
      farmer_id: p.farmer_id || "f1000000-0000-0000-0000-000000000001",
    });
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  // -----------------------------------------------------------------
  // 3. STATE & HANDLERS FOR LOKASI KEBUN
  // -----------------------------------------------------------------
  const [editingLocationId, setEditingLocationId] = useState<string | null>(
    null
  );
  const [locForm, setLocForm] = useState({
    nama_kebun: "",
    petani_nama: "Pak Suwandi",
    latitude: -7.5855,
    longitude: 110.464,
    desa: "Balerante",
    kecamatan: "Kemalang",
    kabupaten: "Klaten",
    elevasi: 1100,
    luas_kebun: 1.2,
    jenis_kopi: "Arabika Merapi",
    deskripsi:
      "Lahan produktif tanaman kopi di lereng vulkanik Gunung Merapi Desa Balerante, Kecamatan Kemalang, Klaten.",
    foto: "/intro.jpg",
  });

  const handleLocationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...locForm,
      latitude: Number(locForm.latitude),
      longitude: Number(locForm.longitude),
      elevasi: Number(locForm.elevasi),
      luas_kebun: Number(locForm.luas_kebun) || 1.0,
    };
    if (editingLocationId) {
      await updateLocation(editingLocationId, payload);
      setEditingLocationId(null);
    } else {
      await addLocation(payload);
    }
    setLocForm({ ...locForm, nama_kebun: "" });
  };

  const startEditLocation = (l: LocationItem) => {
    setEditingLocationId(l.id);
    setLocForm({
      nama_kebun: l.nama_kebun,
      petani_nama: l.petani_nama || "Kelompok Tani Bumi Handayani",
      latitude: l.latitude,
      longitude: l.longitude,
      desa: l.desa,
      kecamatan: l.kecamatan || "Kemalang",
      kabupaten: l.kabupaten || "Klaten",
      elevasi: l.elevasi,
      luas_kebun: l.luas_kebun || 1.2,
      jenis_kopi: l.jenis_kopi || "Arabika Merapi",
      deskripsi:
        l.deskripsi ||
        `Lahan kopi milik ${l.petani_nama || "Kelompok Tani"} di Desa ${l.desa}, Kec. ${l.kecamatan}.`,
      foto: l.foto,
    });
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  // -----------------------------------------------------------------
  // 4. STATE & HANDLERS FOR CERITA KOPI
  // -----------------------------------------------------------------
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [storyForm, setStoryForm] = useState({
    judul: "",
    kategori: "Kisah Kelompok",
    ringkasan: "",
    konten: "",
    daerah_asal: "Desa Balerante, Lereng Gunung Merapi",
    varietas: "Arabika & Robusta",
    karakter_rasa: "Sweet Caramel, Floral & Clean",
    thumbnail:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
  });

  const handleStorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKonten = storyForm.konten.trim();
    const payload = {
      ...storyForm,
      konten: cleanKonten,
      ringkasan:
        cleanKonten.slice(0, 140) + (cleanKonten.length > 140 ? "..." : ""),
    };
    if (editingStoryId) {
      await updateStory(editingStoryId, payload);
      setEditingStoryId(null);
    } else {
      await addStory(payload);
    }
    setStoryForm({ ...storyForm, judul: "", ringkasan: "", konten: "" });
  };

  const startEditStory = (s: StoryItem) => {
    setEditingStoryId(s.id);
    setStoryForm({
      judul: s.judul,
      kategori: s.kategori,
      ringkasan: s.ringkasan || "",
      konten: s.konten,
      daerah_asal: s.daerah_asal || "Desa Balerante, Lereng Gunung Merapi",
      varietas: s.varietas || "Arabika & Robusta",
      karakter_rasa: s.karakter_rasa || "Sweet Caramel, Floral & Clean",
      thumbnail: s.thumbnail,
    });
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  // -----------------------------------------------------------------
  // 6. STATE & HANDLERS FOR KONTAK WA & AKUN ADMIN
  // -----------------------------------------------------------------
  const [editingSellerId, setEditingSellerId] = useState<string | null>(null);
  const [sellerForm, setSellerForm] = useState({
    nama: "",
    role: "Admin Penjualan KBH Balerante",
    whatsapp: "6281227009988",
    area: "Desa Balerante, Kec. Kemalang, Klaten",
    jam_operasional: "08.00 - 20.00 WIB",
    foto: "/logo-kbh.jpg",
  });

  const handleSellerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSellerId) {
      await updateSeller(editingSellerId, sellerForm);
      setEditingSellerId(null);
    } else {
      await addSeller(sellerForm);
    }
    setSellerForm({
      ...sellerForm,
      nama: "",
    });
  };

  const startEditSeller = (s: Seller) => {
    setEditingSellerId(s.id);
    setSellerForm({
      nama: s.nama,
      role: s.role,
      whatsapp: s.whatsapp,
      area: s.area,
      jam_operasional: s.jam_operasional || "08.00 - 20.00 WIB",
      foto: s.foto || "/logo-kbh.jpg",
    });
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  const handleCredSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await changeAdminCredentials(
      credForm.currentPassword,
      credForm.newEmail,
      credForm.newPassword,
      credForm.newNama
    );
    if (ok) {
      setCredForm({ ...credForm, currentPassword: "", newPassword: "" });
    }
  };

  // =================================================================
  // AUTH GUARD: JIKA BELUM LOGIN ADMIN, TAMPILKAN FORM LOGIN AMAN
  // =================================================================
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-[var(--earth-cream)] py-14 px-4 flex items-center justify-center">
        <div className="coffee-panel border-2 border-[var(--earth-khaki)] max-w-md w-full p-8 sm:p-10 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <img
              src={siteSettings.header?.logoUrl || "/logo-kbh.jpg"}
              alt="Logo Kopi Bumi Handayani"
              className="w-20 h-20 rounded-full object-cover mx-auto border-2 border-[var(--earth-khaki)] shadow-md"
            />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/25 text-[10px] font-extrabold uppercase tracking-widest text-[var(--earth-khaki)]">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--earth-olive)]" />
              Akses Terproteksi
            </span>
            <h1 className="font-heading font-black text-2xl text-[var(--earth-cream)] uppercase tracking-wider">
              Login Panel Admin
            </h1>
            <p className="text-xs text-[var(--earth-khaki)]">
              Silakan masuk dengan akun pengurus untuk mengelola tata letak,
              produk, peta kebun, petani mitra, dan cerita kopi.
            </p>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setLoginLoading(true);
              try {
                await loginAdmin(loginEmail, loginPass);
              } finally {
                setLoginLoading(false);
              }
            }}
            className="space-y-4"
          >
            <div>
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                Email Admin
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@kopibumihandayani.id"
                className="w-full px-3.5 py-3 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-sm text-[var(--earth-umber)] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                Kata Sandi
              </label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Masukkan kata sandi admin"
                className="w-full px-3.5 py-3 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-sm text-[var(--earth-umber)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="btn-ssg w-full py-3.5 disabled:opacity-60"
            >
              {loginLoading ? "Memverifikasi..." : "Masuk ke Panel Admin"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =================================================================
  // MAIN ADMIN DASHBOARD (LOGGED IN AS ADMIN)
  // =================================================================
  return (
    <div className="min-h-screen bg-[var(--earth-cream)] text-[var(--earth-umber)] pb-24">
      {/* Admin Top Header */}
      <div className="bg-[var(--earth-umber)] border-b-4 border-[var(--earth-khaki)] py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--earth-olive)] text-white text-[10px] font-extrabold uppercase tracking-widest">
                <ShieldCheck className="w-3.5 h-3.5" />
                CMS &amp; Layout Studio
              </span>
              <span className="text-xs text-[var(--earth-khaki)] font-semibold">
                Halo, <strong>{user.nama}</strong> ({user.email})
              </span>
            </div>
            <h1 className="font-heading font-black text-2xl sm:text-3xl text-[var(--earth-cream)] uppercase tracking-wider">
              Panel Admin Kopi Bumi Handayani
            </h1>
          </div>

          {/* Right Quick Actions & Counters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="px-2.5 py-2 rounded-xl bg-black/25 border border-[var(--earth-khaki)]/50">
                <span className="text-base font-heading font-black text-[var(--earth-khaki)] block">
                  {products.length}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-[var(--earth-cream)]">
                  Produk
                </span>
              </div>
              <div className="px-2.5 py-2 rounded-xl bg-black/25 border border-[var(--earth-khaki)]/50">
                <span className="text-base font-heading font-black text-[var(--earth-khaki)] block">
                  {locations.length}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-[var(--earth-cream)]">
                  Kebun
                </span>
              </div>
              <div className="px-2.5 py-2 rounded-xl bg-black/25 border border-[var(--earth-khaki)]/50">
                <span className="text-base font-heading font-black text-[var(--earth-khaki)] block">
                  {stories.length}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-[var(--earth-cream)]">
                  Cerita
                </span>
              </div>
              <div className="px-2.5 py-2 rounded-xl bg-black/25 border border-[var(--earth-khaki)]/50">
                <span className="text-base font-heading font-black text-[var(--earth-khaki)] block">
                  {sellers.length}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-[var(--earth-cream)]">
                  Admin WA
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="px-3.5 py-2.5 rounded-xl bg-black/30 hover:bg-black/50 border border-[var(--earth-khaki)] text-[var(--earth-cream)] text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Lihat Web
              </Link>
              <button
                onClick={logout}
                className="px-3.5 py-2.5 rounded-xl bg-red-900/70 hover:bg-red-800 border border-red-400/40 text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-8">
        {/* 5-Tab Navigation Bar (Scrollable on Mobile) */}
        <div className="flex overflow-x-auto gap-2 rounded-2xl bg-[var(--earth-umber)] p-2 border-2 border-[var(--earth-khaki)]">
          {[
            {
              id: "layout",
              label: "1. Layout & Tampilan",
              icon: LayoutTemplate,
            },
            { id: "produk", label: "2. Produk Kopi", icon: ShoppingBag },
            { id: "lokasi", label: "3. Peta Kebun", icon: MapPin },
            { id: "cerita", label: "4. Cerita Kopi", icon: BookOpen },
            {
              id: "pengaturan",
              label: "5. Kontak WA & Sandi",
              icon: Phone,
            },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as AdminTab)}
                className={`shrink-0 flex-1 py-3 px-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer ${
                  activeTab === t.id
                    ? "bg-[var(--earth-olive)] text-white shadow-sm"
                    : "text-[var(--earth-cream)] hover:bg-black/20 hover:text-[var(--earth-khaki)]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* =============================================================
            TAB 1: KELOLA LAYOUT & TAMPILAN WEBSITE (MODULAR CMS)
            ============================================================= */}
        {activeTab === "layout" && (
          <div className="space-y-8">
            {/* Top Save / Reset Action Bar */}
            <div className="coffee-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-2 border-[var(--earth-olive)]">
              <div>
                <h2 className="font-heading font-black text-base sm:text-lg text-[var(--earth-cream)] uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[var(--earth-khaki)]" />
                  Studio Tata Letak &amp; Konten Beranda (Simpan Per Segmen)
                </h2>
                <p className="text-xs text-[var(--earth-khaki)]">
                  Setiap bagian dan kolom foto kini memiliki tombol{" "}
                  <strong>Simpan</strong> masing-masing agar perubahan Anda jauh
                  lebih aman, terarah, dan tidak saling menimpa.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        "PERINGATAN: Semua pengaturan tampilan (banner, foto, teks, tema, logo) akan dikembalikan ke bawaan awal dan TIDAK BISA dibatalkan.\n\nYakin ingin reset?"
                      )
                    ) {
                      resetSiteSettings();
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-black/30 hover:bg-black/50 border border-[var(--earth-khaki)]/50 text-[var(--earth-cream)] text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Default
                </button>
                <button
                  type="button"
                  onClick={handleSaveLayout}
                  disabled={savingLayout}
                  className="btn-ssg py-2.5 px-5 disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {savingLayout ? "Menyimpan..." : "Simpan Seluruh Segmen"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT COLUMN: Section Reorder, Theme Palette & Announcement */}
              <div className="lg:col-span-5 space-y-6">
                {/* 1A. Urutan & Visibilitas Seksi Beranda */}
                <div className="coffee-panel p-6 space-y-4">
                  <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] uppercase tracking-wider flex items-center gap-2">
                    <LayoutTemplate className="w-4 h-4 text-[var(--earth-olive)]" />
                    Urutan &amp; Tampilan Seksi Beranda
                  </h3>
                  <p className="text-xs text-[var(--earth-khaki)]">
                    Gunakan panah untuk memindah posisi seksi ke atas/bawah,
                    atau matikan seksi yang sedang tidak diperlukan.
                  </p>

                  <div className="space-y-2.5">
                    {(draftLayout.homeSections || []).map((sec, idx) => (
                      <div
                        key={sec.id}
                        className={`p-3.5 rounded-xl border flex items-center justify-between gap-2 transition ${
                          sec.enabled
                            ? "bg-black/25 border-[var(--earth-khaki)]"
                            : "bg-black/10 border-white/10 opacity-60"
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--earth-khaki)] block">
                            Posisi #{idx + 1}
                          </span>
                          <span className="font-heading font-bold text-xs text-[var(--earth-cream)] truncate block">
                            {sec.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveSection(idx, "up")}
                            disabled={idx === 0}
                            className="p-2 rounded-lg bg-black/30 hover:bg-black/50 text-[var(--earth-cream)] disabled:opacity-30 cursor-pointer"
                            title="Geser ke Atas"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, "down")}
                            disabled={
                              idx ===
                              (draftLayout.homeSections?.length || 1) - 1
                            }
                            className="p-2 rounded-lg bg-black/30 hover:bg-black/50 text-[var(--earth-cream)] disabled:opacity-30 cursor-pointer"
                            title="Geser ke Bawah"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSection(idx)}
                            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer ${
                              sec.enabled
                                ? "bg-[var(--earth-olive)] text-white"
                                : "bg-red-900/60 text-red-200"
                            }`}
                          >
                            {sec.enabled ? (
                              <>
                                <Eye className="w-3 h-3" /> Tampil
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3 h-3" /> Sembunyi
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      saveLayoutSegment("homeSections", "Urutan Seksi Beranda", {
                        homeSections: draftLayout.homeSections,
                      })
                    }
                    disabled={savingSegment === "homeSections"}
                    className="btn-ssg w-full py-2.5 text-xs"
                  >
                    {savedSegment === "homeSections" ? (
                      <>
                        <Check className="w-4 h-4" /> Urutan Seksi Tersimpan!
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        {savingSegment === "homeSections"
                          ? "Menyimpan Urutan..."
                          : "Simpan Segmen Urutan Seksi"}
                      </>
                    )}
                  </button>
                </div>

                {/* 1B. Preset Tema Warna Website */}
                <div className="coffee-panel p-6 space-y-4">
                  <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] uppercase tracking-wider flex items-center gap-2">
                    <Palette className="w-4 h-4 text-[var(--earth-olive)]" />
                    Tema Warna Website (Live Preview)
                  </h3>

                  <div className="space-y-2.5">
                    {[
                      {
                        id: "merapi_olive",
                        name: "Merapi Olive & Khaki (Default)",
                        desc: "Nuansa hijau kebun kopi & tanah vulkanik Balerante",
                        colors: ["#564C3E", "#8E9C57", "#B4AD78", "#F6F4EC"],
                      },
                      {
                        id: "espresso_classic",
                        name: "Espresso Dark Roast & Gold",
                        desc: "Nuansa sangrai kopi klasik yang tegas & hangat",
                        colors: ["#2E241D", "#9C7A44", "#C8B28B", "#F7F4EF"],
                      },
                      {
                        id: "terracotta_senja",
                        name: "Terracotta Senja Merapi",
                        desc: "Nuansa hangat merah ceri kopi & senja lereng gunung",
                        colors: ["#47362D", "#B56345", "#C9A97E", "#F8F3ED"],
                      },
                    ].map((preset) => {
                      const active = draftLayout.themePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            handleSelectTheme(
                              preset.id as SiteLayoutConfig["themePreset"]
                            )
                          }
                          className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                            active
                              ? "bg-[var(--earth-olive)]/30 border-2 border-[var(--earth-olive)]"
                              : "bg-black/20 border-[var(--earth-khaki)]/40 hover:bg-black/30"
                          }`}
                        >
                          <div>
                            <span className="font-heading font-extrabold text-xs text-[var(--earth-cream)] block">
                              {preset.name}
                            </span>
                            <span className="text-[11px] text-[var(--earth-khaki)]">
                              {preset.desc}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {preset.colors.map((hex) => (
                              <span
                                key={hex}
                                className="w-4 h-4 rounded-full border border-white/40"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      saveLayoutSegment("themePreset", "Tema Warna Website", {
                        themePreset: draftLayout.themePreset,
                      })
                    }
                    disabled={savingSegment === "themePreset"}
                    className="btn-ssg w-full py-2.5 text-xs"
                  >
                    {savedSegment === "themePreset" ? (
                      <>
                        <Check className="w-4 h-4" /> Tema Warna Tersimpan!
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        {savingSegment === "themePreset"
                          ? "Menyimpan Tema..."
                          : "Simpan Segmen Tema Warna"}
                      </>
                    )}
                  </button>
                </div>

                {/* 1C. Pengaturan Katalog Produk di Beranda */}
                <div className="coffee-panel p-6 space-y-4">
                  <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] uppercase tracking-wider">
                    Tata Letak Katalog Kopi di Beranda
                  </h3>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                        Sub-Badge
                      </label>
                      <input
                        type="text"
                        value={draftLayout.productShowcase.badge}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            productShowcase: {
                              ...draftLayout.productShowcase,
                              badge: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)] border border-[var(--earth-khaki)]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                        Judul Seksi
                      </label>
                      <input
                        type="text"
                        value={draftLayout.productShowcase.title}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            productShowcase: {
                              ...draftLayout.productShowcase,
                              title: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)] border border-[var(--earth-khaki)]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                        Jumlah Tampil
                      </label>
                      <select
                        value={draftLayout.productShowcase.maxItems}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            productShowcase: {
                              ...draftLayout.productShowcase,
                              maxItems: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full px-2.5 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)] border border-[var(--earth-khaki)]"
                      >
                        <option value={2}>2 Produk</option>
                        <option value={3}>3 Produk</option>
                        <option value={4}>4 Produk</option>
                        <option value={6}>6 Produk</option>
                        <option value={8}>8 Produk</option>
                        <option value={12}>12 Produk</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                        Kolom di HP
                      </label>
                      <select
                        value={draftLayout.productShowcase.mobileColumns}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            productShowcase: {
                              ...draftLayout.productShowcase,
                              mobileColumns: Number(e.target.value) as 1 | 2,
                            },
                          })
                        }
                        className="w-full px-2.5 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)] border border-[var(--earth-khaki)]"
                      >
                        <option value={1}>1 Kolom Besar</option>
                        <option value={2}>2 Kolom Kompak</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                        Kolom Laptop
                      </label>
                      <select
                        value={draftLayout.productShowcase.desktopColumns}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            productShowcase: {
                              ...draftLayout.productShowcase,
                              desktopColumns: Number(e.target.value) as
                                | 2
                                | 3
                                | 4,
                            },
                          })
                        }
                        className="w-full px-2.5 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)] border border-[var(--earth-khaki)]"
                      >
                        <option value={2}>2 Kolom</option>
                        <option value={3}>3 Kolom</option>
                        <option value={4}>4 Kolom</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      saveLayoutSegment(
                        "productShowcase",
                        "Tata Letak Katalog Beranda",
                        {
                          productShowcase: draftLayout.productShowcase,
                        }
                      )
                    }
                    disabled={savingSegment === "productShowcase"}
                    className="btn-ssg w-full py-2.5 text-xs"
                  >
                    {savedSegment === "productShowcase" ? (
                      <>
                        <Check className="w-4 h-4" /> Pengaturan Katalog
                        Tersimpan!
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        {savingSegment === "productShowcase"
                          ? "Menyimpan..."
                          : "Simpan Segmen Katalog Beranda"}
                      </>
                    )}
                  </button>
                </div>

                {/* 1D. Announcement Bar */}
                <div className="coffee-panel p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] uppercase tracking-wider">
                      Pita Pengumuman Atas (Promo / Panen)
                    </h3>
                    <label className="flex items-center gap-2 text-xs text-[var(--earth-khaki)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draftLayout.announcement.enabled}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            announcement: {
                              ...draftLayout.announcement,
                              enabled: e.target.checked,
                            },
                          })
                        }
                        className="w-4 h-4 accent-[var(--earth-olive)] cursor-pointer"
                      />
                      Aktifkan
                    </label>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                      Teks Pengumuman
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Panen Raya Arabika Merapi telah tiba!"
                      value={draftLayout.announcement.text}
                      onChange={(e) =>
                        setDraftLayout({
                          ...draftLayout,
                          announcement: {
                            ...draftLayout.announcement,
                            text: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)] border border-[var(--earth-khaki)]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                        Label Link
                      </label>
                      <input
                        type="text"
                        placeholder="Lihat Katalog"
                        value={draftLayout.announcement.linkText || ""}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            announcement: {
                              ...draftLayout.announcement,
                              linkText: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)] border border-[var(--earth-khaki)]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                        URL Link
                      </label>
                      <input
                        type="text"
                        placeholder="/products"
                        value={draftLayout.announcement.linkHref || ""}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            announcement: {
                              ...draftLayout.announcement,
                              linkHref: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)] border border-[var(--earth-khaki)]"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      saveLayoutSegment("announcement", "Pita Pengumuman Atas", {
                        announcement: draftLayout.announcement,
                      })
                    }
                    disabled={savingSegment === "announcement"}
                    className="btn-ssg w-full py-2.5 text-xs"
                  >
                    {savedSegment === "announcement" ? (
                      <>
                        <Check className="w-4 h-4" /> Pita Pengumuman Tersimpan!
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        {savingSegment === "announcement"
                          ? "Menyimpan..."
                          : "Simpan Segmen Pita Pengumuman"}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* RIGHT COLUMN: Hero Slides, Intro Section, Split Banner & Footer */}
              <div className="lg:col-span-7 space-y-6">
                {/* 1E. Gaya Layout Hero & Slide Banner */}
                <div className="coffee-panel p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] uppercase tracking-wider">
                        Gaya Tampilan &amp; Foto Hero Banner
                      </h3>
                      <p className="text-xs text-[var(--earth-khaki)]">
                        Pilih model tampilan banner utama dan unggah foto
                        resolusi tinggi.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={draftLayout.hero.layoutStyle}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            hero: {
                              ...draftLayout.hero,
                              layoutStyle: e.target.value as
                                | "slideshow"
                                | "single_center"
                                | "split",
                            },
                          })
                        }
                        className="px-3.5 py-2 bg-[var(--earth-cream)] text-xs font-bold text-[var(--earth-umber)] border border-[var(--earth-khaki)]"
                      >
                        <option value="slideshow">
                          Slideshow Tab (Default)
                        </option>
                        <option value="single_center">
                          1 Banner Penuh Minimalis
                        </option>
                        <option value="split">
                          Split 2 Kolom (Teks Kiri, Foto Kanan)
                        </option>
                      </select>
                      <button
                        type="button"
                        onClick={addHeroSlide}
                        className="px-3 py-2 rounded-xl bg-[var(--earth-olive)] text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer shrink-0"
                        title="Tambah Slide Baru"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Slide
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(draftLayout.hero.slides || []).map((slide, sIdx) => (
                      <div
                        key={slide.id || sIdx}
                        className="p-4 rounded-xl bg-black/25 border border-[var(--earth-khaki)]/40 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--earth-khaki)]">
                            Slide #{slide.id} ({slide.tab})
                          </span>
                          {(draftLayout.hero.slides || []).length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeHeroSlide(sIdx)}
                              className="text-[10px] font-bold uppercase text-red-300 hover:text-red-200 flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" /> Hapus Slide
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                              Judul Besar
                            </label>
                            <input
                              type="text"
                              value={slide.title}
                              onChange={(e) => {
                                const next = [...draftLayout.hero.slides];
                                next[sIdx] = {
                                  ...next[sIdx],
                                  title: e.target.value,
                                };
                                setDraftLayout({
                                  ...draftLayout,
                                  hero: { ...draftLayout.hero, slides: next },
                                });
                              }}
                              className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                              Subjudul Atas
                            </label>
                            <input
                              type="text"
                              value={slide.subtitle}
                              onChange={(e) => {
                                const next = [...draftLayout.hero.slides];
                                next[sIdx] = {
                                  ...next[sIdx],
                                  subtitle: e.target.value,
                                };
                                setDraftLayout({
                                  ...draftLayout,
                                  hero: { ...draftLayout.hero, slides: next },
                                });
                              }}
                              className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                          <div>
                            <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                              Label Tab
                            </label>
                            <input
                              type="text"
                              value={slide.tab}
                              onChange={(e) => {
                                const next = [...draftLayout.hero.slides];
                                next[sIdx] = {
                                  ...next[sIdx],
                                  tab: e.target.value,
                                };
                                setDraftLayout({
                                  ...draftLayout,
                                  hero: { ...draftLayout.hero, slides: next },
                                });
                              }}
                              className="w-full px-2.5 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                              Teks Tombol
                            </label>
                            <input
                              type="text"
                              value={slide.ctaLabel}
                              onChange={(e) => {
                                const next = [...draftLayout.hero.slides];
                                next[sIdx] = {
                                  ...next[sIdx],
                                  ctaLabel: e.target.value,
                                };
                                setDraftLayout({
                                  ...draftLayout,
                                  hero: { ...draftLayout.hero, slides: next },
                                });
                              }}
                              className="w-full px-2.5 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                              Link Tombol
                            </label>
                            <input
                              type="text"
                              value={slide.ctaHref}
                              onChange={(e) => {
                                const next = [...draftLayout.hero.slides];
                                next[sIdx] = {
                                  ...next[sIdx],
                                  ctaHref: e.target.value,
                                };
                                setDraftLayout({
                                  ...draftLayout,
                                  hero: { ...draftLayout.hero, slides: next },
                                });
                              }}
                              className="w-full px-2.5 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                            />
                          </div>
                        </div>

                        {/* Image URL + File Upload + Save Slide Button */}
                        <div className="pt-1 space-y-1.5">
                          <span className="text-[10px] font-bold text-[var(--earth-khaki)]/90 block">
                            📁 Folder Supabase:{" "}
                            <code className="text-[var(--earth-cream)] bg-black/40 px-1.5 py-0.5 rounded">
                              images/01-hero-banner/slide-
                              {slide.id || String(sIdx + 1).padStart(2, "0")}
                            </code>
                          </span>
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                            <img
                              src={slide.image}
                              alt={slide.title}
                              className="w-14 h-10 rounded-lg object-cover border border-[var(--earth-khaki)] shrink-0"
                            />
                            <input
                              type="text"
                              value={slide.image}
                              onChange={(e) => {
                                const next = [...draftLayout.hero.slides];
                                next[sIdx] = {
                                  ...next[sIdx],
                                  image: e.target.value,
                                };
                                setDraftLayout({
                                  ...draftLayout,
                                  hero: { ...draftLayout.hero, slides: next },
                                });
                              }}
                              placeholder="URL Foto Banner"
                              className="flex-1 px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                            />
                            <label className="px-3 py-2 rounded-xl bg-[var(--earth-olive)] hover:opacity-90 text-white text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
                              <Upload className="w-3.5 h-3.5" />
                              {uploadingField === `hero-${sIdx}`
                                ? "Mengunggah..."
                                : "Pilih Foto"}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleFileUpload(
                                    e.target.files?.[0],
                                    `01-hero-banner/slide-${
                                      slide.id ||
                                      String(sIdx + 1).padStart(2, "0")
                                    }`,
                                    `hero-${sIdx}`,
                                    async (url) => {
                                      const currentHero =
                                        draftLayoutRef.current.hero;
                                      const next = [...currentHero.slides];
                                      next[sIdx] = {
                                        ...next[sIdx],
                                        image: url,
                                      };
                                      const nextHero = {
                                        ...currentHero,
                                        slides: next,
                                      };
                                      setDraftLayout({
                                        ...draftLayoutRef.current,
                                        hero: nextHero,
                                      });
                                      await saveLayoutSegment(
                                        `hero-slide-${sIdx}`,
                                        `Slide Hero #${slide.id}`,
                                        { hero: nextHero }
                                      );
                                    }
                                  )
                                }
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                saveLayoutSegment(
                                  `hero-slide-${sIdx}`,
                                  `Slide Hero #${slide.id}`,
                                  (cur) => ({ hero: cur.hero })
                                )
                              }
                              disabled={
                                savingSegment === `hero-slide-${sIdx}` ||
                                uploadingField === `hero-${sIdx}`
                              }
                              className="px-3 py-2 rounded-xl bg-[var(--earth-umber)] border-2 border-[var(--earth-khaki)] hover:bg-black/60 text-[var(--earth-cream)] text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                            >
                              {savedSegment === `hero-slide-${sIdx}` ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[var(--earth-olive)]" />
                                  Tersimpan
                                </>
                              ) : (
                                <>
                                  <Save className="w-3.5 h-3.5 text-[var(--earth-khaki)]" />
                                  {savingSegment === `hero-slide-${sIdx}`
                                    ? "..."
                                    : `Simpan Slide #${slide.id}`}
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      saveLayoutSegment("hero", "Hero Banner Utama", (cur) => ({
                        hero: cur.hero,
                      }))
                    }
                    disabled={
                      savingSegment === "hero" ||
                      Boolean(uploadingField?.startsWith("hero-"))
                    }
                    className="btn-ssg w-full py-2.5 text-xs"
                  >
                    {savedSegment === "hero" ? (
                      <>
                        <Check className="w-4 h-4" /> Segmen Hero Banner
                        Tersimpan!
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        {savingSegment === "hero"
                          ? "Menyimpan Hero Banner..."
                          : "Simpan Segmen Hero Banner"}
                      </>
                    )}
                  </button>
                </div>

                {/* 1F. Editor Seksi Intro & 3 Kartu Visual */}
                <div className="coffee-panel p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] uppercase tracking-wider">
                      Seksi Sambutan &amp; 3 Kartu Pintasan
                    </h3>
                    <label className="flex items-center gap-2 text-xs text-[var(--earth-khaki)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draftLayout.intro.showCards}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            intro: {
                              ...draftLayout.intro,
                              showCards: e.target.checked,
                            },
                          })
                        }
                        className="w-4 h-4 accent-[var(--earth-olive)]"
                      />
                      Tampilkan 3 Kartu Gambar
                    </label>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                        Sub-Badge Sambutan
                      </label>
                      <input
                        type="text"
                        value={draftLayout.intro.badge}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            intro: {
                              ...draftLayout.intro,
                              badge: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                        Judul Sambutan
                      </label>
                      <input
                        type="text"
                        value={draftLayout.intro.title}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            intro: {
                              ...draftLayout.intro,
                              title: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                        Paragraf Penjelasan
                      </label>
                      <textarea
                        rows={2}
                        value={draftLayout.intro.description}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            intro: {
                              ...draftLayout.intro,
                              description: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                    </div>

                    {/* 3 Kartu Pintasan di Bawah Intro */}
                    {draftLayout.intro.showCards && (
                      <div className="pt-2 space-y-3">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block">
                          3 Kartu Visual Pintasan:
                        </span>
                        {(draftLayout.intro.cards || []).map((card, cIdx) => (
                          <div
                            key={cIdx}
                            className="p-3 rounded-xl bg-black/20 border border-[var(--earth-khaki)]/30 space-y-2"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={card.title}
                                onChange={(e) => {
                                  const next = [...draftLayout.intro.cards];
                                  next[cIdx] = {
                                    ...next[cIdx],
                                    title: e.target.value,
                                  };
                                  setDraftLayout({
                                    ...draftLayout,
                                    intro: {
                                      ...draftLayout.intro,
                                      cards: next,
                                    },
                                  });
                                }}
                                placeholder="Judul Kartu"
                                className="px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                              />
                              <input
                                type="text"
                                value={card.subtitle}
                                onChange={(e) => {
                                  const next = [...draftLayout.intro.cards];
                                  next[cIdx] = {
                                    ...next[cIdx],
                                    subtitle: e.target.value,
                                  };
                                  setDraftLayout({
                                    ...draftLayout,
                                    intro: {
                                      ...draftLayout.intro,
                                      cards: next,
                                    },
                                  });
                                }}
                                placeholder="Subjudul"
                                className="px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                              />
                              <input
                                type="text"
                                value={card.href}
                                onChange={(e) => {
                                  const next = [...draftLayout.intro.cards];
                                  next[cIdx] = {
                                    ...next[cIdx],
                                    href: e.target.value,
                                  };
                                  setDraftLayout({
                                    ...draftLayout,
                                    intro: {
                                      ...draftLayout.intro,
                                      cards: next,
                                    },
                                  });
                                }}
                                placeholder="Link (/products)"
                                className="px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                              />
                            </div>
                            <span className="text-[10px] font-bold text-[var(--earth-khaki)]/90 block">
                              📁 Folder Supabase:{" "}
                              <code className="text-[var(--earth-cream)] bg-black/40 px-1.5 py-0.5 rounded">
                                images/02-sambutan-kartu/kartu-{cIdx + 1}
                              </code>
                            </span>
                            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                              <img
                                src={card.image}
                                alt={card.title}
                                className="w-12 h-9 rounded object-cover border border-[var(--earth-khaki)] shrink-0"
                              />
                              <input
                                type="text"
                                value={card.image}
                                onChange={(e) => {
                                  const next = [...draftLayout.intro.cards];
                                  next[cIdx] = {
                                    ...next[cIdx],
                                    image: e.target.value,
                                  };
                                  setDraftLayout({
                                    ...draftLayout,
                                    intro: {
                                      ...draftLayout.intro,
                                      cards: next,
                                    },
                                  });
                                }}
                                className="flex-1 px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                              />
                              <label className="px-2.5 py-1.5 rounded-lg bg-[var(--earth-olive)] text-white text-[10px] font-bold uppercase cursor-pointer shrink-0 flex items-center gap-1">
                                <Upload className="w-3 h-3" />
                                {uploadingField === `intro-card-${cIdx}`
                                  ? "..."
                                  : "Pilih Foto"}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleFileUpload(
                                      e.target.files?.[0],
                                      `02-sambutan-kartu/kartu-${cIdx + 1}`,
                                      `intro-card-${cIdx}`,
                                      async (url) => {
                                        const currentIntro =
                                          draftLayoutRef.current.intro;
                                        const next = [...currentIntro.cards];
                                        next[cIdx] = {
                                          ...next[cIdx],
                                          image: url,
                                        };
                                        const nextIntro = {
                                          ...currentIntro,
                                          cards: next,
                                        };
                                        setDraftLayout({
                                          ...draftLayoutRef.current,
                                          intro: nextIntro,
                                        });
                                        await saveLayoutSegment(
                                          `intro-card-save-${cIdx}`,
                                          `Kartu Pintasan #${cIdx + 1}`,
                                          { intro: nextIntro }
                                        );
                                      }
                                    )
                                  }
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  saveLayoutSegment(
                                    `intro-card-save-${cIdx}`,
                                    `Kartu Pintasan #${cIdx + 1}`,
                                    (cur) => ({ intro: cur.intro })
                                  )
                                }
                                disabled={
                                  savingSegment === `intro-card-save-${cIdx}` ||
                                  uploadingField === `intro-card-${cIdx}`
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-[var(--earth-umber)] border border-[var(--earth-khaki)] text-[var(--earth-cream)] text-[10px] font-extrabold uppercase cursor-pointer shrink-0 flex items-center gap-1"
                              >
                                {savedSegment === `intro-card-save-${cIdx}` ? (
                                  <>
                                    <Check className="w-3 h-3 text-[var(--earth-olive)]" />
                                    Tersimpan
                                  </>
                                ) : (
                                  <>
                                    <Save className="w-3 h-3 text-[var(--earth-khaki)]" />
                                    Simpan Foto
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        saveLayoutSegment(
                          "intro",
                          "Seksi Sambutan & 3 Kartu Pintasan",
                          (cur) => ({ intro: cur.intro })
                        )
                      }
                      disabled={
                        savingSegment === "intro" ||
                        Boolean(uploadingField?.startsWith("intro-card-"))
                      }
                      className="btn-ssg w-full py-2.5 text-xs mt-2"
                    >
                      {savedSegment === "intro" ? (
                        <>
                          <Check className="w-4 h-4" /> Seksi Sambutan &amp; 3
                          Kartu Tersimpan!
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          {savingSegment === "intro"
                            ? "Menyimpan..."
                            : "Simpan Segmen Sambutan & 3 Kartu"}
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* 1F-2. Editor Split Banner Cerita & Peta */}
                <div className="coffee-panel p-6 space-y-4">
                  <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] uppercase tracking-wider">
                    Banner 2 Kolom (Cerita &amp; Peta Kebun)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Kiri */}
                    <div className="p-3.5 rounded-xl bg-black/20 border border-[var(--earth-khaki)]/30 space-y-2.5">
                      <span className="text-[10px] font-extrabold uppercase text-[var(--earth-khaki)] block">
                        Banner Kiri
                      </span>
                      <input
                        type="text"
                        value={draftLayout.splitBanner.leftBadge}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            splitBanner: {
                              ...draftLayout.splitBanner,
                              leftBadge: e.target.value,
                            },
                          })
                        }
                        placeholder="Badge Kiri"
                        className="w-full px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                      <input
                        type="text"
                        value={draftLayout.splitBanner.leftTitle}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            splitBanner: {
                              ...draftLayout.splitBanner,
                              leftTitle: e.target.value,
                            },
                          })
                        }
                        placeholder="Judul Kiri"
                        className="w-full px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={draftLayout.splitBanner.leftCtaText || ""}
                          onChange={(e) =>
                            setDraftLayout({
                              ...draftLayout,
                              splitBanner: {
                                ...draftLayout.splitBanner,
                                leftCtaText: e.target.value,
                              },
                            })
                          }
                          placeholder="Teks Tombol"
                          className="w-full px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                        />
                        <input
                          type="text"
                          value={draftLayout.splitBanner.leftCtaHref || ""}
                          onChange={(e) =>
                            setDraftLayout({
                              ...draftLayout,
                              splitBanner: {
                                ...draftLayout.splitBanner,
                                leftCtaHref: e.target.value,
                              },
                            })
                          }
                          placeholder="Link (/cerita)"
                          className="w-full px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                        />
                      </div>
                      <input
                        type="text"
                        value={draftLayout.splitBanner.leftImage}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            splitBanner: {
                              ...draftLayout.splitBanner,
                              leftImage: e.target.value,
                            },
                          })
                        }
                        placeholder="URL Foto Kiri"
                        className="w-full px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                      <span className="text-[10px] font-bold text-[var(--earth-khaki)]/90 block">
                        📁 Folder Supabase:{" "}
                        <code className="text-[var(--earth-cream)] bg-black/40 px-1.5 py-0.5 rounded">
                          images/03-split-banner/banner-kiri
                        </code>
                      </span>
                      <div className="flex items-center gap-2">
                        <img
                          src={draftLayout.splitBanner.leftImage}
                          alt="Kiri"
                          className="w-12 h-9 rounded object-cover border border-[var(--earth-khaki)] shrink-0"
                        />
                        <label className="flex-1 py-1.5 px-2.5 rounded-lg bg-[var(--earth-olive)] text-white text-[10px] font-bold uppercase text-center cursor-pointer flex items-center justify-center gap-1">
                          <Upload className="w-3 h-3" />
                          {uploadingField === "split-left"
                            ? "Mengunggah..."
                            : "Pilih Foto Kiri"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(
                                e.target.files?.[0],
                                "03-split-banner/banner-kiri",
                                "split-left",
                                async (url) => {
                                  const nextSplit = {
                                    ...draftLayoutRef.current.splitBanner,
                                    leftImage: url,
                                  };
                                  setDraftLayout({
                                    ...draftLayoutRef.current,
                                    splitBanner: nextSplit,
                                  });
                                  await saveLayoutSegment(
                                    "split-left-save",
                                    "Foto & Banner Kiri",
                                    { splitBanner: nextSplit }
                                  );
                                }
                              )
                            }
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          saveLayoutSegment(
                            "split-left-save",
                            "Foto & Banner Kiri",
                            (cur) => ({ splitBanner: cur.splitBanner })
                          )
                        }
                        disabled={
                          savingSegment === "split-left-save" ||
                          uploadingField === "split-left"
                        }
                        className="w-full py-2 px-3 rounded-lg bg-[var(--earth-umber)] border border-[var(--earth-khaki)] text-[var(--earth-cream)] text-[10px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {savedSegment === "split-left-save" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[var(--earth-olive)]" />
                            Banner Kiri Tersimpan!
                          </>
                        ) : (
                          <>
                            <Save className="w-3.5 h-3.5 text-[var(--earth-khaki)]" />
                            Simpan Foto &amp; Banner Kiri
                          </>
                        )}
                      </button>
                    </div>

                    {/* Kanan */}
                    <div className="p-3.5 rounded-xl bg-black/20 border border-[var(--earth-khaki)]/30 space-y-2.5">
                      <span className="text-[10px] font-extrabold uppercase text-[var(--earth-khaki)] block">
                        Banner Kanan
                      </span>
                      <input
                        type="text"
                        value={draftLayout.splitBanner.rightBadge}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            splitBanner: {
                              ...draftLayout.splitBanner,
                              rightBadge: e.target.value,
                            },
                          })
                        }
                        placeholder="Badge Kanan"
                        className="w-full px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                      <input
                        type="text"
                        value={draftLayout.splitBanner.rightTitle}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            splitBanner: {
                              ...draftLayout.splitBanner,
                              rightTitle: e.target.value,
                            },
                          })
                        }
                        placeholder="Judul Kanan"
                        className="w-full px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={draftLayout.splitBanner.rightCtaText || ""}
                          onChange={(e) =>
                            setDraftLayout({
                              ...draftLayout,
                              splitBanner: {
                                ...draftLayout.splitBanner,
                                rightCtaText: e.target.value,
                              },
                            })
                          }
                          placeholder="Teks Tombol"
                          className="w-full px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                        />
                        <input
                          type="text"
                          value={draftLayout.splitBanner.rightCtaHref || ""}
                          onChange={(e) =>
                            setDraftLayout({
                              ...draftLayout,
                              splitBanner: {
                                ...draftLayout.splitBanner,
                                rightCtaHref: e.target.value,
                              },
                            })
                          }
                          placeholder="Link (/peta)"
                          className="w-full px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                        />
                      </div>
                      <input
                        type="text"
                        value={draftLayout.splitBanner.rightImage}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            splitBanner: {
                              ...draftLayout.splitBanner,
                              rightImage: e.target.value,
                            },
                          })
                        }
                        placeholder="URL Foto Kanan"
                        className="w-full px-2.5 py-1.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                      <span className="text-[10px] font-bold text-[var(--earth-khaki)]/90 block">
                        📁 Folder Supabase:{" "}
                        <code className="text-[var(--earth-cream)] bg-black/40 px-1.5 py-0.5 rounded">
                          images/03-split-banner/banner-kanan
                        </code>
                      </span>
                      <div className="flex items-center gap-2">
                        <img
                          src={draftLayout.splitBanner.rightImage}
                          alt="Kanan"
                          className="w-12 h-9 rounded object-cover border border-[var(--earth-khaki)] shrink-0"
                        />
                        <label className="flex-1 py-1.5 px-2.5 rounded-lg bg-[var(--earth-olive)] text-white text-[10px] font-bold uppercase text-center cursor-pointer flex items-center justify-center gap-1">
                          <Upload className="w-3 h-3" />
                          {uploadingField === "split-right"
                            ? "Mengunggah..."
                            : "Pilih Foto Kanan"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(
                                e.target.files?.[0],
                                "03-split-banner/banner-kanan",
                                "split-right",
                                async (url) => {
                                  const nextSplit = {
                                    ...draftLayoutRef.current.splitBanner,
                                    rightImage: url,
                                  };
                                  setDraftLayout({
                                    ...draftLayoutRef.current,
                                    splitBanner: nextSplit,
                                  });
                                  await saveLayoutSegment(
                                    "split-right-save",
                                    "Foto & Banner Kanan",
                                    { splitBanner: nextSplit }
                                  );
                                }
                              )
                            }
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          saveLayoutSegment(
                            "split-right-save",
                            "Foto & Banner Kanan",
                            (cur) => ({ splitBanner: cur.splitBanner })
                          )
                        }
                        disabled={
                          savingSegment === "split-right-save" ||
                          uploadingField === "split-right"
                        }
                        className="w-full py-2 px-3 rounded-lg bg-[var(--earth-umber)] border border-[var(--earth-khaki)] text-[var(--earth-cream)] text-[10px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {savedSegment === "split-right-save" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[var(--earth-olive)]" />
                            Banner Kanan Tersimpan!
                          </>
                        ) : (
                          <>
                            <Save className="w-3.5 h-3.5 text-[var(--earth-khaki)]" />
                            Simpan Foto &amp; Banner Kanan
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      saveLayoutSegment(
                        "splitBanner",
                        "Banner 2 Kolom (Cerita & Peta)",
                        (cur) => ({ splitBanner: cur.splitBanner })
                      )
                    }
                    disabled={
                      savingSegment === "splitBanner" ||
                      uploadingField === "split-left" ||
                      uploadingField === "split-right"
                    }
                    className="btn-ssg w-full py-2.5 text-xs"
                  >
                    {savedSegment === "splitBanner" ? (
                      <>
                        <Check className="w-4 h-4" /> Kedua Banner 2 Kolom
                        Tersimpan!
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        {savingSegment === "splitBanner"
                          ? "Menyimpan..."
                          : "Simpan Segmen Banner 2 Kolom"}
                      </>
                    )}
                  </button>
                </div>

                {/* 1G. Editor Header, Footer & Pesan WhatsApp Default */}
                <div className="coffee-panel p-6 space-y-4">
                  <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] uppercase tracking-wider">
                    Identitas Header, Logo, Footer &amp; Template WhatsApp
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                        Nama Brand di Header
                      </label>
                      <input
                        type="text"
                        value={draftLayout.header.brandTitle}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            header: {
                              ...draftLayout.header,
                              brandTitle: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                        Sub-Judul Brand
                      </label>
                      <input
                        type="text"
                        value={draftLayout.header.brandSubtitle}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            header: {
                              ...draftLayout.header,
                              brandSubtitle: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                    <label className="flex items-center gap-2 text-xs text-[var(--earth-khaki)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draftLayout.header.showWaButton !== false}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            header: {
                              ...draftLayout.header,
                              showWaButton: e.target.checked,
                            },
                          })
                        }
                        className="w-4 h-4 accent-[var(--earth-olive)]"
                      />
                      Tampilkan Tombol WA di Header
                    </label>
                    <div>
                      <input
                        type="text"
                        placeholder="Label Tombol WA (Order WA)"
                        value={draftLayout.header.waButtonText || ""}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            header: {
                              ...draftLayout.header,
                              waButtonText: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                    </div>
                  </div>

                  {/* Logo Upload + Tombol Simpan Logo & Header */}
                  <div className="p-3.5 rounded-xl bg-black/20 border border-[var(--earth-khaki)]/40 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block">
                        Logo Utama Website (Header &amp; Footer)
                      </span>
                      <span className="text-[10px] font-bold text-[var(--earth-khaki)]/90">
                        📁 Folder Supabase:{" "}
                        <code className="text-[var(--earth-cream)] bg-black/40 px-1.5 py-0.5 rounded">
                          images/04-header-logo/logo-utama
                        </code>
                      </span>
                    </div>
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                      <img
                        src={draftLayout.header.logoUrl || "/logo-kbh.jpg"}
                        alt="Logo"
                        className="w-11 h-11 rounded-full object-cover border border-[var(--earth-khaki)] shrink-0"
                      />
                      <input
                        type="text"
                        value={draftLayout.header.logoUrl}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            header: {
                              ...draftLayout.header,
                              logoUrl: e.target.value,
                            },
                          })
                        }
                        className="flex-1 px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                        placeholder="URL Logo Website"
                      />
                      <label className="px-3 py-2 rounded-xl bg-[var(--earth-olive)] text-white text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingField === "logo" ? "..." : "Pilih Logo"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e.target.files?.[0],
                              "04-header-logo/logo-utama",
                              "logo",
                              async (url) => {
                                const nextHeader = {
                                  ...draftLayoutRef.current.header,
                                  logoUrl: url,
                                };
                                setDraftLayout({
                                  ...draftLayoutRef.current,
                                  header: nextHeader,
                                });
                                await saveLayoutSegment(
                                  "header",
                                  "Logo & Header Website",
                                  { header: nextHeader }
                                );
                              }
                            )
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          saveLayoutSegment(
                            "header",
                            "Logo & Header Website",
                            (cur) => ({ header: cur.header })
                          )
                        }
                        disabled={
                          savingSegment === "header" ||
                          uploadingField === "logo"
                        }
                        className="px-3.5 py-2 rounded-xl bg-[var(--earth-umber)] border-2 border-[var(--earth-khaki)] text-[var(--earth-cream)] text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        {savedSegment === "header" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[var(--earth-olive)]" />
                            Logo Tersimpan!
                          </>
                        ) : (
                          <>
                            <Save className="w-3.5 h-3.5 text-[var(--earth-khaki)]" />
                            Simpan Logo &amp; Header
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                      Deskripsi Singkat di Footer
                    </label>
                    <textarea
                      rows={2}
                      value={draftLayout.footer.description}
                      onChange={(e) =>
                        setDraftLayout({
                          ...draftLayout,
                          footer: {
                            ...draftLayout.footer,
                            description: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                        Alamat Sekretariat (Footer)
                      </label>
                      <input
                        type="text"
                        value={draftLayout.footer.address}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            footer: {
                              ...draftLayout.footer,
                              address: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                        Email / Website Resmi (Footer)
                      </label>
                      <input
                        type="text"
                        value={draftLayout.footer.email}
                        onChange={(e) =>
                          setDraftLayout({
                            ...draftLayout,
                            footer: {
                              ...draftLayout.footer,
                              email: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                      Teks Hak Cipta (Copyright Footer)
                    </label>
                    <input
                      type="text"
                      value={draftLayout.footer.copyrightText}
                      onChange={(e) =>
                        setDraftLayout({
                          ...draftLayout,
                          footer: {
                            ...draftLayout.footer,
                            copyrightText: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                      Template Pesan Order WhatsApp Default
                    </label>
                    <textarea
                      rows={2}
                      value={draftLayout.whatsappDefaultMessage}
                      onChange={(e) =>
                        setDraftLayout({
                          ...draftLayout,
                          whatsappDefaultMessage: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                    />
                  </div>

                  {/* Pratinjau 6 Logo Kolaborasi Mitra & Kelembagaan */}
                  <div className="p-3.5 rounded-xl bg-black/20 border border-[var(--earth-khaki)]/30 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block">
                        🏛️ 6 Logo Kolaborasi Mitra &amp; Kelembagaan
                      </span>
                      <span className="text-[10px] text-[var(--earth-cream)]/70">
                        Aktif di Hero Beranda &amp; Footer Global
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
                      {(draftLayout.partnerLogos && draftLayout.partnerLogos.length > 0
                        ? draftLayout.partnerLogos
                        : PARTNER_LOGOS
                      ).map((p) => (
                        <div
                          key={p.id}
                          className="p-2 rounded-lg bg-black/30 border border-white/10 flex flex-col items-center justify-center text-center gap-1.5"
                        >
                          <img
                            src={p.src}
                            alt={p.name}
                            className="h-8 max-w-[80px] object-contain drop-shadow"
                          />
                          <span
                            className="text-[9px] font-bold text-[var(--earth-cream)] truncate w-full"
                            title={p.name}
                          >
                            {p.shortName}
                          </span>
                          <span
                            className="text-[8px] text-[var(--earth-khaki)]/80 truncate w-full"
                            title={p.role}
                          >
                            {p.role}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      saveLayoutSegment(
                        "footerAndWa",
                        "Identitas Header, Footer & Pesan WA",
                        {
                          header: draftLayout.header,
                          footer: draftLayout.footer,
                          whatsappDefaultMessage:
                            draftLayout.whatsappDefaultMessage,
                        }
                      )
                    }
                    disabled={savingSegment === "footerAndWa"}
                    className="btn-ssg w-full py-3"
                  >
                    {savedSegment === "footerAndWa" ? (
                      <>
                        <Check className="w-4 h-4" /> Header, Footer &amp; Pesan
                        WA Tersimpan!
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        {savingSegment === "footerAndWa"
                          ? "Menyimpan..."
                          : "Simpan Segmen Header, Footer & Pesan WA"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================
            TAB 2: KELOLA PRODUK KOPI (+ GALERI & PETANI MITRA)
            ============================================================= */}
        {activeTab === "produk" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleProductSubmit}
              className="lg:col-span-5 coffee-panel p-6 space-y-4"
            >
              <h2 className="font-heading font-extrabold text-base text-[var(--earth-cream)] uppercase tracking-wider flex items-center gap-2">
                <Plus className="w-5 h-5 text-[var(--earth-olive)]" />
                {editingProductId ? "Edit Produk Kopi" : "Tambah Produk Baru"}
              </h2>

              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                  Nama Produk
                </label>
                <input
                  type="text"
                  required
                  value={prodForm.nama}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, nama: e.target.value })
                  }
                  placeholder="Contoh: Kopi Arabika Merapi Balerante — Roast Bean"
                  className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-sm text-[var(--earth-umber)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    value={prodForm.harga}
                    onChange={(e) =>
                      setProdForm({
                        ...prodForm,
                        harga: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-sm text-[var(--earth-umber)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Kategori Produk
                  </label>
                  <select
                    value={prodForm.kategori}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, kategori: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-sm text-[var(--earth-umber)] focus:outline-none"
                  >
                    <option value="Roast Bean">
                      Roast Bean (Biji Sangrai / Bubuk)
                    </option>
                    <option value="Green Bean">
                      Green Bean (Beras Kopi Mentah)
                    </option>
                    <option value="Arabika">Arabika</option>
                    <option value="Robusta">Robusta</option>
                    <option value="Liberika">Liberika</option>
                    <option value="Bubuk Kopi">Bubuk Kopi Siap Seduh</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Roast Level
                  </label>
                  <select
                    value={prodForm.roast_level}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, roast_level: e.target.value })
                    }
                    className="w-full px-3 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  >
                    <option value="Light">Light</option>
                    <option value="Medium">Medium</option>
                    <option value="Medium-Dark">Medium-Dark</option>
                    <option value="Dark">Dark</option>
                    <option value="Mentah">Mentah (Green Bean)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Berat (g)
                  </label>
                  <input
                    type="number"
                    value={prodForm.berat}
                    onChange={(e) =>
                      setProdForm({
                        ...prodForm,
                        berat: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Stok (Pcs)
                  </label>
                  <input
                    type="number"
                    value={prodForm.stok}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, stok: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Daerah Asal (Origin)
                  </label>
                  <input
                    type="text"
                    value={prodForm.origin}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, origin: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Metode Proses
                  </label>
                  <input
                    type="text"
                    value={prodForm.processing}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, processing: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Rating (1-5)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={prodForm.rating}
                    onChange={(e) =>
                      setProdForm({
                        ...prodForm,
                        rating: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
              </div>

              {/* Foto Utama Produk + Tombol Simpan Foto Khusus */}
              <div className="p-3.5 rounded-xl bg-black/20 border border-[var(--earth-khaki)]/40 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block">
                    Segmen Foto Utama &amp; Galeri Produk
                  </label>
                  <span className="text-[10px] font-bold text-[var(--earth-khaki)]/90">
                    📁 Folder Supabase:{" "}
                    <code className="text-[var(--earth-cream)] bg-black/40 px-1.5 py-0.5 rounded">
                      images/05-produk-kopi/
                      {editingProductId
                        ? `produk-${editingProductId}`
                        : "foto-utama"}
                    </code>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <img
                    src={prodForm.fotoUrl}
                    alt="Preview"
                    className="w-14 h-14 rounded-xl object-cover border border-[var(--earth-khaki)] shrink-0"
                  />
                  <label className="flex-1 py-2.5 px-4 rounded-xl bg-[var(--earth-olive)] hover:opacity-90 text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    {uploadingField === "prod-foto"
                      ? "Mengunggah..."
                      : "Pilih Foto dari HP / Laptop"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(
                          e.target.files?.[0],
                          editingProductId
                            ? `05-produk-kopi/produk-${editingProductId}/utama`
                            : "05-produk-kopi/foto-utama",
                          "prod-foto",
                          async (url) => {
                            setProdForm((prev) => ({ ...prev, fotoUrl: url }));
                            if (editingProductId) {
                              const nextFotos = [
                                url,
                                ...prodForm.extraFotos.filter(Boolean),
                              ].filter(Boolean);
                              await updateProduct(editingProductId, {
                                foto: nextFotos,
                              });
                            }
                          }
                        )
                      }
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={prodForm.fotoUrl}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, fotoUrl: e.target.value })
                  }
                  placeholder="Atau tempel URL foto utama..."
                  className="w-full px-3 py-2 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                />

                {/* Galeri Foto Tambahan */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)]">
                      Galeri Foto Tambahan ({prodForm.extraFotos.length} foto)
                    </label>
                    <label className="px-2.5 py-1 rounded-lg bg-black/30 border border-[var(--earth-khaki)]/50 text-[10px] font-bold uppercase text-[var(--earth-cream)] cursor-pointer flex items-center gap-1 hover:bg-black/50">
                      <Plus className="w-3 h-3" />
                      {uploadingField === "prod-extra"
                        ? "Mengunggah..."
                        : "Tambah Foto Galeri"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(
                            e.target.files?.[0],
                            editingProductId
                              ? `05-produk-kopi/produk-${editingProductId}/galeri`
                              : "05-produk-kopi/galeri",
                            "prod-extra",
                            (url) => {
                              setProdForm((prev) => ({
                                ...prev,
                                extraFotos: [...prev.extraFotos, url],
                              }));
                            }
                          )
                        }
                      />
                    </label>
                  </div>
                  {prodForm.extraFotos.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {prodForm.extraFotos.map((imgUrl, idx) => (
                        <div key={idx} className="relative group">
                          <img
                            src={imgUrl}
                            alt={`Galeri ${idx + 2}`}
                            className="w-12 h-12 rounded-lg object-cover border border-[var(--earth-khaki)]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setProdForm({
                                ...prodForm,
                                extraFotos: prodForm.extraFotos.filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px] cursor-pointer"
                            title="Hapus foto ini"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {editingProductId && (
                  <button
                    type="button"
                    onClick={async () => {
                      const nextFotos = [
                        prodForm.fotoUrl,
                        ...prodForm.extraFotos.filter(Boolean),
                      ].filter(Boolean);
                      await updateProduct(editingProductId, {
                        foto: nextFotos,
                      });
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-[var(--earth-umber)] border-2 border-[var(--earth-khaki)] text-[var(--earth-cream)] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer hover:bg-black/60"
                  >
                    <Save className="w-3.5 h-3.5 text-[var(--earth-khaki)]" />
                    Simpan Segmen Foto Produk Ini Saja
                  </button>
                )}
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                  Deskripsi &amp; Karakter Rasa
                </label>
                <textarea
                  rows={3}
                  value={prodForm.deskripsi}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, deskripsi: e.target.value })
                  }
                  placeholder="Catatan rasa, ketinggian tanam, dan keunikan kopi..."
                  className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                />
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn-ssg flex-1">
                  <Check className="w-4 h-4" />
                  {editingProductId ? "Simpan Perubahan" : "Tambah Produk"}
                </button>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={() => setEditingProductId(null)}
                    className="px-4 py-3 rounded-xl border border-[var(--earth-khaki)] text-xs font-extrabold uppercase text-[var(--earth-cream)] cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            {/* Daftar Produk */}
            <div className="lg:col-span-7 space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className={`coffee-panel p-4 flex items-center justify-between gap-4 border-2 ${
                    editingProductId === p.id
                      ? "border-[var(--earth-olive)]"
                      : "border-[var(--earth-khaki)]/50"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={pendingCardPhotos[`prod-${p.id}`] || p.foto?.[0]}
                      alt={p.nama}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[var(--earth-khaki)]"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)]">
                        {p.kategori} &bull; {p.roast_level} &bull; Stok {p.stok}
                      </span>
                      <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] uppercase tracking-wider truncate">
                        {p.nama}
                      </h3>
                      <p className="text-xs font-extrabold text-[var(--earth-olive)]">
                        {formatRupiah(p.harga)} / {p.berat}g
                      </p>
                      {pendingCardPhotos[`prod-${p.id}`] && (
                        <span className="text-[10px] font-bold text-amber-300 block mt-0.5">
                          Foto baru dipilih — Klik &ldquo;Simpan Foto&rdquo;
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label
                      className="px-2.5 py-2 rounded-xl bg-[var(--earth-olive)] hover:opacity-90 border border-[var(--earth-khaki)] text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                      title="Pilih Foto Baru untuk Produk Ini"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingField === `card-prod-${p.id}`
                          ? "Upload..."
                          : "Pilih Foto"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(
                            e.target.files?.[0],
                            `05-produk-kopi/produk-${p.id}/utama`,
                            `card-prod-${p.id}`,
                            async (url) => {
                              setPendingCardPhotos((prev) => ({
                                ...prev,
                                [`prod-${p.id}`]: url,
                              }));
                              const nextFotos = [
                                url,
                                ...(p.foto && p.foto.length > 1
                                  ? p.foto.slice(1)
                                  : []),
                              ];
                              await updateProduct(p.id, { foto: nextFotos });
                              if (editingProductId === p.id) {
                                setProdForm((prev) => ({
                                  ...prev,
                                  fotoUrl: url,
                                }));
                              }
                            }
                          )
                        }
                      />
                    </label>
                    {pendingCardPhotos[`prod-${p.id}`] && (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            const url = pendingCardPhotos[`prod-${p.id}`];
                            if (!url) return;
                            const nextFotos = [
                              url,
                              ...(p.foto && p.foto.length > 1
                                ? p.foto.slice(1)
                                : []),
                            ];
                            await updateProduct(p.id, { foto: nextFotos });
                            if (editingProductId === p.id) {
                              setProdForm((prev) => ({
                                ...prev,
                                fotoUrl: url,
                              }));
                            }
                            setPendingCardPhotos((prev) => {
                              const copy = { ...prev };
                              delete copy[`prod-${p.id}`];
                              return copy;
                            });
                          }}
                          className="px-2.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 border border-white/40 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          title="Simpan Foto Produk Ini"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Simpan Foto</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingCardPhotos((prev) => {
                              const copy = { ...prev };
                              delete copy[`prod-${p.id}`];
                              return copy;
                            })
                          }
                          className="p-2 rounded-xl bg-black/40 border border-white/20 text-white text-[10px] cursor-pointer"
                          title="Batalkan Pilihan Foto"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <Link
                      href={`/products/${p.id}`}
                      className="p-2.5 rounded-xl bg-black/30 border border-[var(--earth-khaki)]/50 text-[var(--earth-cream)] hover:bg-black/50"
                      title="Lihat Halaman Produk"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => startEditProduct(p)}
                      className="p-2.5 rounded-xl bg-[var(--earth-olive)] border border-[var(--earth-khaki)] text-white cursor-pointer"
                      title="Edit Detail Produk"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            `Hapus produk "${p.nama}"?\n\nProduk akan hilang dari website dan tidak bisa dikembalikan.`
                          )
                        ) {
                          deleteProduct(p.id);
                        }
                      }}
                      className="p-2.5 rounded-xl bg-[var(--earth-taupe)] border border-[var(--earth-khaki)] text-white cursor-pointer"
                      title="Hapus Produk"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =============================================================
            TAB 3: KELOLA LOKASI KEBUN PETA BALERANTE
            ============================================================= */}
        {activeTab === "lokasi" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleLocationSubmit}
              className="lg:col-span-5 coffee-panel p-6 space-y-4"
            >
              <h2 className="font-heading font-extrabold text-base text-[var(--earth-cream)] uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[var(--earth-olive)]" />
                {editingLocationId
                  ? "Edit Titik Lokasi Kebun"
                  : "Tambah Titik Kebun Baru"}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Nama Blok / Kebun Kopi
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Lahan Kopi P1 - Suwandi"
                    value={locForm.nama_kebun}
                    onChange={(e) =>
                      setLocForm({ ...locForm, nama_kebun: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Nama Petani Pemilik
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Pak Suwandi"
                    value={locForm.petani_nama}
                    onChange={(e) =>
                      setLocForm({ ...locForm, petani_nama: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Latitude (Koordinat)
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={locForm.latitude}
                    onChange={(e) =>
                      setLocForm({
                        ...locForm,
                        latitude: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Longitude (Koordinat)
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={locForm.longitude}
                    onChange={(e) =>
                      setLocForm({
                        ...locForm,
                        longitude: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                    Desa
                  </label>
                  <input
                    type="text"
                    value={locForm.desa}
                    onChange={(e) =>
                      setLocForm({ ...locForm, desa: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                    Kecamatan
                  </label>
                  <input
                    type="text"
                    value={locForm.kecamatan}
                    onChange={(e) =>
                      setLocForm({ ...locForm, kecamatan: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                    Kabupaten
                  </label>
                  <input
                    type="text"
                    value={locForm.kabupaten}
                    onChange={(e) =>
                      setLocForm({ ...locForm, kabupaten: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                    Elevasi (mdpl)
                  </label>
                  <input
                    type="number"
                    value={locForm.elevasi}
                    onChange={(e) =>
                      setLocForm({
                        ...locForm,
                        elevasi: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                    Luas (Ha)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={locForm.luas_kebun}
                    onChange={(e) =>
                      setLocForm({
                        ...locForm,
                        luas_kebun: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                    Varietas
                  </label>
                  <select
                    value={locForm.jenis_kopi}
                    onChange={(e) =>
                      setLocForm({ ...locForm, jenis_kopi: e.target.value })
                    }
                    className="w-full px-2.5 py-2 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  >
                    <option value="Arabika Merapi">Arabika Merapi</option>
                    <option value="Arabika">Arabika</option>
                    <option value="Robusta">Robusta</option>
                    <option value="Arabika & Robusta">Arabika &amp; Robusta</option>
                    <option value="Liberika">Liberika</option>
                  </select>
                </div>
              </div>

              {/* Upload Foto Kebun + Tombol Simpan Foto Kebun */}
              <div className="p-3.5 rounded-xl bg-black/20 border border-[var(--earth-khaki)]/40 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block">
                    Segmen Foto Lahan / Kebun
                  </label>
                  <span className="text-[10px] font-bold text-[var(--earth-khaki)]/90">
                    📁 Folder Supabase:{" "}
                    <code className="text-[var(--earth-cream)] bg-black/40 px-1.5 py-0.5 rounded">
                      images/06-peta-kebun/
                      {editingLocationId
                        ? `kebun-${editingLocationId}`
                        : "foto-kebun"}
                    </code>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <img
                    src={locForm.foto}
                    alt="Preview Kebun"
                    className="w-14 h-12 rounded-xl object-cover border border-[var(--earth-khaki)] shrink-0"
                  />
                  <label className="flex-1 py-2.5 px-3 rounded-xl bg-[var(--earth-olive)] text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    {uploadingField === "loc-foto"
                      ? "Mengunggah..."
                      : "Pilih Foto Kebun"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(
                          e.target.files?.[0],
                          editingLocationId
                            ? `06-peta-kebun/kebun-${editingLocationId}`
                            : "06-peta-kebun/foto-kebun",
                          "loc-foto",
                          async (url) => {
                            setLocForm((prev) => ({ ...prev, foto: url }));
                            if (editingLocationId) {
                              await updateLocation(editingLocationId, {
                                foto: url,
                              });
                            }
                          }
                        )
                      }
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={locForm.foto}
                  onChange={(e) =>
                    setLocForm({ ...locForm, foto: e.target.value })
                  }
                  placeholder="Atau tempel URL foto kebun..."
                  className="w-full px-3 py-2 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                />
                {editingLocationId && (
                  <button
                    type="button"
                    onClick={async () => {
                      await updateLocation(editingLocationId, {
                        foto: locForm.foto,
                      });
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-[var(--earth-umber)] border-2 border-[var(--earth-khaki)] text-[var(--earth-cream)] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer hover:bg-black/60"
                  >
                    <Save className="w-3.5 h-3.5 text-[var(--earth-khaki)]" />
                    Simpan Segmen Foto Kebun Ini Saja
                  </button>
                )}
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                  Deskripsi Lahan Kebun
                </label>
                <textarea
                  rows={2}
                  value={locForm.deskripsi}
                  onChange={(e) =>
                    setLocForm({ ...locForm, deskripsi: e.target.value })
                  }
                  placeholder="Keterangan singkat kondisi tanah, naungan, dan karakter kebun..."
                  className="w-full px-3 py-2 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                />
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn-ssg flex-1">
                  <Check className="w-4 h-4" />
                  {editingLocationId ? "Simpan Perubahan" : "Simpan Titik Kebun"}
                </button>
                {editingLocationId && (
                  <button
                    type="button"
                    onClick={() => setEditingLocationId(null)}
                    className="px-4 py-2.5 rounded-xl border border-[var(--earth-khaki)] text-xs font-bold text-[var(--earth-cream)] cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {locations.map((l) => (
                <div
                  key={l.id}
                  className={`coffee-panel p-4 flex items-center justify-between gap-4 border-2 ${
                    editingLocationId === l.id
                      ? "border-[var(--earth-olive)]"
                      : "border-[var(--earth-khaki)]/50"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={pendingCardPhotos[`loc-${l.id}`] || l.foto}
                      alt={l.nama_kebun}
                      className="w-14 h-14 rounded-xl object-cover border border-[var(--earth-khaki)] shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] uppercase tracking-wider truncate">
                        {l.nama_kebun}
                      </h3>
                      <p className="text-xs text-[var(--earth-khaki)]">
                        {l.petani_nama || "Petani Mitra"} &bull; Desa {l.desa}{" "}
                        &bull;{" "}
                        <span className="text-[var(--earth-olive)] font-bold">
                          {l.elevasi} mdpl
                        </span>{" "}
                        &bull; {l.jenis_kopi}
                      </p>
                      <p className="text-[10px] text-[var(--earth-cream)]/60">
                        Koordinat: {l.latitude}, {l.longitude}
                      </p>
                      {pendingCardPhotos[`loc-${l.id}`] && (
                        <span className="text-[10px] font-bold text-amber-300 block mt-0.5">
                          Foto baru dipilih — Klik &ldquo;Simpan Foto&rdquo;
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label
                      className="px-2.5 py-2 rounded-xl bg-[var(--earth-olive)] hover:opacity-90 border border-[var(--earth-khaki)] text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                      title="Pilih Foto Baru untuk Kebun Ini"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingField === `card-loc-${l.id}`
                          ? "Upload..."
                          : "Pilih Foto"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(
                            e.target.files?.[0],
                            `06-peta-kebun/kebun-${l.id}`,
                            `card-loc-${l.id}`,
                            async (url) => {
                              setPendingCardPhotos((prev) => ({
                                ...prev,
                                [`loc-${l.id}`]: url,
                              }));
                              await updateLocation(l.id, { foto: url });
                              if (editingLocationId === l.id) {
                                setLocForm((prev) => ({ ...prev, foto: url }));
                              }
                            }
                          )
                        }
                      />
                    </label>
                    {pendingCardPhotos[`loc-${l.id}`] && (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            const url = pendingCardPhotos[`loc-${l.id}`];
                            if (!url) return;
                            await updateLocation(l.id, { foto: url });
                            if (editingLocationId === l.id) {
                              setLocForm((prev) => ({ ...prev, foto: url }));
                            }
                            setPendingCardPhotos((prev) => {
                              const copy = { ...prev };
                              delete copy[`loc-${l.id}`];
                              return copy;
                            });
                          }}
                          className="px-2.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 border border-white/40 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          title="Simpan Foto Kebun Ini"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Simpan Foto</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingCardPhotos((prev) => {
                              const copy = { ...prev };
                              delete copy[`loc-${l.id}`];
                              return copy;
                            })
                          }
                          className="p-2 rounded-xl bg-black/40 border border-white/20 text-white text-[10px] cursor-pointer"
                          title="Batalkan Pilihan Foto"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <Link
                      href={`/peta?kebun=${l.id}`}
                      className="p-2.5 rounded-xl bg-black/30 border border-[var(--earth-khaki)]/50 text-[var(--earth-cream)] hover:bg-black/50"
                      title="Buka Titik di Peta WebGIS"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => startEditLocation(l)}
                      className="p-2.5 rounded-xl bg-[var(--earth-olive)] border border-[var(--earth-khaki)] text-white cursor-pointer"
                      title="Edit Lokasi"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            "Hapus titik kebun ini dari peta?\n\nData lokasi tidak bisa dikembalikan."
                          )
                        ) {
                          deleteLocation(l.id);
                        }
                      }}
                      className="p-2.5 rounded-xl bg-[var(--earth-taupe)] border border-[var(--earth-khaki)] text-white cursor-pointer"
                      title="Hapus Lokasi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =============================================================
            TAB 4: KELOLA CERITA KOPI (+ UPLOAD FOTO)
            ============================================================= */}
        {activeTab === "cerita" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleStorySubmit}
              className="lg:col-span-5 coffee-panel p-6 space-y-4"
            >
              <h2 className="font-heading font-extrabold text-base text-[var(--earth-cream)] uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[var(--earth-olive)]" />
                {editingStoryId
                  ? "Edit Artikel Cerita Kopi"
                  : "Tulis Cerita Kopi Baru"}
              </h2>

              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                  Judul Cerita / Artikel
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Panen Ceri Merah di Lereng Merapi"
                  value={storyForm.judul}
                  onChange={(e) =>
                    setStoryForm({ ...storyForm, judul: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-sm text-[var(--earth-umber)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Kategori
                  </label>
                  <select
                    value={storyForm.kategori}
                    onChange={(e) =>
                      setStoryForm({ ...storyForm, kategori: e.target.value })
                    }
                    className="w-full px-3 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  >
                    <option value="Kisah Kelompok">Kisah Kelompok</option>
                    <option value="Asal Kopi">Asal Kopi</option>
                    <option value="Proses Panen">Proses Panen</option>
                    <option value="Edukasi Seduh">Edukasi Seduh</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Daerah Asal
                  </label>
                  <input
                    type="text"
                    value={storyForm.daerah_asal}
                    onChange={(e) =>
                      setStoryForm({
                        ...storyForm,
                        daerah_asal: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Varietas Terkait
                  </label>
                  <input
                    type="text"
                    value={storyForm.varietas}
                    onChange={(e) =>
                      setStoryForm({
                        ...storyForm,
                        varietas: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1">
                    Karakter Rasa
                  </label>
                  <input
                    type="text"
                    value={storyForm.karakter_rasa}
                    onChange={(e) =>
                      setStoryForm({
                        ...storyForm,
                        karakter_rasa: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                  />
                </div>
              </div>

              {/* Upload Thumbnail Cerita + Tombol Simpan Foto Sampul */}
              <div className="p-3.5 rounded-xl bg-black/20 border border-[var(--earth-khaki)]/40 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block">
                    Segmen Foto Sampul Cerita
                  </label>
                  <span className="text-[10px] font-bold text-[var(--earth-khaki)]/90">
                    📁 Folder Supabase:{" "}
                    <code className="text-[var(--earth-cream)] bg-black/40 px-1.5 py-0.5 rounded">
                      images/07-cerita-kopi/
                      {editingStoryId
                        ? `cerita-${editingStoryId}`
                        : "foto-sampul"}
                    </code>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <img
                    src={storyForm.thumbnail}
                    alt="Sampul"
                    className="w-16 h-12 rounded-xl object-cover border border-[var(--earth-khaki)] shrink-0"
                  />
                  <label className="flex-1 py-2.5 px-3 rounded-xl bg-[var(--earth-olive)] text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    {uploadingField === "story-foto"
                      ? "Mengunggah..."
                      : "Pilih Foto Sampul"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(
                          e.target.files?.[0],
                          editingStoryId
                            ? `07-cerita-kopi/cerita-${editingStoryId}`
                            : "07-cerita-kopi/foto-sampul",
                          "story-foto",
                          async (url) => {
                            setStoryForm((prev) => ({
                              ...prev,
                              thumbnail: url,
                            }));
                            if (editingStoryId) {
                              await updateStory(editingStoryId, {
                                thumbnail: url,
                              });
                            }
                          }
                        )
                      }
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={storyForm.thumbnail}
                  onChange={(e) =>
                    setStoryForm({ ...storyForm, thumbnail: e.target.value })
                  }
                  placeholder="Atau tempel URL foto sampul cerita..."
                  className="w-full px-3 py-2 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-xs text-[var(--earth-umber)]"
                />
                {editingStoryId && (
                  <button
                    type="button"
                    onClick={async () => {
                      await updateStory(editingStoryId, {
                        thumbnail: storyForm.thumbnail,
                      });
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-[var(--earth-umber)] border-2 border-[var(--earth-khaki)] text-[var(--earth-cream)] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer hover:bg-black/60"
                  >
                    <Save className="w-3.5 h-3.5 text-[var(--earth-khaki)]" />
                    Simpan Segmen Foto Sampul Ini Saja
                  </button>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block">
                    Isi Cerita Lengkap
                  </label>
                  <span className="text-[10px] text-[var(--earth-khaki)]/80">
                    Tekan Enter untuk membuat paragraf baru yang rapi
                  </span>
                </div>
                <textarea
                  rows={7}
                  required
                  placeholder="Tuliskan kisah petani, proses pascapanen, atau berita kegiatan kelompok tani... (Gunakan Enter untuk memisahkan antar paragraf)"
                  value={storyForm.konten}
                  onChange={(e) =>
                    setStoryForm({ ...storyForm, konten: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-sm text-[var(--earth-umber)] leading-relaxed"
                />
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn-ssg flex-1">
                  <Check className="w-4 h-4" />
                  {editingStoryId ? "Simpan Perubahan" : "Publikasikan Cerita"}
                </button>
                {editingStoryId && (
                  <button
                    type="button"
                    onClick={() => setEditingStoryId(null)}
                    className="px-4 py-2.5 rounded-xl border border-[var(--earth-khaki)] text-xs font-bold text-[var(--earth-cream)] cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {stories.map((s) => (
                <div
                  key={s.id}
                  className={`coffee-panel p-4 flex items-center justify-between gap-4 border-2 ${
                    editingStoryId === s.id
                      ? "border-[var(--earth-olive)]"
                      : "border-[var(--earth-khaki)]/50"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={pendingCardPhotos[`story-${s.id}`] || s.thumbnail}
                      alt={s.judul}
                      className="w-16 h-14 rounded-xl object-cover border border-[var(--earth-khaki)] shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-extrabold text-[var(--earth-khaki)] uppercase tracking-wider">
                        {s.kategori} &bull; {s.daerah_asal}
                      </span>
                      <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] uppercase tracking-wider truncate">
                        {s.judul}
                      </h3>
                      <p className="text-xs text-[var(--earth-cream)]/75 line-clamp-1">
                        {s.konten}
                      </p>
                      {pendingCardPhotos[`story-${s.id}`] && (
                        <span className="text-[10px] font-bold text-amber-300 block mt-0.5">
                          Foto baru dipilih — Klik &ldquo;Simpan Foto&rdquo;
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label
                      className="px-2.5 py-2 rounded-xl bg-[var(--earth-olive)] hover:opacity-90 border border-[var(--earth-khaki)] text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                      title="Pilih Foto Sampul Baru untuk Cerita Ini"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingField === `card-story-${s.id}`
                          ? "Upload..."
                          : "Pilih Foto"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(
                            e.target.files?.[0],
                            `07-cerita-kopi/cerita-${s.id}`,
                            `card-story-${s.id}`,
                            async (url) => {
                              setPendingCardPhotos((prev) => ({
                                ...prev,
                                [`story-${s.id}`]: url,
                              }));
                              await updateStory(s.id, { thumbnail: url });
                              if (editingStoryId === s.id) {
                                setStoryForm((prev) => ({
                                  ...prev,
                                  thumbnail: url,
                                }));
                              }
                            }
                          )
                        }
                      />
                    </label>
                    {pendingCardPhotos[`story-${s.id}`] && (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            const url = pendingCardPhotos[`story-${s.id}`];
                            if (!url) return;
                            await updateStory(s.id, { thumbnail: url });
                            if (editingStoryId === s.id) {
                              setStoryForm((prev) => ({
                                ...prev,
                                thumbnail: url,
                              }));
                            }
                            setPendingCardPhotos((prev) => {
                              const copy = { ...prev };
                              delete copy[`story-${s.id}`];
                              return copy;
                            });
                          }}
                          className="px-2.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 border border-white/40 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          title="Simpan Foto Sampul Cerita Ini"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Simpan Foto</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingCardPhotos((prev) => {
                              const copy = { ...prev };
                              delete copy[`story-${s.id}`];
                              return copy;
                            })
                          }
                          className="p-2 rounded-xl bg-black/40 border border-white/20 text-white text-[10px] cursor-pointer"
                          title="Batalkan Pilihan Foto"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => startEditStory(s)}
                      className="p-2.5 rounded-xl bg-[var(--earth-olive)] border border-[var(--earth-khaki)] text-white cursor-pointer"
                      title="Edit Cerita"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            `Hapus cerita "${s.judul}"?\n\nTulisan tidak bisa dikembalikan.`
                          )
                        ) {
                          deleteStory(s.id);
                        }
                      }}
                      className="p-2.5 rounded-xl bg-[var(--earth-taupe)] border border-[var(--earth-khaki)] text-white cursor-pointer"
                      title="Hapus Cerita"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =============================================================
            TAB 6: KONTAK WA ADMIN & KEAMANAN SANDI
            ============================================================= */}
        {activeTab === "pengaturan" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Kolom Kiri: Kelola Nomor WhatsApp Admin Penjualan */}
            <div className="lg:col-span-7 space-y-6">
              <form
                onSubmit={handleSellerSubmit}
                className="coffee-panel p-6 space-y-4"
              >
                <h2 className="font-heading font-extrabold text-base text-[var(--earth-cream)] uppercase tracking-wider flex items-center gap-2">
                  <Phone className="w-5 h-5 text-[var(--earth-olive)]" />
                  {editingSellerId
                    ? "Edit Kontak WhatsApp Admin"
                    : "Tambah Kontak WhatsApp Admin"}
                </h2>
                <p className="text-xs text-[var(--earth-khaki)]">
                  Kontak urutan pertama otomatis menjadi nomor tujuan utama saat
                  pembeli menekan tombol Order WhatsApp di seluruh website.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                      Nama Admin / Pengurus
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Mas Budi (Admin Kopi)"
                      value={sellerForm.nama}
                      onChange={(e) =>
                        setSellerForm({ ...sellerForm, nama: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                      Nomor WhatsApp (Awali 628...)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="6281227009988"
                      value={sellerForm.whatsapp}
                      onChange={(e) =>
                        setSellerForm({
                          ...sellerForm,
                          whatsapp: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                      Jabatan / Peran
                    </label>
                    <input
                      type="text"
                      value={sellerForm.role}
                      onChange={(e) =>
                        setSellerForm({
                          ...sellerForm,
                          role: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                      Lokasi / Area
                    </label>
                    <input
                      type="text"
                      value={sellerForm.area}
                      onChange={(e) =>
                        setSellerForm({ ...sellerForm, area: e.target.value })
                      }
                      className="w-full px-3 py-2.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                      Jam Operasional
                    </label>
                    <input
                      type="text"
                      value={sellerForm.jam_operasional}
                      onChange={(e) =>
                        setSellerForm({
                          ...sellerForm,
                          jam_operasional: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                    />
                  </div>
                </div>

                {/* Upload Foto Profil Kontak WA */}
                <div className="p-3.5 rounded-xl bg-black/20 border border-[var(--earth-khaki)]/40 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block">
                      Segmen Foto Profil Admin WhatsApp
                    </label>
                    <span className="text-[10px] font-bold text-[var(--earth-khaki)]/90">
                      📁 Folder Supabase:{" "}
                      <code className="text-[var(--earth-cream)] bg-black/40 px-1.5 py-0.5 rounded">
                        images/08-kontak-wa/
                        {editingSellerId
                          ? `admin-${editingSellerId}`
                          : "foto-profil"}
                      </code>
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src={sellerForm.foto || "/logo-kbh.jpg"}
                      alt="Foto Admin WA"
                      className="w-12 h-12 rounded-full object-cover border border-[var(--earth-khaki)] shrink-0"
                    />
                    <input
                      type="text"
                      value={sellerForm.foto}
                      onChange={(e) =>
                        setSellerForm({ ...sellerForm, foto: e.target.value })
                      }
                      placeholder="URL Foto Admin WA"
                      className="flex-1 px-3 py-2 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                    />
                    <label className="px-3 py-2 rounded-xl bg-[var(--earth-olive)] text-white text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingField === "seller-foto"
                        ? "..."
                        : "Pilih Foto"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(
                            e.target.files?.[0],
                            editingSellerId
                              ? `08-kontak-wa/admin-${editingSellerId}`
                              : "08-kontak-wa/foto-profil",
                            "seller-foto",
                            async (url) => {
                              setSellerForm((prev) => ({
                                ...prev,
                                foto: url,
                              }));
                              if (editingSellerId) {
                                await updateSeller(editingSellerId, {
                                  foto: url,
                                });
                              }
                            }
                          )
                        }
                      />
                    </label>
                  </div>
                  {editingSellerId && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateSeller(editingSellerId, {
                          foto: sellerForm.foto,
                        });
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-[var(--earth-umber)] border-2 border-[var(--earth-khaki)] text-[var(--earth-cream)] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer hover:bg-black/60"
                    >
                      <Save className="w-3.5 h-3.5 text-[var(--earth-khaki)]" />
                      Simpan Segmen Foto Admin WA Ini Saja
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <button type="submit" className="btn-ssg flex-1">
                    <Check className="w-4 h-4" />
                    {editingSellerId
                      ? "Simpan Kontak WA"
                      : "Tambah Kontak WA"}
                  </button>
                  {editingSellerId && (
                    <button
                      type="button"
                      onClick={() => setEditingSellerId(null)}
                      className="px-4 py-2.5 rounded-xl border border-[var(--earth-khaki)] text-xs font-bold text-[var(--earth-cream)] cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              {/* Daftar Kontak WA */}
              <div className="space-y-3">
                {sellers.map((s, idx) => (
                  <div
                    key={s.id}
                    className={`coffee-panel p-4 flex items-center justify-between gap-4 border-2 ${
                      editingSellerId === s.id
                        ? "border-[var(--earth-olive)]"
                        : "border-[var(--earth-khaki)]/50"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={
                          pendingCardPhotos[`seller-${s.id}`] ||
                          s.foto ||
                          "/logo-kbh.jpg"
                        }
                        alt={s.nama}
                        className="w-12 h-12 rounded-full object-cover border border-[var(--earth-khaki)] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-heading font-extrabold text-sm text-[var(--earth-cream)] truncate">
                            {s.nama}
                          </h3>
                          {idx === 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-[var(--earth-olive)] text-white text-[9px] font-extrabold uppercase">
                              Kontak Utama
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--earth-khaki)] truncate">
                          +{s.whatsapp} &bull; {s.role}
                        </p>
                        <p className="text-[10px] text-[var(--earth-cream)]/70 truncate">
                          {s.area} &bull; {s.jam_operasional}
                        </p>
                        {pendingCardPhotos[`seller-${s.id}`] && (
                          <span className="text-[10px] font-bold text-amber-300 block mt-0.5">
                            Foto baru dipilih — Klik &ldquo;Simpan Foto&rdquo;
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <label
                        className="px-2.5 py-2 rounded-xl bg-[var(--earth-olive)] hover:opacity-90 border border-[var(--earth-khaki)] text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                        title="Pilih Foto Baru untuk Admin WA Ini"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingField === `card-seller-${s.id}`
                            ? "..."
                            : "Pilih Foto"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e.target.files?.[0],
                              `08-kontak-wa/admin-${s.id}`,
                              `card-seller-${s.id}`,
                              async (url) => {
                                setPendingCardPhotos((prev) => ({
                                  ...prev,
                                  [`seller-${s.id}`]: url,
                                }));
                                await updateSeller(s.id, { foto: url });
                                if (editingSellerId === s.id) {
                                  setSellerForm((prev) => ({
                                    ...prev,
                                    foto: url,
                                  }));
                                }
                              }
                            )
                          }
                        />
                      </label>
                      {pendingCardPhotos[`seller-${s.id}`] && (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              const url = pendingCardPhotos[`seller-${s.id}`];
                              if (!url) return;
                              await updateSeller(s.id, { foto: url });
                              if (editingSellerId === s.id) {
                                setSellerForm((prev) => ({
                                  ...prev,
                                  foto: url,
                                }));
                              }
                              setPendingCardPhotos((prev) => {
                                const copy = { ...prev };
                                delete copy[`seller-${s.id}`];
                                return copy;
                              });
                            }}
                            className="px-2.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 border border-white/40 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                            title="Simpan Foto Admin WA Ini"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>Simpan Foto</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingCardPhotos((prev) => {
                                const copy = { ...prev };
                                delete copy[`seller-${s.id}`];
                                return copy;
                              })
                            }
                            className="p-2 rounded-xl bg-black/40 border border-white/20 text-white text-[10px] cursor-pointer"
                            title="Batalkan Pilihan Foto"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      {idx !== 0 && (
                        <button
                          onClick={() => setPrimarySeller(s.id)}
                          className="px-2.5 py-2 rounded-xl bg-black/30 hover:bg-black/50 border border-[var(--earth-khaki)]/50 text-[10px] font-extrabold uppercase text-[var(--earth-khaki)] cursor-pointer flex items-center gap-1"
                          title="Jadikan Kontak Utama"
                        >
                          <Star className="w-3 h-3" /> Utama
                        </button>
                      )}
                      <button
                        onClick={() => startEditSeller(s)}
                        className="p-2.5 rounded-xl bg-[var(--earth-olive)] text-white cursor-pointer"
                        title="Edit Kontak WA"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {sellers.length > 1 && (
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                `Hapus kontak WhatsApp "${s.nama}"?\n\nPembeli tidak akan bisa menghubungi nomor ini lagi dari website.`
                              )
                            ) {
                              deleteSeller(s.id);
                            }
                          }}
                          className="p-2.5 rounded-xl bg-[var(--earth-taupe)] text-white cursor-pointer"
                          title="Hapus Kontak WA"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Kolom Kanan: Ubah Email & Kata Sandi Admin */}
            <form
              onSubmit={handleCredSubmit}
              className="lg:col-span-5 coffee-panel p-6 space-y-4 border-2 border-[var(--earth-khaki)]"
            >
              <h2 className="font-heading font-extrabold text-base text-[var(--earth-cream)] uppercase tracking-wider flex items-center gap-2">
                <Lock className="w-5 h-5 text-[var(--earth-olive)]" />
                Keamanan Akun Admin
              </h2>
              <p className="text-xs text-[var(--earth-khaki)]">
                Perbarui email dan kata sandi login pengurus agar akses panel
                admin tetap aman.
              </p>

              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                  Nama Pengurus
                </label>
                <input
                  type="text"
                  required
                  value={credForm.newNama}
                  onChange={(e) =>
                    setCredForm({ ...credForm, newNama: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                  Email Login Admin Baru
                </label>
                <input
                  type="email"
                  required
                  value={credForm.newEmail}
                  onChange={(e) =>
                    setCredForm({ ...credForm, newEmail: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                  Kata Sandi Saat Ini (Wajib untuk Konfirmasi)
                </label>
                <input
                  type="password"
                  required
                  value={credForm.currentPassword}
                  onChange={(e) =>
                    setCredForm({
                      ...credForm,
                      currentPassword: e.target.value,
                    })
                  }
                  placeholder="Masukkan sandi saat ini"
                  className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--earth-khaki)] block mb-1">
                  Kata Sandi Baru
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={credForm.newPassword}
                  onChange={(e) =>
                    setCredForm({ ...credForm, newPassword: e.target.value })
                  }
                  placeholder="Minimal 6 karakter"
                  className="w-full px-3.5 py-2.5 bg-[var(--earth-cream)] text-xs text-[var(--earth-umber)]"
                />
              </div>

              <button type="submit" className="btn-ssg w-full py-3">
                <Save className="w-4 h-4" />
                Simpan Email &amp; Sandi Baru
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
