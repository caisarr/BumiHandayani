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
  DEFAULT_PRODUCTS,
  DEFAULT_FARMERS,
  DEFAULT_LOCATIONS,
  DEFAULT_STORIES,
  DEFAULT_SELLERS,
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
  login: (email: string, role?: "customer" | "admin", nama?: string) => void;
  logout: () => void;
  updateUser: (updated: Partial<UserProfile>) => void;
  // Admin CRUD
  addProduct: (p: Omit<Product, "id">) => Promise<void>;
  updateProduct: (id: string, p: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addFarmer: (f: Omit<Farmer, "id">) => Promise<void>;
  deleteFarmer: (id: string) => Promise<void>;
  addLocation: (l: Omit<LocationItem, "id">) => Promise<void>;
  deleteLocation: (id: string) => Promise<void>;
  addStory: (s: Omit<StoryItem, "id">) => Promise<void>;
  deleteStory: (id: string) => Promise<void>;
}

const AppStoreContext = createContext<AppStoreContextType | undefined>(
  undefined
);

const DEFAULT_WA_TEMPLATE = "Halo, saya tertarik membeli Kopi Bumi Handayani.";

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [farmers, setFarmers] = useState<Farmer[]>(DEFAULT_FARMERS);
  const [locations, setLocations] = useState<LocationItem[]>(DEFAULT_LOCATIONS);
  const [stories, setStories] = useState<StoryItem[]>(DEFAULT_STORIES);
  const [sellers, setSellers] = useState<Seller[]>(DEFAULT_SELLERS);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [visitedIds, setVisitedIds] = useState<string[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);

  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [whatsappMessage, setWhatsappMessage] = useState(DEFAULT_WA_TEMPLATE);

  // Load persisted client state + sync from FastAPI backend if running
  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem("kbh_favorites");
      if (savedFavs) setFavorites(JSON.parse(savedFavs));

      const savedVisits = localStorage.getItem("kbh_visited");
      if (savedVisits) setVisitedIds(JSON.parse(savedVisits));

      const savedUser = localStorage.getItem("kbh_user");
      if (savedUser) setUser(JSON.parse(savedUser));

      const savedProducts = localStorage.getItem("kbh_products");
      if (savedProducts) setProducts(JSON.parse(savedProducts));

      const savedFarmers = localStorage.getItem("kbh_farmers");
      if (savedFarmers) setFarmers(JSON.parse(savedFarmers));

      const savedLocations = localStorage.getItem("kbh_locations_balerante");
      if (savedLocations) setLocations(JSON.parse(savedLocations));

      const savedStories = localStorage.getItem("kbh_stories");
      if (savedStories) setStories(JSON.parse(savedStories));
    } catch {
      // ignore storage errors
    }

    // Sinkronisasi data dari Supabase (Prioritas 1) atau FastAPI Backend (Prioritas 2)
    const syncData = async () => {
      let synced = false;

      // 1. Coba ambil langsung dari Supabase
      try {
        if (supabase) {
          const [pRes, fRes, lRes, sRes, selRes] = await Promise.all([
            supabase.from("products").select("*").order("created_at", { ascending: false }),
            supabase.from("farmers").select("*"),
            supabase.from("locations").select("*"),
            supabase.from("stories").select("*").order("urutan", { ascending: true }),
            supabase.from("sellers").select("*"),
          ]);

          if (Array.isArray(pRes.data) && pRes.data.length > 0) {
            setProducts(pRes.data);
            localStorage.setItem("kbh_products", JSON.stringify(pRes.data));
            synced = true;
          }
          if (Array.isArray(fRes.data) && fRes.data.length > 0) {
            setFarmers(fRes.data);
            localStorage.setItem("kbh_farmers", JSON.stringify(fRes.data));
          }
          if (Array.isArray(lRes.data) && lRes.data.length > 0) {
            setLocations(lRes.data);
            localStorage.setItem("kbh_locations_balerante", JSON.stringify(lRes.data));
          }
          if (Array.isArray(sRes.data) && sRes.data.length > 0) {
            setStories(sRes.data);
            localStorage.setItem("kbh_stories", JSON.stringify(sRes.data));
          }
          if (Array.isArray(selRes.data) && selRes.data.length > 0) {
            setSellers(selRes.data);
          }
        }
      } catch (err) {
        // Abaikan jika supabase offline/network error
      }

      if (synced) return;

      // 2. Fallback: Coba ambil dari FastAPI backend jika Supabase belum berhasil
      try {
        const [prodRes, farmRes, locRes, storyRes, sellerRes] =
          await Promise.all([
            api.get("/products"),
            api.get("/farmers"),
            api.get("/locations"),
            api.get("/stories"),
            api.get("/sellers"),
          ]);
        if (Array.isArray(prodRes.data) && prodRes.data.length > 0) {
          setProducts(prodRes.data);
          localStorage.setItem("kbh_products", JSON.stringify(prodRes.data));
        }
        if (Array.isArray(farmRes.data) && farmRes.data.length > 0) {
          setFarmers(farmRes.data);
          localStorage.setItem("kbh_farmers", JSON.stringify(farmRes.data));
        }
        if (
          Array.isArray(locRes.data) &&
          locRes.data.length > 0 &&
          locRes.data.some((l: LocationItem) =>
            l.desa?.toLowerCase().includes("balerante")
          )
        ) {
          setLocations(locRes.data);
          localStorage.setItem(
            "kbh_locations_balerante",
            JSON.stringify(locRes.data)
          );
        }
        if (Array.isArray(storyRes.data) && storyRes.data.length > 0) {
          setStories(storyRes.data);
          localStorage.setItem("kbh_stories", JSON.stringify(storyRes.data));
        }
        if (Array.isArray(sellerRes.data) && sellerRes.data.length > 0) {
          setSellers(sellerRes.data);
        }
      } catch {
        // Backend offline -> gunakan data lokal / DEFAULT
      }
    };
    syncData();
  }, []);

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      localStorage.setItem("kbh_favorites", JSON.stringify(next));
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
      localStorage.setItem("kbh_visited", JSON.stringify(next));
      return next;
    });
  };

  const openWhatsApp = (customMessage?: string) => {
    const msg = customMessage || DEFAULT_WA_TEMPLATE;
    setWhatsappMessage(msg);
    if (sellers.length > 1) {
      setWhatsappModalOpen(true);
    } else if (sellers.length === 1) {
      const url = `https://wa.me/${sellers[0].whatsapp}?text=${encodeURIComponent(
        msg
      )}`;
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
        ? "u1000000-0000-0000-0000-000000000001"
        : "u1000000-0000-0000-0000-000000000002",
      nama:
        nama ||
        (isDefaultAdmin ? "Admin Kopi Bumi Handayani" : "Raka Pratama"),
      email,
      foto: isDefaultAdmin
        ? "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80"
        : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
      no_hp: isDefaultAdmin ? "081227009988" : "081388990011",
      alamat: isDefaultAdmin
        ? "Jl. Baron KM 4, Wonosari, Gunungkidul, DI Yogyakarta"
        : "Jl. Kaliurang KM 7, Sleman, DI Yogyakarta",
      role: isDefaultAdmin ? "admin" : "customer",
    };
    setUser(newUser);
    localStorage.setItem("kbh_user", JSON.stringify(newUser));
    localStorage.setItem("kbh_token", `kbh-token-${newUser.id}`);
    toast.success(`Selamat datang kembali, ${newUser.nama}!`);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("kbh_user");
    localStorage.removeItem("kbh_token");
    toast.info("Anda telah keluar dari akun.");
  };

  const updateUser = (updated: Partial<UserProfile>) => {
    if (!user) return;
    const nextUser = { ...user, ...updated };
    setUser(nextUser);
    localStorage.setItem("kbh_user", JSON.stringify(nextUser));
    toast.success("Profil pengguna berhasil diperbarui!");
  };

  // Admin CRUD Operations (Terhubung langsung ke Supabase dan FastAPI)
  const addProduct = async (p: Omit<Product, "id">) => {
    const newItem: Product = {
      ...p,
      id: `p-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    try {
      if (supabase) {
        const { data, error } = await supabase.from("products").insert([p]).select().single();
        if (!error && data?.id) newItem.id = data.id;
      } else {
        const res = await api.post("/products", p);
        if (res.data?.id) newItem.id = res.data.id;
      }
    } catch {
      // local fallback
    }
    const next = [newItem, ...products];
    setProducts(next);
    localStorage.setItem("kbh_products", JSON.stringify(next));
    toast.success("Produk kopi berhasil ditambahkan!");
  };

  const updateProduct = async (id: string, p: Partial<Product>) => {
    const next = products.map((item) =>
      item.id === id ? { ...item, ...p } : item
    );
    setProducts(next);
    localStorage.setItem("kbh_products", JSON.stringify(next));
    try {
      if (supabase) {
        await supabase.from("products").update(p).eq("id", id);
      } else {
        const target = next.find((item) => item.id === id);
        if (target) await api.put(`/products/${id}`, target);
      }
    } catch {
      // local fallback
    }
    toast.success("Data produk berhasil diperbarui!");
  };

  const deleteProduct = async (id: string) => {
    const next = products.filter((item) => item.id !== id);
    setProducts(next);
    localStorage.setItem("kbh_products", JSON.stringify(next));
    try {
      if (supabase) {
        await supabase.from("products").delete().eq("id", id);
      } else {
        await api.delete(`/products/${id}`);
      }
    } catch {
      // local fallback
    }
    toast.success("Produk berhasil dihapus!");
  };

  const addFarmer = async (f: Omit<Farmer, "id">) => {
    const newItem: Farmer = { ...f, id: `f-${Date.now()}` };
    try {
      if (supabase) {
        const { data, error } = await supabase.from("farmers").insert([f]).select().single();
        if (!error && data?.id) newItem.id = data.id;
      } else {
        const res = await api.post("/farmers", f);
        if (res.data?.id) newItem.id = res.data.id;
      }
    } catch {
      // local fallback
    }
    const next = [...farmers, newItem];
    setFarmers(next);
    localStorage.setItem("kbh_farmers", JSON.stringify(next));
    toast.success("Data petani berhasil ditambahkan!");
  };

  const deleteFarmer = async (id: string) => {
    const next = farmers.filter((item) => item.id !== id);
    setFarmers(next);
    localStorage.setItem("kbh_farmers", JSON.stringify(next));
    try {
      if (supabase) {
        await supabase.from("farmers").delete().eq("id", id);
      } else {
        await api.delete(`/farmers/${id}`);
      }
    } catch {
      // local fallback
    }
    toast.success("Data petani berhasil dihapus!");
  };

  const addLocation = async (l: Omit<LocationItem, "id">) => {
    const newItem: LocationItem = { ...l, id: `l-${Date.now()}` };
    try {
      if (supabase) {
        const { data, error } = await supabase.from("locations").insert([l]).select().single();
        if (!error && data?.id) newItem.id = data.id;
      } else {
        const res = await api.post("/locations", l);
        if (res.data?.id) newItem.id = res.data.id;
      }
    } catch {
      // local fallback
    }
    const next = [...locations, newItem];
    setLocations(next);
    localStorage.setItem("kbh_locations_balerante", JSON.stringify(next));
    toast.success("Lokasi kebun berhasil ditambahkan!");
  };

  const deleteLocation = async (id: string) => {
    const next = locations.filter((item) => item.id !== id);
    setLocations(next);
    localStorage.setItem("kbh_locations_balerante", JSON.stringify(next));
    try {
      if (supabase) {
        await supabase.from("locations").delete().eq("id", id);
      } else {
        await api.delete(`/locations/${id}`);
      }
    } catch {
      // local fallback
    }
    toast.success("Lokasi kebun berhasil dihapus!");
  };

  const addStory = async (s: Omit<StoryItem, "id">) => {
    const newItem: StoryItem = { ...s, id: `s-${Date.now()}` };
    try {
      if (supabase) {
        const { data, error } = await supabase.from("stories").insert([s]).select().single();
        if (!error && data?.id) newItem.id = data.id;
      } else {
        const res = await api.post("/stories", s);
        if (res.data?.id) newItem.id = res.data.id;
      }
    } catch {
      // local fallback
    }
    const next = [...stories, newItem];
    setStories(next);
    localStorage.setItem("kbh_stories", JSON.stringify(next));
    toast.success("Cerita kopi berhasil ditambahkan!");
  };

  const deleteStory = async (id: string) => {
    const next = stories.filter((item) => item.id !== id);
    setStories(next);
    localStorage.setItem("kbh_stories", JSON.stringify(next));
    try {
      if (supabase) {
        await supabase.from("stories").delete().eq("id", id);
      } else {
        await api.delete(`/stories/${id}`);
      }
    } catch {
      // local fallback
    }
    toast.success("Cerita kopi berhasil dihapus!");
  };

  return (
    <AppStoreContext.Provider
      value={{
        products,
        farmers,
        locations,
        stories,
        sellers,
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
        logout,
        updateUser,
        addProduct,
        updateProduct,
        deleteProduct,
        addFarmer,
        deleteFarmer,
        addLocation,
        deleteLocation,
        addStory,
        deleteStory,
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

