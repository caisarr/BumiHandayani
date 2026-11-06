"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  Product,
  Farmer,
  LocationItem,
  StoryItem,
  Seller,
  UserProfile,
  SiteLayoutConfig,
  DEFAULT_PRODUCTS,
  DEFAULT_FARMERS,
  DEFAULT_LOCATIONS,
  DEFAULT_STORIES,
  DEFAULT_SELLERS,
  DEFAULT_SITE_SETTINGS,
} from "./coffeeData";
import { api } from "./axios";
import { supabase } from "./supabase";
import { toast } from "sonner";

interface AppStoreContextType {
  products: Product[];
  farmers: Farmer[];
  locations: LocationItem[];
  stories: StoryItem[];
  sellers: Seller[];
  siteSettings: SiteLayoutConfig;
  favorites: string[];
  visitedIds: string[];
  user: UserProfile | null;
  whatsappModalOpen: boolean;
  whatsappMessage: string;
  setWhatsappModalOpen: (open: boolean) => void;
  openWhatsApp: (customMessage?: string) => void;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  recordVisit: (productId: string) => void;
  // Auth
  login: (email: string, role?: "customer" | "admin", nama?: string) => void;
  loginAdmin: (email: string, password: string) => Promise<boolean>;
  changeAdminCredentials: (
    currentPassword: string,
    newEmail: string,
    newPassword: string,
    newNama?: string
  ) => Promise<boolean>;
  logout: () => void;
  updateUser: (updated: Partial<UserProfile>) => void;
  // Image Upload
  uploadImage: (file: File, folder?: string) => Promise<string | null>;
  // Layout & Site Settings
  updateSiteSettings: (
    nextSettings: SiteLayoutConfig,
    segmentLabel?: string
  ) => Promise<void>;
  resetSiteSettings: () => Promise<void>;
  previewThemePreset: (preset: SiteLayoutConfig["themePreset"]) => void;
  // Admin CRUD
  addProduct: (p: Omit<Product, "id">) => Promise<void>;
  updateProduct: (id: string, p: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addFarmer: (f: Omit<Farmer, "id">) => Promise<void>;
  updateFarmer: (id: string, f: Partial<Farmer>) => Promise<void>;
  deleteFarmer: (id: string) => Promise<void>;
  addLocation: (l: Omit<LocationItem, "id">) => Promise<void>;
  updateLocation: (id: string, l: Partial<LocationItem>) => Promise<void>;
  deleteLocation: (id: string) => Promise<void>;
  addStory: (s: Omit<StoryItem, "id">) => Promise<void>;
  updateStory: (id: string, s: Partial<StoryItem>) => Promise<void>;
  deleteStory: (id: string) => Promise<void>;
  addSeller: (s: Omit<Seller, "id">) => Promise<void>;
  updateSeller: (id: string, s: Partial<Seller>) => Promise<void>;
  deleteSeller: (id: string) => Promise<void>;
  setPrimarySeller: (id: string) => Promise<void>;
}

const AppStoreContext = createContext<AppStoreContextType | undefined>(
  undefined
);

const THEME_PALETTES: Record<
  SiteLayoutConfig["themePreset"],
  {
    olive: string;
    khaki: string;
    taupe: string;
    umber: string;
    cream: string;
  }
> = {
  merapi_olive: {
    olive: "#8E9C57",
    khaki: "#B4AD78",
    taupe: "#AC8B82",
    umber: "#564C3E",
    cream: "#F6F4EC",
  },
  espresso_classic: {
    olive: "#9C7A44",
    khaki: "#C8B28B",
    taupe: "#8C6D58",
    umber: "#2E241D",
    cream: "#F7F4EF",
  },
  terracotta_senja: {
    olive: "#B56345",
    khaki: "#C9A97E",
    taupe: "#7A8B68",
    umber: "#47362D",
    cream: "#F8F3ED",
  },
};

function safeSetLocalStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`LocalStorage quota warning for ${key}:`, err);
  }
}

function applyThemeToDOM(preset: SiteLayoutConfig["themePreset"]) {
  if (typeof document === "undefined") return;
  const palette = THEME_PALETTES[preset] || THEME_PALETTES.merapi_olive;
  const root = document.documentElement;
  root.style.setProperty("--earth-olive", palette.olive);
  root.style.setProperty("--earth-khaki", palette.khaki);
  root.style.setProperty("--earth-taupe", palette.taupe);
  root.style.setProperty("--earth-umber", palette.umber);
  root.style.setProperty("--earth-cream", palette.cream);
}

async function compressImageToDataUrl(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result !== "string") {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const MAX_DIM = 1400;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === "image/png";
        const compressed = canvas.toDataURL(
          isPng ? "image/png" : "image/jpeg",
          isPng ? undefined : 0.82
        );
        resolve(compressed);
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

async function persistCmsPayload(payload: Record<string, unknown>) {
  const updatedAt = Date.now();
  safeSetLocalStorage("kbh_cms_updated_at", String(updatedAt));
  try {
    await fetch("/api/cms-data", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, updatedAt }),
    });
  } catch {
    // fallback localStorage tetap tersimpan
  }
}

export function mergeSiteSettings(
  saved: Partial<SiteLayoutConfig> | null | undefined
): SiteLayoutConfig {
  if (!saved || typeof saved !== "object") return DEFAULT_SITE_SETTINGS;

  const rawSections =
    Array.isArray(saved.homeSections) && saved.homeSections.length > 0
      ? [...saved.homeSections]
      : [...DEFAULT_SITE_SETTINGS.homeSections];

  // Pastikan seluruh seksi default (termasuk 'stories') tetap ada
  const mergedSections = [...rawSections];
  DEFAULT_SITE_SETTINGS.homeSections.forEach((defSec) => {
    if (!mergedSections.some((s) => s.id === defSec.id)) {
      mergedSections.push(defSec);
    }
  });

  return {
    ...DEFAULT_SITE_SETTINGS,
    ...saved,
    announcement: {
      ...DEFAULT_SITE_SETTINGS.announcement,
      ...(saved.announcement || {}),
    },
    header: {
      ...DEFAULT_SITE_SETTINGS.header,
      ...(saved.header || {}),
    },
    homeSections: mergedSections,
    hero: {
      ...DEFAULT_SITE_SETTINGS.hero,
      ...(saved.hero || {}),
      slides:
        Array.isArray(saved.hero?.slides) && saved.hero.slides.length > 0
          ? saved.hero.slides
          : DEFAULT_SITE_SETTINGS.hero.slides,
    },
    intro: {
      ...DEFAULT_SITE_SETTINGS.intro,
      ...(saved.intro || {}),
      cards:
        Array.isArray(saved.intro?.cards) && saved.intro.cards.length > 0
          ? saved.intro.cards
          : DEFAULT_SITE_SETTINGS.intro.cards,
    },
    productShowcase: {
      ...DEFAULT_SITE_SETTINGS.productShowcase,
      ...(saved.productShowcase || {}),
    },
    splitBanner: {
      ...DEFAULT_SITE_SETTINGS.splitBanner,
      ...(saved.splitBanner || {}),
    },
    footer: {
      ...DEFAULT_SITE_SETTINGS.footer,
      ...(saved.footer || {}),
    },
  };
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [farmers, setFarmers] = useState<Farmer[]>(DEFAULT_FARMERS);
  const [locations, setLocations] = useState<LocationItem[]>(DEFAULT_LOCATIONS);
  const [stories, setStories] = useState<StoryItem[]>(DEFAULT_STORIES);
  const [sellers, setSellers] = useState<Seller[]>(DEFAULT_SELLERS);
  const [siteSettings, setSiteSettings] = useState<SiteLayoutConfig>(
    DEFAULT_SITE_SETTINGS
  );

  const [favorites, setFavorites] = useState<string[]>([]);
  const [visitedIds, setVisitedIds] = useState<string[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);

  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [whatsappMessage, setWhatsappMessage] = useState(
    DEFAULT_SITE_SETTINGS.whatsappDefaultMessage
  );

  // Apply theme palette CSS variables whenever themePreset changes
  useEffect(() => {
    applyThemeToDOM(siteSettings.themePreset);
  }, [siteSettings.themePreset]);

  const previewThemePreset = (preset: SiteLayoutConfig["themePreset"]) => {
    applyThemeToDOM(preset);
  };

  // Load persisted client state + sync from /api/cms-data & /api/site-settings
  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem("kbh_favorites");
      if (savedFavs) setFavorites(JSON.parse(savedFavs));

      const savedVisits = localStorage.getItem("kbh_visited");
      if (savedVisits) setVisitedIds(JSON.parse(savedVisits));

      // Hapus sesi lama di localStorage jika ada agar tidak persisten
      localStorage.removeItem("kbh_user");
      localStorage.removeItem("kbh_token");

      // Sesi login hanya disimpan di sessionStorage
      const savedUser = sessionStorage.getItem("kbh_user");
      if (savedUser) setUser(JSON.parse(savedUser));

      const savedProducts = localStorage.getItem("kbh_products");
      if (savedProducts) {
        const parsedP = JSON.parse(savedProducts);
        // Hanya migrasi jika masih terdeteksi data placeholder lama Gunungkidul
        if (
          Array.isArray(parsedP) &&
          parsedP.some(
            (p: Product) =>
              p.nama?.includes("Nglanggeran") ||
              p.nama?.includes("Gedangsari") ||
              p.nama?.includes("Hargodumilah") ||
              p.nama?.includes("Gunung Gambar")
          )
        ) {
          setProducts(DEFAULT_PRODUCTS);
          safeSetLocalStorage("kbh_products", JSON.stringify(DEFAULT_PRODUCTS));
        } else if (Array.isArray(parsedP) && parsedP.length > 0) {
          setProducts(parsedP);
        }
      }

      const savedFarmers = localStorage.getItem("kbh_farmers");
      if (savedFarmers) {
        const parsedF = JSON.parse(savedFarmers);
        if (
          Array.isArray(parsedF) &&
          parsedF.some((f: Farmer) =>
            f.lokasi_kebun?.toLowerCase().includes("gunungkidul")
          )
        ) {
          setFarmers(DEFAULT_FARMERS);
          safeSetLocalStorage("kbh_farmers", JSON.stringify(DEFAULT_FARMERS));
        } else if (Array.isArray(parsedF) && parsedF.length > 0) {
          setFarmers(parsedF);
        }
      }

      const savedLocations = localStorage.getItem("kbh_locations_balerante");
      if (savedLocations) {
        const parsed = JSON.parse(savedLocations);
        if (
          Array.isArray(parsed) &&
          parsed.some(
            (l: LocationItem) =>
              l.id?.startsWith("balerante-") ||
              l.nama_kebun?.includes("Kalitalang") ||
              l.nama_kebun?.includes("Dusun Gondang") ||
              l.nama_kebun?.includes("Kali Woro")
          )
        ) {
          setLocations(DEFAULT_LOCATIONS);
          safeSetLocalStorage(
            "kbh_locations_balerante",
            JSON.stringify(DEFAULT_LOCATIONS)
          );
        } else if (Array.isArray(parsed) && parsed.length > 0) {
          setLocations(parsed);
        }
      }

      const savedStories = localStorage.getItem("kbh_stories");
      if (savedStories) {
        const parsedS = JSON.parse(savedStories);
        if (Array.isArray(parsedS) && parsedS.length > 0) {
          setStories(parsedS);
        }
      }

      const savedSellers = localStorage.getItem("kbh_sellers");
      if (savedSellers) {
        const parsedSel = JSON.parse(savedSellers);
        if (
          Array.isArray(parsedSel) &&
          parsedSel.some((s: Seller) => s.area?.includes("Wonosari"))
        ) {
          setSellers(DEFAULT_SELLERS);
          safeSetLocalStorage("kbh_sellers", JSON.stringify(DEFAULT_SELLERS));
        } else if (Array.isArray(parsedSel) && parsedSel.length > 0) {
          setSellers(parsedSel);
        }
      }

      const savedSettings = localStorage.getItem("kbh_site_settings");
      if (savedSettings) {
        setSiteSettings(mergeSiteSettings(JSON.parse(savedSettings)));
      }
    } catch {
      // ignore storage errors
    }

    const syncData = async () => {
      // 1. Ambil data CMS otoritatif dari Next.js Server Route (/api/cms-data)
      try {
        const cmsRes = await fetch("/api/cms-data", { cache: "no-store" });
        if (cmsRes.ok) {
          const cmsJson = await cmsRes.json();
          if (cmsJson && !cmsJson.empty) {
            const serverTs =
              typeof cmsJson.updatedAt === "number"
                ? cmsJson.updatedAt
                : cmsJson.updatedAt
                ? new Date(cmsJson.updatedAt).getTime()
                : 0;
            const localTs = Number(
              localStorage.getItem("kbh_cms_updated_at") || "0"
            );

            // Jika data Cloud lebih baru atau sama (termasuk saat dibuka di device lain), terapkan data Cloud
            if (serverTs >= localTs || localTs === 0) {
              if (
                Array.isArray(cmsJson.products) &&
                cmsJson.products.length > 0
              ) {
                setProducts(cmsJson.products);
                safeSetLocalStorage(
                  "kbh_products",
                  JSON.stringify(cmsJson.products)
                );
              }
              if (
                Array.isArray(cmsJson.farmers) &&
                cmsJson.farmers.length > 0
              ) {
                setFarmers(cmsJson.farmers);
                safeSetLocalStorage(
                  "kbh_farmers",
                  JSON.stringify(cmsJson.farmers)
                );
              }
              if (
                Array.isArray(cmsJson.locations) &&
                cmsJson.locations.length > 0
              ) {
                setLocations(cmsJson.locations);
                safeSetLocalStorage(
                  "kbh_locations_balerante",
                  JSON.stringify(cmsJson.locations)
                );
              }
              if (
                Array.isArray(cmsJson.stories) &&
                cmsJson.stories.length > 0
              ) {
                setStories(cmsJson.stories);
                safeSetLocalStorage(
                  "kbh_stories",
                  JSON.stringify(cmsJson.stories)
                );
              }
              if (
                Array.isArray(cmsJson.sellers) &&
                cmsJson.sellers.length > 0
              ) {
                setSellers(cmsJson.sellers);
                safeSetLocalStorage(
                  "kbh_sellers",
                  JSON.stringify(cmsJson.sellers)
                );
              }
              if (
                cmsJson.adminCreds &&
                typeof cmsJson.adminCreds === "object"
              ) {
                safeSetLocalStorage(
                  "kbh_admin_creds",
                  JSON.stringify(cmsJson.adminCreds)
                );
              }
              if (serverTs > 0) {
                safeSetLocalStorage("kbh_cms_updated_at", String(serverTs));
              }
            } else {
              // Jika perubahan lokal lebih baru (misal habis edit lalu langsung refresh), dorong ke Cloud
              const localPayload: Record<string, unknown> = {
                updatedAt: localTs,
              };
              const sp = localStorage.getItem("kbh_products");
              if (sp) localPayload.products = JSON.parse(sp);
              const sl = localStorage.getItem("kbh_locations_balerante");
              if (sl) localPayload.locations = JSON.parse(sl);
              const ss = localStorage.getItem("kbh_stories");
              if (ss) localPayload.stories = JSON.parse(ss);
              const ssel = localStorage.getItem("kbh_sellers");
              if (ssel) localPayload.sellers = JSON.parse(ssel);
              fetch("/api/cms-data", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(localPayload),
              }).catch(() => {});
            }
          }
        }
      } catch {
        // abaikan jika sedang offline
      }

      // 2. Ambil Site Layout Settings dari /api/site-settings
      try {
        const apiRes = await fetch("/api/site-settings", { cache: "no-store" });
        if (apiRes.ok) {
          const jsonCfg = await apiRes.json();
          if (jsonCfg && typeof jsonCfg === "object" && !jsonCfg.error) {
            const serverTs =
              typeof jsonCfg.updatedAt === "number" ? jsonCfg.updatedAt : 0;
            const localTs = Number(
              localStorage.getItem("kbh_settings_updated_at") || "0"
            );

            if (serverTs >= localTs || localTs === 0) {
              const merged = mergeSiteSettings(jsonCfg);
              setSiteSettings(merged);
              safeSetLocalStorage("kbh_site_settings", JSON.stringify(merged));
              if (serverTs > 0) {
                safeSetLocalStorage(
                  "kbh_settings_updated_at",
                  String(serverTs)
                );
              }
            } else {
              // Dorong pengaturan lokal yang lebih baru ke Cloud agar tidak hilang
              const savedLocalCfg = localStorage.getItem("kbh_site_settings");
              if (savedLocalCfg) {
                fetch("/api/site-settings", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: savedLocalCfg,
                }).catch(() => {});
              }
            }
          }
        } else if (apiRes.status === 404) {
          // Jika Cloud belum punya konfigurasi tapi lokal punya perubahan, unggah ke Cloud
          const savedLocalCfg = localStorage.getItem("kbh_site_settings");
          if (savedLocalCfg) {
            fetch("/api/site-settings", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: savedLocalCfg,
            }).catch(() => {});
          }
        }
      } catch {
        // abaikan
      }
    };

    syncData();

    // Sinkronisasi Real-Time Antar-Tab Browser
    const handleStorageEvent = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        if (e.key === "kbh_products") setProducts(JSON.parse(e.newValue));
        if (e.key === "kbh_farmers") setFarmers(JSON.parse(e.newValue));
        if (e.key === "kbh_locations_balerante")
          setLocations(JSON.parse(e.newValue));
        if (e.key === "kbh_stories") setStories(JSON.parse(e.newValue));
        if (e.key === "kbh_sellers") setSellers(JSON.parse(e.newValue));
        if (e.key === "kbh_site_settings")
          setSiteSettings(mergeSiteSettings(JSON.parse(e.newValue)));
        if (e.key === "kbh_favorites") setFavorites(JSON.parse(e.newValue));
      } catch {
        // ignore parse errors
      }
    };

    window.addEventListener("storage", handleStorageEvent);
    return () => window.removeEventListener("storage", handleStorageEvent);
  }, []);

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      safeSetLocalStorage("kbh_favorites", JSON.stringify(next));
      const prod = products.find((p) => p.id === productId);
      if (exists) {
        toast.info(
          `${prod?.nama || "Produk"} dihapus dari daftar favorit Anda.`
        );
      } else {
        toast.success(
          `${prod?.nama || "Produk"} ditambahkan ke daftar favorit!`
        );
      }
      return next;
    });
  };

  const isFavorite = (productId: string) => favorites.includes(productId);

  const recordVisit = (productId: string) => {
    setVisitedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(
        0,
        12
      );
      safeSetLocalStorage("kbh_visited", JSON.stringify(next));
      return next;
    });
  };

  const openWhatsApp = (customMessage?: string) => {
    const msg =
      customMessage ||
      siteSettings.whatsappDefaultMessage ||
      DEFAULT_SITE_SETTINGS.whatsappDefaultMessage;
    setWhatsappMessage(msg);
    if (sellers.length > 1) {
      setWhatsappModalOpen(true);
    } else if (sellers.length === 1) {
      const cleanPhone = sellers[0].whatsapp.replace(/\D/g, "");
      const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const login = (
    email: string,
    role: "customer" | "admin" = "customer",
    nama?: string
  ) => {
    const isDefaultAdmin =
      email.toLowerCase().includes("admin") || role === "admin";
    const newUser: UserProfile = {
      id: isDefaultAdmin
        ? "e1000000-0000-0000-0000-000000000001"
        : "e1000000-0000-0000-0000-000000000002",
      nama:
        nama ||
        (isDefaultAdmin ? "Admin Kopi Bumi Handayani" : "Pengunjung Balerante"),
      email,
      foto: siteSettings.header?.logoUrl || "/logo-kbh.jpg",
      no_hp: "081227009988",
      alamat: "Desa Balerante, Kec. Kemalang, Kab. Klaten",
      role: isDefaultAdmin ? "admin" : "customer",
    };
    setUser(newUser);
    sessionStorage.setItem("kbh_user", JSON.stringify(newUser));
  };

  const loginAdmin = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Cek kredensial admin tersimpan (dari lokal atau /api/cms-data)
    const savedCustomAdmin = localStorage.getItem("kbh_admin_creds");
    const customCreds = savedCustomAdmin
      ? JSON.parse(savedCustomAdmin)
      : { email: "admin@kopibumihandayani.id", password: "admin123" };

    if (
      cleanEmail === customCreds.email.toLowerCase() &&
      password === customCreds.password
    ) {
      const adminUser: UserProfile = {
        id: "e1000000-0000-0000-0000-000000000001",
        nama: customCreds.nama || "Admin Kopi Bumi Handayani",
        email: customCreds.email,
        foto: siteSettings.header?.logoUrl || "/logo-kbh.jpg",
        no_hp: "081227009988",
        alamat: "Desa Balerante, Kec. Kemalang, Kab. Klaten",
        role: "admin",
      };
      setUser(adminUser);
      sessionStorage.setItem("kbh_user", JSON.stringify(adminUser));
      toast.success(`Selamat datang, ${adminUser.nama}!`);
      return true;
    }

    // 2. Coba verifikasi ke FastAPI Backend (/auth/login)
    try {
      const res = await api.post("/auth/login", {
        email: cleanEmail,
        password,
      });
      if (res.data?.user && res.data.user.role === "admin") {
        setUser(res.data.user);
        sessionStorage.setItem("kbh_user", JSON.stringify(res.data.user));
        if (res.data.token) sessionStorage.setItem("kbh_token", res.data.token);
        toast.success(`Selamat datang, ${res.data.user.nama}!`);
        return true;
      }
    } catch {
      // Lanjut cek Supabase
    }

    // 3. Coba verifikasi ke tabel 'users' di Supabase
    try {
      if (supabase) {
        const { data } = await supabase
          .from("users")
          .select("*")
          .ilike("email", cleanEmail)
          .eq("password", password)
          .maybeSingle();

        if (data && data.role === "admin") {
          const safeUser: UserProfile = {
            id: data.id,
            nama: data.nama,
            email: data.email,
            foto: data.foto || "/logo-kbh.jpg",
            no_hp: data.no_hp || "081227009988",
            alamat: data.alamat || "Desa Balerante, Klaten",
            role: "admin",
          };
          setUser(safeUser);
          sessionStorage.setItem("kbh_user", JSON.stringify(safeUser));
          sessionStorage.setItem("kbh_token", `kbh-token-${data.id}`);
          toast.success(`Selamat datang, ${safeUser.nama}!`);
          return true;
        }
      }
    } catch {
      // ignore
    }

    toast.error("Email atau kata sandi Admin tidak sesuai!");
    return false;
  };

  const changeAdminCredentials = async (
    currentPassword: string,
    newEmail: string,
    newPassword: string,
    newNama?: string
  ): Promise<boolean> => {
    const savedCustomAdmin = localStorage.getItem("kbh_admin_creds");
    const customCreds = savedCustomAdmin
      ? JSON.parse(savedCustomAdmin)
      : { email: "admin@kopibumihandayani.id", password: "admin123" };

    const currentEmail = user?.email || customCreds.email;

    if (currentPassword !== customCreds.password) {
      // Coba cek ke Supabase jika password lokal berbeda
      let verifiedCloud = false;
      if (supabase) {
        try {
          const { data: existing } = await supabase
            .from("users")
            .select("*")
            .ilike("email", currentEmail)
            .eq("password", currentPassword)
            .maybeSingle();
          if (existing) {
            verifiedCloud = true;
            await supabase
              .from("users")
              .update({
                password: newPassword,
                email: newEmail.trim().toLowerCase(),
                ...(newNama ? { nama: newNama.trim() } : {}),
              })
              .eq("id", existing.id);
          }
        } catch {
          // ignore
        }
      }

      if (!verifiedCloud) {
        toast.error("Kata sandi saat ini tidak sesuai!");
        return false;
      }
    }

    const nextUser: UserProfile = {
      ...(user || {
        id: "e1000000-0000-0000-0000-000000000001",
        foto: siteSettings.header?.logoUrl || "/logo-kbh.jpg",
        no_hp: "081227009988",
        alamat: "Desa Balerante, Klaten",
        role: "admin",
      }),
      email: newEmail.trim().toLowerCase(),
      nama: newNama || user?.nama || "Admin Kopi Bumi Handayani",
      role: "admin",
    };

    const nextCreds = {
      email: nextUser.email,
      password: newPassword,
      nama: nextUser.nama,
    };

    setUser(nextUser);
    sessionStorage.setItem("kbh_user", JSON.stringify(nextUser));
    safeSetLocalStorage("kbh_admin_creds", JSON.stringify(nextCreds));
    await persistCmsPayload({ adminCreds: nextCreds });

    api
      .put("/auth/change-password", {
        current_email: currentEmail,
        current_password: currentPassword,
        new_email: newEmail,
        new_password: newPassword,
        new_nama: newNama,
      })
      .catch(() => {});

    toast.success("Email & Kata Sandi Admin berhasil diperbarui!");
    return true;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem("kbh_user");
    sessionStorage.removeItem("kbh_token");
    localStorage.removeItem("kbh_user");
    localStorage.removeItem("kbh_token");
    toast.info("Anda telah keluar dari sesi Admin.");
  };

  const updateUser = (updated: Partial<UserProfile>) => {
    if (!user) return;
    const nextUser = { ...user, ...updated };
    setUser(nextUser);
    sessionStorage.setItem("kbh_user", JSON.stringify(nextUser));
    toast.success("Profil berhasil diperbarui!");
  };

  // Upload foto langsung dari HP/Laptop ke Server (/api/upload) & Supabase Storage
  const uploadImage = async (
    file: File,
    folder: string = "uploads"
  ): Promise<string | null> => {
    // 1. Coba upload via Next.js Server Route /api/upload (menyimpan ke public/uploads & Supabase Storage)
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.url) {
          toast.info(
            `Foto dimuat ke folder Supabase "images/${
              data.folder || folder
            }". Klik tombol 'Simpan' pada segmen ini untuk menerapkan permanen.`
          );
          return data.url;
        }
      }
    } catch {
      // lanjut ke fallback
    }

    // 2. Coba upload via direct Supabase Client
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const fileName = `${folder}/${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 8)}.${ext}`;

    try {
      if (supabase) {
        const { error } = await supabase.storage
          .from("images")
          .upload(fileName, file, {
            cacheControl: "3600",
            upsert: true,
          });
        if (!error) {
          const { data } = supabase.storage
            .from("images")
            .getPublicUrl(fileName);
          if (data?.publicUrl) {
            toast.info(
              `Foto dimuat ke folder Supabase "images/${folder}". Klik tombol 'Simpan' pada segmen ini untuk menerapkan permanen.`
            );
            return data.publicUrl;
          }
        }
      }
    } catch {
      // Fallback ke kompresi DataURL
    }

    // 3. Fallback kompresi kanvas (ukuran ringan ~100KB agar aman di localStorage)
    const compressedDataUrl = await compressImageToDataUrl(file);
    if (compressedDataUrl) {
      toast.success("Foto berhasil dimuat dan dioptimasi!");
      return compressedDataUrl;
    }

    toast.error("Gagal membaca file foto.");
    return null;
  };

  // Simpan Konfigurasi Layout & Tampilan
  const updateSiteSettings = async (
    nextSettings: SiteLayoutConfig,
    segmentLabel?: string
  ) => {
    const updatedAt = Date.now();
    const merged: SiteLayoutConfig = {
      ...mergeSiteSettings(nextSettings),
      updatedAt,
    };
    setSiteSettings(merged);
    applyThemeToDOM(merged.themePreset);
    safeSetLocalStorage("kbh_site_settings", JSON.stringify(merged));
    safeSetLocalStorage("kbh_settings_updated_at", String(updatedAt));

    let savedServer = false;

    // 1. Simpan via Next.js Route Handler /api/site-settings
    try {
      const res = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(merged),
      });
      if (res.ok) {
        savedServer = true;
      }
    } catch {
      // lanjut fallback
    }

    // 2. Sinkronkan juga ke FastAPI Backend jika aktif
    api.put("/site-settings", merged).catch(() => {});

    const labelMsg = segmentLabel ? `Segmen "${segmentLabel}"` : "Tata letak & gambar";
    if (savedServer) {
      toast.success(`${labelMsg} berhasil disimpan permanen ke Cloud!`);
    } else {
      toast.success(`${labelMsg} berhasil disimpan!`);
    }
  };

  const resetSiteSettings = async () => {
    await updateSiteSettings(DEFAULT_SITE_SETTINGS);
    toast.info("Tata letak dikembalikan ke pengaturan awal.");
  };

  // =================================================================
  // ADMIN CRUD OPERATIONS (100% Sinkron ke State, LocalStorage, /api/cms-data & Cloud)
  // =================================================================

  // 1. PRODUCTS
  const addProduct = async (p: Omit<Product, "id">) => {
    const newItem: Product = {
      ...p,
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `b1000000-0000-0000-0000-${Date.now().toString().slice(-12)}`,
      created_at: new Date().toISOString(),
    };
    const next = [newItem, ...products];
    setProducts(next);
    safeSetLocalStorage("kbh_products", JSON.stringify(next));
    await persistCmsPayload({ products: next });

    if (supabase) {
      try {
        await supabase.from("products").insert([newItem]);
      } catch {
        // ignore
      }
    }
    api.post("/products", p).catch(() => {});
    toast.success("Produk kopi berhasil ditambahkan dan ditampilkan di katalog!");
  };

  const updateProduct = async (id: string, p: Partial<Product>) => {
    const next = products.map((item) =>
      item.id === id ? { ...item, ...p } : item
    );
    setProducts(next);
    safeSetLocalStorage("kbh_products", JSON.stringify(next));
    await persistCmsPayload({ products: next });

    if (supabase) {
      try {
        await supabase.from("products").update(p).eq("id", id);
      } catch {
        // ignore
      }
    }
    const target = next.find((item) => item.id === id);
    if (target) api.put(`/products/${id}`, target).catch(() => {});
    toast.success("Data & foto produk berhasil diperbarui!");
  };

  const deleteProduct = async (id: string) => {
    const next = products.filter((item) => item.id !== id);
    setProducts(next);
    safeSetLocalStorage("kbh_products", JSON.stringify(next));
    await persistCmsPayload({ products: next });

    if (supabase) {
      try {
        await supabase.from("products").delete().eq("id", id);
      } catch {
        // ignore
      }
    }
    api.delete(`/products/${id}`).catch(() => {});
    toast.success("Produk berhasil dihapus!");
  };

  // 2. FARMERS (PETANI MITRA)
  const addFarmer = async (f: Omit<Farmer, "id">) => {
    const newItem: Farmer = {
      ...f,
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `f1000000-0000-0000-0000-${Date.now().toString().slice(-12)}`,
    };
    const next = [...farmers, newItem];
    setFarmers(next);
    safeSetLocalStorage("kbh_farmers", JSON.stringify(next));
    await persistCmsPayload({ farmers: next });

    if (supabase) {
      try {
        await supabase.from("farmers").insert([newItem]);
      } catch {
        // ignore
      }
    }
    api.post("/farmers", f).catch(() => {});
    toast.success("Profil petani mitra berhasil ditambahkan!");
  };

  const updateFarmer = async (id: string, f: Partial<Farmer>) => {
    const next = farmers.map((item) =>
      item.id === id ? { ...item, ...f } : item
    );
    setFarmers(next);
    safeSetLocalStorage("kbh_farmers", JSON.stringify(next));
    await persistCmsPayload({ farmers: next });

    if (supabase) {
      try {
        await supabase.from("farmers").update(f).eq("id", id);
      } catch {
        // ignore
      }
    }
    const target = next.find((item) => item.id === id);
    if (target) api.put(`/farmers/${id}`, target).catch(() => {});
    toast.success("Profil petani mitra berhasil diperbarui!");
  };

  const deleteFarmer = async (id: string) => {
    const next = farmers.filter((item) => item.id !== id);
    setFarmers(next);
    safeSetLocalStorage("kbh_farmers", JSON.stringify(next));
    await persistCmsPayload({ farmers: next });

    if (supabase) {
      try {
        await supabase.from("farmers").delete().eq("id", id);
      } catch {
        // ignore
      }
    }
    api.delete(`/farmers/${id}`).catch(() => {});
    toast.success("Data petani berhasil dihapus!");
  };

  // 3. LOCATIONS (PETA KEBUN)
  const addLocation = async (l: Omit<LocationItem, "id">) => {
    const newItem: LocationItem = {
      ...l,
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `c1000000-0000-0000-0000-${Date.now().toString().slice(-12)}`,
    };
    const next = [...locations, newItem];
    setLocations(next);
    safeSetLocalStorage("kbh_locations_balerante", JSON.stringify(next));
    await persistCmsPayload({ locations: next });

    if (supabase) {
      try {
        await supabase.from("locations").insert([newItem]);
      } catch {
        // ignore
      }
    }
    api.post("/locations", l).catch(() => {});
    toast.success("Titik lokasi kebun berhasil ditambahkan ke Peta WebGIS!");
  };

  const updateLocation = async (id: string, l: Partial<LocationItem>) => {
    const next = locations.map((item) =>
      item.id === id ? { ...item, ...l } : item
    );
    setLocations(next);
    safeSetLocalStorage("kbh_locations_balerante", JSON.stringify(next));
    await persistCmsPayload({ locations: next });

    if (supabase) {
      try {
        await supabase.from("locations").update(l).eq("id", id);
      } catch {
        // ignore
      }
    }
    const target = next.find((item) => item.id === id);
    if (target) api.put(`/locations/${id}`, target).catch(() => {});
    toast.success("Data & foto lokasi kebun berhasil diperbarui!");
  };

  const deleteLocation = async (id: string) => {
    const next = locations.filter((item) => item.id !== id);
    setLocations(next);
    safeSetLocalStorage("kbh_locations_balerante", JSON.stringify(next));
    await persistCmsPayload({ locations: next });

    if (supabase) {
      try {
        await supabase.from("locations").delete().eq("id", id);
      } catch {
        // ignore
      }
    }
    api.delete(`/locations/${id}`).catch(() => {});
    toast.success("Lokasi kebun berhasil dihapus!");
  };

  // 4. STORIES (CERITA KOPI)
  const addStory = async (s: Omit<StoryItem, "id">) => {
    const newItem: StoryItem = {
      ...s,
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `d1000000-0000-0000-0000-${Date.now().toString().slice(-12)}`,
    };
    const next = [...stories, newItem];
    setStories(next);
    safeSetLocalStorage("kbh_stories", JSON.stringify(next));
    await persistCmsPayload({ stories: next });

    if (supabase) {
      try {
        await supabase.from("stories").insert([newItem]);
      } catch {
        // ignore
      }
    }
    api.post("/stories", s).catch(() => {});
    toast.success("Artikel cerita kopi berhasil dipublikasikan!");
  };

  const updateStory = async (id: string, s: Partial<StoryItem>) => {
    const next = stories.map((item) =>
      item.id === id ? { ...item, ...s } : item
    );
    setStories(next);
    safeSetLocalStorage("kbh_stories", JSON.stringify(next));
    await persistCmsPayload({ stories: next });

    if (supabase) {
      try {
        await supabase.from("stories").update(s).eq("id", id);
      } catch {
        // ignore
      }
    }
    const target = next.find((item) => item.id === id);
    if (target) api.put(`/stories/${id}`, target).catch(() => {});
    toast.success("Cerita kopi berhasil diperbarui!");
  };

  const deleteStory = async (id: string) => {
    const next = stories.filter((item) => item.id !== id);
    setStories(next);
    safeSetLocalStorage("kbh_stories", JSON.stringify(next));
    await persistCmsPayload({ stories: next });

    if (supabase) {
      try {
        await supabase.from("stories").delete().eq("id", id);
      } catch {
        // ignore
      }
    }
    api.delete(`/stories/${id}`).catch(() => {});
    toast.success("Cerita kopi berhasil dihapus!");
  };

  // 5. SELLERS (KONTAK WHATSAPP ADMIN)
  const addSeller = async (s: Omit<Seller, "id">) => {
    const newItem: Seller = {
      ...s,
      id: `seller-${Date.now()}`,
    };
    const next = [...sellers, newItem];
    setSellers(next);
    safeSetLocalStorage("kbh_sellers", JSON.stringify(next));
    await persistCmsPayload({ sellers: next });

    if (supabase) {
      try {
        await supabase.from("sellers").insert([newItem]);
      } catch {
        // ignore
      }
    }
    api.post("/sellers", s).catch(() => {});
    toast.success("Kontak WhatsApp Admin berhasil ditambahkan!");
  };

  const updateSeller = async (id: string, s: Partial<Seller>) => {
    const next = sellers.map((item) =>
      item.id === id ? { ...item, ...s } : item
    );
    setSellers(next);
    safeSetLocalStorage("kbh_sellers", JSON.stringify(next));
    await persistCmsPayload({ sellers: next });

    if (supabase) {
      try {
        await supabase.from("sellers").update(s).eq("id", id);
      } catch {
        // ignore
      }
    }
    const target = next.find((item) => item.id === id);
    if (target) api.put(`/sellers/${id}`, target).catch(() => {});
    toast.success("Kontak WhatsApp berhasil diperbarui!");
  };

  const deleteSeller = async (id: string) => {
    const next = sellers.filter((item) => item.id !== id);
    setSellers(next);
    safeSetLocalStorage("kbh_sellers", JSON.stringify(next));
    await persistCmsPayload({ sellers: next });

    if (supabase) {
      try {
        await supabase.from("sellers").delete().eq("id", id);
      } catch {
        // ignore
      }
    }
    api.delete(`/sellers/${id}`).catch(() => {});
    toast.success("Kontak WhatsApp berhasil dihapus!");
  };

  const setPrimarySeller = async (id: string) => {
    const target = sellers.find((s) => s.id === id);
    if (!target) return;
    const next = [target, ...sellers.filter((s) => s.id !== id)];
    setSellers(next);
    safeSetLocalStorage("kbh_sellers", JSON.stringify(next));
    await persistCmsPayload({ sellers: next });
    toast.success(`${target.nama} dijadikan kontak WhatsApp utama!`);
  };

  return (
    <AppStoreContext.Provider
      value={{
        products,
        farmers,
        locations,
        stories,
        sellers,
        siteSettings,
        favorites,
        visitedIds,
        user,
        whatsappModalOpen,
        whatsappMessage,
        setWhatsappModalOpen,
        openWhatsApp,
        toggleFavorite,
        isFavorite,
        recordVisit,
        login,
        loginAdmin,
        changeAdminCredentials,
        logout,
        updateUser,
        uploadImage,
        updateSiteSettings,
        resetSiteSettings,
        previewThemePreset,
        addProduct,
        updateProduct,
        deleteProduct,
        addFarmer,
        updateFarmer,
        deleteFarmer,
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
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error("useAppStore must be used inside AppStoreProvider");
  }
  return ctx;
}
