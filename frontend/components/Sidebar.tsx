"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  PieChart,
  Book,
  Store,
  FileCheck,
  Banknote,
  LogOut,
  ChevronLeft,
  ChevronRight,
  FileText,
  Printer,
  Truck,
  LayoutList,
  ShieldCheck,
  X,
  Search,
  CreditCard,
  Sparkles,
  PackageX,
  ShieldAlert,
  Download,
  ClipboardList
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRole } from "@/lib/useRole";

// --- MENU ITEM ---
type MenuItem = { name: string; href: string; icon: any; badgeKey?: string };
const koperasiMenuItems: { category: string; items: MenuItem[] }[] = [
  {
    category: "Utama",
    items: [
      { name: "Dashboard", href: "/", icon: LayoutDashboard },
      { name: "Input Transaksi", href: "/pos", icon: Store },
      { name: "Data Penjualan", href: "/transactions", icon: ShoppingCart },
    ],
  },
  {
    category: "Operasional",
    items: [
      { name: "Riwayat Transaksi", href: "/transactions", icon: ShoppingCart },
      { name: "Download Invoice", href: "/invoices/download", icon: Download },
      { name: "Rekap Per Dapur", href: "/invoices/grouped", icon: LayoutList },
      { name: "Catatan Utang", href: "/debts", icon: CreditCard },
      { name: "Cetak Kuitansi", href: "/receipts", icon: FileCheck },
      { name: "Stok Gudang", href: "/products", icon: Package },
      { name: "Pembelian (Restock)", href: "/purchases", icon: Truck },
      { name: "Riwayat Pembelian", href: "/purchases/history", icon: FileText },
      { name: "Daftar Harga", href: "/pricelist", icon: Printer },
      {
        name: "Harga dan Modal",
        href: "/internal-pricelist",
        icon: ShieldCheck,
      },
      { name: "List Dapur", href: "/contacts", icon: Users },
      {
        name: "Buat Slip Gaji",
        href: "/salary-slips",
        icon: Banknote,
      },
    ],
  },
  {
    category: "Pengadaan",
    items: [
      { name: "Master Supplier", href: "/suppliers", icon: Store },
      { name: "Purchase Request (PR)", href: "/purchase-requests", icon: Book },
      { name: "Purchase Order (PO)", href: "/purchase-orders", icon: FileCheck },
      { name: "Penerimaan Barang", href: "/goods-receipt", icon: Package },
    ],
  },
  {
    category: "Distribusi",
    items: [
      { name: "Surat Jalan", href: "/surat-jalan", icon: Truck },
      { name: "Ajukan Talangan", href: "/talangan/ajukan", icon: Banknote },
      { name: "Persetujuan Talangan", href: "/talangan/persetujuan", icon: ShieldAlert, badgeKey: "talangan" },
      { name: "Ajukan Retur", href: "/retur/ajukan", icon: PackageX },
      { name: "Persetujuan Retur", href: "/retur/persetujuan", icon: ShieldCheck, badgeKey: "retur" },
    ],
  },
  {
    category: "Laporan",
    items: [
      { name: "Laporan Keuangan", href: "/reports", icon: PieChart },
      { name: "Pelacakan Produk", href: "/reports/trace", icon: Search },
      { name: "Cek Nominal", href: "/cek-invoice", icon: Search },
    ],
  },
];

const dapurMenuItems: { category: string; items: MenuItem[] }[] = [
  {
    category: "Menu Dapur",
    items: [
      { name: "Beranda", href: "/dapur/dashboard", icon: LayoutDashboard },
      { name: "Penerimaan Koperasi", href: "/dapur/penerimaan", icon: Package },
      { name: "Buat Permintaan Barang", href: "/dapur/pos", icon: ClipboardList },
      { name: "Riwayat Pengajuan", href: "/dapur/pengajuan", icon: Book },
      { name: "Riwayat Tagihan Saya", href: "/dapur/riwayat", icon: FileText },
      { name: "Ajukan Retur", href: "/retur/ajukan", icon: PackageX },
      { name: "Ajukan Talangan", href: "/talangan/ajukan", icon: Banknote },
    ],
  },
];

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export default function Sidebar({ mobileOpen, setMobileOpen }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const { canAccess, role } = useRole();
  const [pendingCounts, setPendingCounts] = useState<Record<string, number>>({});


  // Fetch pending counts for badges
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const { api } = await import("@/lib/axios");
        const [talRes, retRes] = await Promise.all([
          api.get("/talangan").catch(() => ({ data: [] })),
          api.get("/retur").catch(() => ({ data: [] }))
        ]);
        setPendingCounts({
          talangan: (talRes.data || []).filter((t: any) => t.status === "Pending").length,
          retur: (retRes.data || []).filter((r: any) => r.status === "Pending").length,
        });
      } catch {}
    };
    fetchCounts();
    const interval = setInterval(fetchCounts, 60000); // refresh setiap 1 menit
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const savedState = localStorage.getItem("sidebarCollapsed");
    if (savedState) setIsCollapsed(JSON.parse(savedState));
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem("sidebarCollapsed", JSON.stringify(newState));
  };

  const handleLogout = async () => {
    if (confirm("Apakah Anda yakin ingin keluar?")) {
      try {
        const { supabase } = await import("@/lib/supabase");
        await supabase.auth.signOut();
      } catch (e) {
        console.error("Error signing out", e);
      }
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("sb-access-token");
      sessionStorage.clear();
      router.push("/login");
    }
  };

  if (!isMounted) return null;
  if (pathname === "/login") return null;

  return (
    <>
      {/* OVERLAY GELAP UNTUK MOBILE */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`print:hidden fixed left-0 top-0 z-40 h-screen bg-slate-900/95 backdrop-blur-xl text-slate-300 border-r border-slate-800 flex flex-col print:hidden 
        transition-all duration-300 ease-in-out shadow-2xl shadow-slate-900/20
        ${isCollapsed ? "md:w-[72px]" : "md:w-[240px]"}
        w-[240px]
        ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* HEADER */}
        <div
          className={`h-16 flex items-center border-b border-slate-800 transition-all ${
            isCollapsed ? "justify-center px-0" : "justify-between px-4"
          }`}
        >
          {(!isCollapsed || mobileOpen) && (
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-900/40 shrink-0 text-xs">
                KT
              </div>
              <div className="flex flex-col animate-in fade-in duration-300 whitespace-nowrap">
                <span className="font-black text-sm text-white tracking-tight">Sistem Koperasi</span>
                <span className="text-[10px] text-indigo-400 font-semibold">Koperasi Trisakti</span>
              </div>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className={`hidden md:flex rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition items-center justify-center ${
              isCollapsed ? "w-full h-full" : ""
            }`}
          >
            {isCollapsed ? (
              <ChevronRight size={24} />
            ) : (
              <ChevronLeft size={20} />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(false)}
            className="md:hidden rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X size={20} />
          </Button>
        </div>

        {/* MENU */}
        <nav className="flex-1 overflow-y-auto py-4 space-y-6 custom-scrollbar">
          {(role === "pic_dapur" ? dapurMenuItems : koperasiMenuItems).map((group, idx) => {
            const visibleItems = group.items.filter(item => canAccess(item.href));
            if (visibleItems.length === 0) return null;

            return (
              <div key={idx} className="px-3">
              {!isCollapsed || mobileOpen ? (
                <p className="px-3 mb-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider animate-in fade-in duration-300">
                  {group.category}
                </p>
              ) : (
                <div className="my-2 border-t border-slate-800/50 mx-2" />
              )}

              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`group flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all duration-200 
                          ${
                            isActive
                              ? "bg-indigo-500/15 text-indigo-300 font-semibold border border-indigo-500/20"
                              : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/80"
                          } 
                          ${
                            isCollapsed && !mobileOpen
                              ? "justify-center px-0 py-3"
                              : ""
                          }
                        `}
                      >
                        <item.icon
                          size={isCollapsed && !mobileOpen ? 20 : 18}
                          className={`${
                            isActive
                              ? "text-[#58a6ff]"
                              : "text-slate-500 group-hover:text-slate-300"
                          }`}
                        />

                        {(!isCollapsed || mobileOpen) && (
                          <span className="truncate">{item.name}</span>
                        )}

                        {/* Badge pending */}
                        {item.badgeKey && pendingCounts[item.badgeKey] > 0 && (
                          <span className={`${
                            isCollapsed && !mobileOpen
                              ? 'absolute -top-1 -right-1 w-4 h-4 text-[9px]'
                              : 'ml-auto min-w-[20px] h-5 text-[10px] px-1.5'
                          } bg-rose-500 text-white font-black rounded-full flex items-center justify-center shadow-sm shadow-rose-500/40`}>
                            {pendingCounts[item.badgeKey]}
                          </span>
                        )}

                        {isCollapsed && !mobileOpen && (
                          <div className="hidden md:block absolute left-16 bg-slate-800 text-white text-xs px-2 py-1.5 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap border border-slate-700 shadow-xl">
                            {item.name}
                          </div>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )})}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-1">
          {(!isCollapsed || mobileOpen) && (
            <div className="mb-2 px-3 py-2 bg-slate-800/60 rounded-xl">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5">Role Aktif</p>
              <p className="text-xs font-bold text-slate-200 truncate">
                {role
                  ? role.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())
                  : "—"}
              </p>
            </div>
          )}
          {!isCollapsed || mobileOpen ? (
            <div className="flex flex-col gap-1 animate-in fade-in">
              {role !== "pic_dapur" && (
                <Button
                  variant="ghost"
                  onClick={() => router.push("/role-select")}
                  className="flex items-center justify-start gap-3 w-full px-3 py-2 text-sm text-slate-400 hover:text-blue-400 hover:bg-blue-900/20 transition"
                >
                  <ShieldCheck size={16} />
                  <span>Ganti Role</span>
                </Button>
              )}
              <Button
                variant="ghost"
                onClick={handleLogout}
                className="flex items-center justify-start gap-3 w-full px-3 py-2 text-sm text-slate-400 hover:text-red-400 hover:bg-red-900/20 transition"
              >
                <LogOut size={16} />
                <span>Keluar</span>
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1">
              {role !== "pic_dapur" && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => router.push("/role-select")}
                  title="Ganti Role"
                  className="text-slate-400 hover:text-blue-400 hover:bg-blue-900/20 rounded-md"
                >
                  <ShieldCheck size={20} />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                title="Keluar"
                className="text-slate-400 hover:text-red-400 hover:bg-red-900/20 rounded-md"
              >
                <LogOut size={20} />
              </Button>
            </div>
          )}
        </div>
      </aside>

      <style jsx global>{`
        :root {
          --sidebar-width: ${isCollapsed ? "72px" : "240px"};
        }
      `}</style>
    </>
  );
}
