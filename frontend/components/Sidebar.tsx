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
} from "lucide-react";
import { Button } from "@/components/ui/button";

// --- MENU ITEM ---
const menuItems = [
  {
    category: "Utama",
    items: [
      { name: "Dashboard", href: "/", icon: LayoutDashboard },
      { name: "Input Transaksi", href: "/pos", icon: Store },
    ],
  },
  {
    category: "Operasional",
    items: [
      { name: "Riwayat Transaksi", href: "/transactions", icon: ShoppingCart },
      { name: "Rekap Per Dapur", href: "/invoices/grouped", icon: LayoutList },
      { name: "Cetak Kuitansi", href: "/receipts", icon: FileCheck },
      { name: "Surat Jalan", href: "/delivery-notes", icon: Truck },
      { name: "Pengeluaran Harian", href: "/daily-expenses", icon: CreditCard },
      { name: "Stok Gudang", href: "/products", icon: Package },
      { name: "Daftar Harga", href: "/pricelist", icon: Printer },
      {
        name: "Harga dan Modal",
        href: "/internal-pricelist",
        icon: ShieldCheck,
      },
      { name: "Kontak", href: "/contacts", icon: Users },
      {
        name: "Slip Gaji / Voucher",
        href: "/salary-slips",
        icon: Banknote,
      },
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
  {
    category: "Akuntansi",
    items: [
      { name: "Buku Besar", href: "/ledger", icon: Book },
      { name: "Jurnal Manual", href: "/general-journal", icon: FileText },
      { name: "Auto-Jurnal AI", href: "/auto-journal", icon: Sparkles },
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

  if (pathname === "/login") return null;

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

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin keluar?")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/login");
    }
  };

  if (!isMounted) return null;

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
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg shadow-blue-900/20 shrink-0">
                K
              </div>
              <div className="flex flex-col animate-in fade-in duration-300 whitespace-nowrap">
                <span className="font-semibold text-sm text-white tracking-tight">
                  Sistem Koperasi
                </span>
                <span className="text-[10px] text-slate-500">
                  Koperasi Trisakti Bhakti
                </span>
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
          {menuItems.map((group, idx) => (
            <div key={idx} className="px-3">
              {!isCollapsed || mobileOpen ? (
                <p className="px-3 mb-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider animate-in fade-in duration-300">
                  {group.category}
                </p>
              ) : (
                <div className="my-2 border-t border-slate-800/50 mx-2" />
              )}

              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`group flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200 
                          ${
                            isActive
                              ? "bg-[#1f6feb]/10 text-[#58a6ff] font-medium border-l-2 border-[#1f6feb]"
                              : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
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
          ))}
        </nav>

        <div className="p-3 border-t border-slate-800">
          {!isCollapsed || mobileOpen ? (
            <div className="flex flex-col gap-1 animate-in fade-in">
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
            <div className="flex justify-center">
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
