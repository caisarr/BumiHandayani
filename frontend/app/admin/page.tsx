"use client";

import { useState } from "react";
import {
  ShieldCheck,
  ShoppingBag,
  Users,
  MapPin,
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  Check,
} from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import { formatRupiah, Product } from "@/lib/coffeeData";

export default function AdminDashboardPage() {
  const {
    products,
    farmers,
    locations,
    stories,
    addProduct,
    updateProduct,
    deleteProduct,
    addFarmer,
    deleteFarmer,
    addLocation,
    deleteLocation,
    addStory,
    deleteStory,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<
    "produk" | "petani" | "lokasi" | "cerita"
  >("produk");

  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    nama: "",
    harga: 85000,
    kategori: "Arabika",
    berat: 250,
    stok: 50,
    origin: "Nglanggeran, Patuk, Gunungkidul",
    roast_level: "Medium",
    processing: "Full Washed",
    deskripsi: "",
    fotoUrl:
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
  });

  const [farmerForm, setFarmerForm] = useState({
    nama: "",
    umur: 45,
    luas_lahan: 1.5,
    jenis_kopi: "Arabika & Robusta",
    lokasi_kebun: "Balerante, Lereng Merapi",
    biografi: "",
    kontak: "6281227009988",
    foto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
  });

  const [locForm, setLocForm] = useState({
    nama_kebun: "",
    latitude: -7.8412,
    longitude: 110.5426,
    desa: "Balerante",
    kecamatan: "Kemalang",
    kabupaten: "Klaten / Merapi",
    elevasi: 1150,
    jenis_kopi: "Arabika",
    foto: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80",
  });

  const [storyForm, setStoryForm] = useState({
    judul: "",
    kategori: "Kisah Kelompok",
    konten: "",
    daerah_asal: "Balerante & Gunungkidul",
    varietas: "Arabika & Robusta",
    karakter_rasa: "Sweet & Clean",
    thumbnail:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
  });

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProductId) {
      await updateProduct(editingProductId, {
        nama: prodForm.nama,
        harga: Number(prodForm.harga),
        kategori: prodForm.kategori,
        berat: Number(prodForm.berat),
        stok: Number(prodForm.stok),
        origin: prodForm.origin,
        roast_level: prodForm.roast_level,
        processing: prodForm.processing,
        deskripsi: prodForm.deskripsi,
        foto: [prodForm.fotoUrl],
      });
      setEditingProductId(null);
    } else {
      await addProduct({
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
        foto: [prodForm.fotoUrl],
        rating: 4.9,
      });
    }
    setProdForm({
      ...prodForm,
      nama: "",
      deskripsi: "",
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
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F4EC] text-[#564C3E] pb-20">
      {/* Admin Header */}
      <div className="bg-[#564C3E] border-b-4 border-[#B4AD78] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#8E9C57] text-white text-[10px] font-extrabold uppercase tracking-[0.22em] mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              BAGIAN 11 PRD &bull; PANEL ADMINISTRATOR
            </span>
            <h1 className="font-heading font-black text-2xl sm:text-4xl text-[#F6F4EC] uppercase tracking-wider">
              Manajemen Data Kopi Bumi Handayani
            </h1>
          </div>

          {/* Summary Counters */}
          <div className="grid grid-cols-4 gap-2.5 text-center">
            <div className="px-4 py-2.5 rounded-xl bg-[#463E32] border border-[#B4AD78]">
              <span className="text-lg font-heading font-black text-[#B4AD78] block">
                {products.length}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#F6F4EC]">
                Produk
              </span>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#463E32] border border-[#B4AD78]">
              <span className="text-lg font-heading font-black text-[#B4AD78] block">
                {farmers.length}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#F6F4EC]">
                Petani
              </span>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#463E32] border border-[#B4AD78]">
              <span className="text-lg font-heading font-black text-[#B4AD78] block">
                {locations.length}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#F6F4EC]">
                Kebun
              </span>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#463E32] border border-[#B4AD78]">
              <span className="text-lg font-heading font-black text-[#B4AD78] block">
                {stories.length}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#F6F4EC]">
                Cerita
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Module Selector Tabs */}
        <div className="flex flex-wrap gap-2 rounded-2xl bg-[#564C3E] p-2 border-2 border-[#B4AD78]">
          {[
            { id: "produk", label: "11.1 Kelola Produk Kopi", icon: ShoppingBag },
            { id: "petani", label: "11.2 Kelola Data Petani", icon: Users },
            { id: "lokasi", label: "11.3 Kelola Lokasi Kebun", icon: MapPin },
            { id: "cerita", label: "11.4 Kelola Cerita Kopi", icon: BookOpen },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() =>
                  setActiveTab(t.id as "produk" | "petani" | "lokasi" | "cerita")
                }
                className={`flex-1 min-w-[180px] py-3 px-4 rounded-xl text-xs font-extrabold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition cursor-pointer ${
                  activeTab === t.id
                    ? "bg-[#8E9C57] text-white"
                    : "text-[#F6F4EC] hover:bg-[#463E32] hover:text-[#B4AD78]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* 11.1 TAB KELOLA PRODUK KOPI */}
        {activeTab === "produk" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleProductSubmit}
              className="lg:col-span-5 coffee-panel p-6 space-y-4"
            >
              <h2 className="font-heading font-extrabold text-base text-[#F6F4EC] uppercase tracking-wider flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#8E9C57]" />
                {editingProductId ? "Edit Produk Kopi" : "Tambah Produk Baru"}
              </h2>

              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1">
                  Nama Produk
                </label>
                <input
                  type="text"
                  required
                  value={prodForm.nama}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, nama: e.target.value })
                  }
                  placeholder="Contoh: Arabika Merapi Balerante Reserve"
                  className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1">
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
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1">
                    Kategori
                  </label>
                  <select
                    value={prodForm.kategori}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, kategori: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E] focus:outline-none"
                  >
                    <option value="Arabika">Arabika</option>
                    <option value="Robusta">Robusta</option>
                    <option value="Liberika">Liberika</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1">
                    Roast Level
                  </label>
                  <select
                    value={prodForm.roast_level}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, roast_level: e.target.value })
                    }
                    className="w-full px-3 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-xs text-[#564C3E]"
                  >
                    <option value="Light">Light</option>
                    <option value="Medium">Medium</option>
                    <option value="Dark">Dark</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1">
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
                    className="w-full px-3 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-xs text-[#564C3E]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1">
                    Stok
                  </label>
                  <input
                    type="number"
                    value={prodForm.stok}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, stok: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-xs text-[#564C3E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1">
                    Daerah Asal (Origin)
                  </label>
                  <input
                    type="text"
                    value={prodForm.origin}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, origin: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-xs text-[#564C3E]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1">
                    Metode Proses
                  </label>
                  <input
                    type="text"
                    value={prodForm.processing}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, processing: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-xs text-[#564C3E]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1">
                  Deskripsi Produk
                </label>
                <textarea
                  rows={3}
                  value={prodForm.deskripsi}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, deskripsi: e.target.value })
                  }
                  placeholder="Catatan rasa, ketinggian tanam, dan keunikan kopi..."
                  className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-xs text-[#564C3E]"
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
                    className="px-4 py-3 border border-[#B4AD78] text-xs font-extrabold uppercase text-[#F6F4EC] cursor-pointer"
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
                  className="coffee-panel p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={p.foto?.[0]}
                      alt={p.nama}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#B4AD78]"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#B4AD78]">
                        {p.kategori} &bull; {p.roast_level} Roast &bull; Stok{" "}
                        {p.stok}
                      </span>
                      <h3 className="font-heading font-extrabold text-sm text-[#F6F4EC] uppercase tracking-wider truncate">
                        {p.nama}
                      </h3>
                      <p className="text-xs font-extrabold text-[#8E9C57]">
                        {formatRupiah(p.harga)} / {p.berat}g
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => startEditProduct(p)}
                      className="p-2.5 rounded-xl bg-[#8E9C57] border border-[#B4AD78] text-white cursor-pointer"
                      title="Edit Produk"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteProduct(p.id)}
                      className="p-2.5 rounded-xl bg-[#AC8B82] border border-[#B4AD78] text-white cursor-pointer"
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

        {/* 11.2 TAB KELOLA PETANI */}
        {activeTab === "petani" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await addFarmer({
                  ...farmerForm,
                  umur: Number(farmerForm.umur),
                  luas_lahan: Number(farmerForm.luas_lahan),
                });
                setFarmerForm({ ...farmerForm, nama: "", biografi: "" });
              }}
              className="lg:col-span-5 coffee-panel p-6 space-y-4"
            >
              <h2 className="font-heading font-extrabold text-base text-[#F6F4EC] uppercase tracking-wider">
                Tambah Profil Petani Baru
              </h2>
              <input
                type="text"
                required
                placeholder="Nama Lengkap Petani"
                value={farmerForm.nama}
                onChange={(e) =>
                  setFarmerForm({ ...farmerForm, nama: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Umur"
                  value={farmerForm.umur}
                  onChange={(e) =>
                    setFarmerForm({
                      ...farmerForm,
                      umur: Number(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E]"
                />
                <input
                  type="number"
                  step="0.1"
                  placeholder="Luas Lahan (Ha)"
                  value={farmerForm.luas_lahan}
                  onChange={(e) =>
                    setFarmerForm({
                      ...farmerForm,
                      luas_lahan: Number(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E]"
                />
              </div>
              <input
                type="text"
                placeholder="Jenis Kopi Ditanam"
                value={farmerForm.jenis_kopi}
                onChange={(e) =>
                  setFarmerForm({ ...farmerForm, jenis_kopi: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E]"
              />
              <textarea
                rows={3}
                placeholder="Biografi singkat petani..."
                value={farmerForm.biografi}
                onChange={(e) =>
                  setFarmerForm({ ...farmerForm, biografi: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E]"
              />
              <button type="submit" className="btn-ssg w-full">
                Simpan Data Petani
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {farmers.map((f) => (
                <div
                  key={f.id}
                  className="coffee-panel p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={f.foto}
                      alt={f.nama}
                      className="w-14 h-14 rounded-xl object-cover border border-[#B4AD78]"
                    />
                    <div>
                      <h3 className="font-heading font-extrabold text-sm text-[#F6F4EC] uppercase tracking-wider">
                        {f.nama} ({f.umur} Thn)
                      </h3>
                      <p className="text-xs text-[#B4AD78]">
                        Lahan {f.luas_lahan} Ha &bull; {f.jenis_kopi}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteFarmer(f.id)}
                    className="p-2.5 rounded-xl bg-[#AC8B82] border border-[#B4AD78] text-white cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 11.3 TAB KELOLA LOKASI KEBUN */}
        {activeTab === "lokasi" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await addLocation({
                  ...locForm,
                  latitude: Number(locForm.latitude),
                  longitude: Number(locForm.longitude),
                  elevasi: Number(locForm.elevasi),
                });
                setLocForm({ ...locForm, nama_kebun: "" });
              }}
              className="lg:col-span-5 coffee-panel p-6 space-y-4"
            >
              <h2 className="font-heading font-extrabold text-base text-[#F6F4EC] uppercase tracking-wider">
                Tambah Titik Lokasi Kebun
              </h2>
              <input
                type="text"
                required
                placeholder="Nama Kebun Kopi"
                value={locForm.nama_kebun}
                onChange={(e) =>
                  setLocForm({ ...locForm, nama_kebun: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="0.0001"
                  placeholder="Latitude"
                  value={locForm.latitude}
                  onChange={(e) =>
                    setLocForm({
                      ...locForm,
                      latitude: Number(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E]"
                />
                <input
                  type="number"
                  step="0.0001"
                  placeholder="Longitude"
                  value={locForm.longitude}
                  onChange={(e) =>
                    setLocForm({
                      ...locForm,
                      longitude: Number(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Desa"
                  value={locForm.desa}
                  onChange={(e) =>
                    setLocForm({ ...locForm, desa: e.target.value })
                  }
                  className="w-full px-3 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-xs text-[#564C3E]"
                />
                <input
                  type="text"
                  placeholder="Kecamatan"
                  value={locForm.kecamatan}
                  onChange={(e) =>
                    setLocForm({ ...locForm, kecamatan: e.target.value })
                  }
                  className="w-full px-3 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-xs text-[#564C3E]"
                />
                <input
                  type="number"
                  placeholder="Elevasi (m)"
                  value={locForm.elevasi}
                  onChange={(e) =>
                    setLocForm({ ...locForm, elevasi: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-xs text-[#564C3E]"
                />
              </div>
              <button type="submit" className="btn-ssg w-full">
                Simpan Titik Kebun
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {locations.map((l) => (
                <div
                  key={l.id}
                  className="coffee-panel p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-heading font-extrabold text-sm text-[#F6F4EC] uppercase tracking-wider">
                      {l.nama_kebun}
                    </h3>
                    <p className="text-xs text-[#B4AD78]">
                      Desa {l.desa}, Kec. {l.kecamatan}, {l.kabupaten} &bull;{" "}
                      <span className="text-[#8E9C57] font-bold">
                        {l.elevasi} mdpl
                      </span>
                    </p>
                  </div>
                  <button
                    onClick={() => deleteLocation(l.id)}
                    className="p-2.5 rounded-xl bg-[#AC8B82] border border-[#B4AD78] text-white cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 11.4 TAB KELOLA CERITA KOPI */}
        {activeTab === "cerita" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await addStory(storyForm);
                setStoryForm({ ...storyForm, judul: "", konten: "" });
              }}
              className="lg:col-span-5 coffee-panel p-6 space-y-4"
            >
              <h2 className="font-heading font-extrabold text-base text-[#F6F4EC] uppercase tracking-wider">
                Tambah Cerita Kopi Baru
              </h2>
              <input
                type="text"
                required
                placeholder="Judul Artikel / Cerita"
                value={storyForm.judul}
                onChange={(e) =>
                  setStoryForm({ ...storyForm, judul: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E]"
              />
              <select
                value={storyForm.kategori}
                onChange={(e) =>
                  setStoryForm({ ...storyForm, kategori: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E]"
              >
                <option value="Kisah Kelompok">Kisah Kelompok</option>
                <option value="Asal Kopi">Asal Kopi</option>
                <option value="Proses Panen">Proses Panen</option>
              </select>
              <textarea
                rows={4}
                required
                placeholder="Isi cerita lengkap..."
                value={storyForm.konten}
                onChange={(e) =>
                  setStoryForm({ ...storyForm, konten: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E]"
              />
              <button type="submit" className="btn-ssg w-full">
                Publikasikan Cerita
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {stories.map((s) => (
                <div
                  key={s.id}
                  className="coffee-panel p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] font-extrabold text-[#B4AD78] uppercase tracking-wider">
                      {s.kategori}
                    </span>
                    <h3 className="font-heading font-extrabold text-sm text-[#F6F4EC] uppercase tracking-wider">
                      {s.judul}
                    </h3>
                  </div>
                  <button
                    onClick={() => deleteStory(s.id)}
                    className="p-2.5 rounded-xl bg-[#AC8B82] border border-[#B4AD78] text-white cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
