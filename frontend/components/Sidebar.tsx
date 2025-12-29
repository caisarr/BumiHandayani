"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  Settings,
  FileText,
} from "lucide-react";

const menuItems = [
  {
    category: "Utama",
    items: [
      { name: "Dashboard", href: "/", icon: LayoutDashboard },
      { name: "Kasir (POS)", href: "/pos", icon: Store },
    ],
  },
  {
    category: "Operasional",
    items: [
      { name: "Penjualan", href: "/transactions", icon: ShoppingCart },
      { name: "Pembelian", href: "/purchases", icon: Package }, // Icon package lebih cocok disini
      { name: "Stok Gudang", href: "/products", icon: Package },
      { name: "Kontak", href: "/contacts", icon: Users },
    ],
  },
  {
    category: "Laporan",
    items: [
      { name: "Keuangan", href: "/reports", icon: PieChart },
      { name: "Kartu Stok", href: "/reports/stock-card", icon: ClipboardList },
    ],
  },
  {
    category: "Akuntansi",
    items: [
      { name: "Buku Besar", href: "/ledger", icon: BookOpen },
      { name: "Jurnal Umum", href: "/general-journal", icon: FileText },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Efek untuk load state collapse dari localStorage agar user preference tersimpan
  useEffect(() => {
    const savedState = localStorage.getItem("sidebarCollapsed");
    if (savedState) setIsCollapsed(JSON.parse(savedState));
    setIsMounted(true);
  }, []);

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem("sidebarCollapsed", JSON.stringify(newState));
  };

  // Mencegah hydration mismatch
  if (!isMounted) return null;

  return (
    <>
      {/* SIDEBAR CONTAINER 
         Style ala GitHub: bg-[#0d1117] (Dark Dimmed), Border kanan halus
      */}
      <aside
        className={`fixed left-0 top-0 z-40 h-screen bg-[#0d1117] text-slate-300 border-r border-slate-800 transition-all duration-300 ease-in-out flex flex-col ${
          isCollapsed ? "w-[72px]" : "w-[240px]"
        }`}
      >
        {/* HEADER: Logo & Brand */}
        <div
          className={`h-16 flex items-center ${
            isCollapsed ? "justify-center" : "justify-between px-4"
          } border-b border-slate-800`}
        >
          <div className="flex items-center gap-3">
            {/* Logo Koperasi - GitHub style usually has a round logo */}
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg shadow-blue-900/20">
              K
            </div>
            {!isCollapsed && (
              <div className="flex flex-col animate-in fade-in duration-300">
                <span className="font-semibold text-sm text-white tracking-tight">
                  Koperasi MBG
                </span>
                <span className="text-[10px] text-slate-500">v1.0.0</span>
              </div>
            )}
          </div>

          {/* Toggle Button (Hanya muncul di header saat expanded) */}
          {!isCollapsed && (
            <button
              onClick={toggleSidebar}
              className="p-1 rounded-md hover:bg-slate-800 text-slate-500 hover:text-white transition"
            >
              <ChevronLeft size={16} />
            </button>
          )}
        </div>

        {/* SCROLLABLE MENU */}
        <nav className="flex-1 overflow-y-auto py-4 space-y-6 custom-scrollbar">
          {menuItems.map((group, idx) => (
            <div key={idx} className="px-3">
              {/* Category Label */}
              {!isCollapsed ? (
                <p className="px-3 mb-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  {group.category}
                </p>
              ) : (
                // Divider jika collapsed
                <div className="my-2 border-t border-slate-800/50 mx-2" />
              )}

              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={isCollapsed ? item.name : ""}
                        className={`group flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200 
                          ${
                            isActive
                              ? "bg-[#1f6feb]/10 text-[#58a6ff] font-medium border-l-2 border-[#1f6feb]" // GitHub Blue Accent
                              : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                          } 
                          ${isCollapsed ? "justify-center px-0 py-3" : ""}
                        `}
                      >
                        <item.icon
                          size={18}
                          className={`${
                            isActive
                              ? "text-[#58a6ff]"
                              : "text-slate-500 group-hover:text-slate-300"
                          }`}
                        />

                        {!isCollapsed && (
                          <span className="truncate">{item.name}</span>
                        )}

                        {/* Tooltip Hover Effect untuk Collapsed Mode */}
                        {isCollapsed && (
                          <div className="absolute left-14 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition z-50 whitespace-nowrap border border-slate-700 shadow-xl">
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

        {/* FOOTER */}
        <div className="p-3 border-t border-slate-800">
          {isCollapsed ? (
            <button
              onClick={toggleSidebar}
              className="w-full flex justify-center p-2 rounded-md hover:bg-slate-800 text-slate-400 transition"
            >
              <ChevronRight size={18} />
            </button>
          ) : (
            <div className="flex flex-col gap-1">
              <button className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition">
                <Settings size={16} />
                <span>Pengaturan</span>
              </button>
              <button className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-400 hover:text-red-400 hover:bg-red-900/20 rounded-md transition">
                <LogOut size={16} />
                <span>Keluar</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* PENTING: STYLE INI UNTUK MENGGESER KONTEN UTAMA
         Kita inject style global CSS variable agar layout.tsx tahu lebar sidebar
      */}
      <style jsx global>{`
        :root {
          --sidebar-width: ${isCollapsed ? "72px" : "240px"};
        }
        /* Mengubah class utilitas Tailwind pada body/main secara dinamis */
        main,
        body > div > div {
          transition: margin-left 0.3s ease-in-out;
          margin-left: var(--sidebar-width);
        }
      `}</style>
    </>
  );
}
