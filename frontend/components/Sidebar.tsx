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
  BookOpen,
  ClipboardList,
  Store,
  LogOut,
  ChevronLeft,
  ChevronRight,
  FileText,
  CreditCard,
  Book,
  Printer,
  Truck,
  LayoutList, // Icon untuk Rekap Dapur
  ShieldCheck,
  X, // Tambah icon X untuk close di mobile
} from "lucide-react";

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
      { name: "Rekap Per Dapur", href: "/invoices/grouped", icon: LayoutList }, // <--- MENU BARU
      { name: "Surat Jalan", href: "/delivery-notes", icon: Truck },
      { name: "Pembelian", href: "/purchases", icon: CreditCard },
      { name: "Stok Gudang", href: "/products", icon: Package },
      { name: "Daftar Harga", href: "/pricelist", icon: Printer },
      {
        name: "Harga dan Modal",
        href: "/internal-pricelist",
        icon: ShieldCheck,
      },
      { name: "Kontak", href: "/contacts", icon: Users },
    ],
  },
  {
    category: "Laporan",
    items: [
      { name: "Laporan Keuangan", href: "/reports", icon: PieChart },
      { name: "Kartu Stok", href: "/reports/stock-card", icon: ClipboardList },
    ],
  },
  {
    category: "Akuntansi",
    items: [
      { name: "Buku Besar", href: "/ledger", icon: Book },
      { name: "Jurnal Manual", href: "/general-journal", icon: FileText },
    ],
  },
];

// Definisikan tipe props
interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export default function Sidebar({ mobileOpen, setMobileOpen }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Hide Sidebar on Login Page
  if (pathname === "/login") return null;

  useEffect(() => {
    const savedState = localStorage.getItem("sidebarCollapsed");
    if (savedState) setIsCollapsed(JSON.parse(savedState));
    setIsMounted(true);
  }, []);

  // Tutup sidebar mobile saat pindah halaman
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
        className={`fixed left-0 top-0 z-40 h-screen bg-[#0d1117] text-slate-300 border-r border-slate-800 flex flex-col print:hidden 
        transition-transform duration-300 ease-in-out
        ${
          /* Logic Lebar Desktop */ isCollapsed ? "md:w-[72px]" : "md:w-[240px]"
        }
        ${
          /* Logic Lebar Mobile (Selalu Full width sidebar di mobile) */ "w-[240px]"
        }
        ${
          /* Logic Responsif: Sembunyi di mobile (-translate-x-full) kecuali dibuka, Selalu muncul di Desktop (md:translate-x-0) */
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }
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

          {/* Tombol Collapse Desktop */}
          <button
            onClick={toggleSidebar}
            className={`hidden md:flex p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition items-center justify-center ${
              isCollapsed ? "w-full h-full" : ""
            }`}
          >
            {isCollapsed ? (
              <ChevronRight size={24} />
            ) : (
              <ChevronLeft size={20} />
            )}
          </button>

          {/* Tombol Close Mobile */}
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X size={20} />
          </button>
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

                        {/* Tooltip hanya muncul di Desktop saat collapsed */}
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

        {/* FOOTER (LOGOUT) */}
        <div className="p-3 border-t border-slate-800">
          {!isCollapsed || mobileOpen ? (
            <div className="flex flex-col gap-1 animate-in fade-in">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-400 hover:text-red-400 hover:bg-red-900/20 rounded-md transition"
              >
                <LogOut size={16} />
                <span>Keluar</span>
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                onClick={handleLogout}
                title="Keluar"
                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-900/20 rounded-md"
              >
                <LogOut size={20} />
              </button>
            </div>
          )}
        </div>
      </aside>

      <style jsx global>{`
        :root {
          /* Variable lebar sidebar hanya berlaku di Desktop (md) */
          --sidebar-width: ${isCollapsed ? "72px" : "240px"};
        }
      `}</style>
    </>
  );
}
