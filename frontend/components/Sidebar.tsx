"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation"; // Import useRouter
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
  CreditCard,
  Book,
  Printer,
  Truck,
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
      { name: "Surat Jalan", href: "/delivery-notes", icon: Truck },
      { name: "Pembelian", href: "/purchases", icon: CreditCard },
      { name: "Stok Gudang", href: "/products", icon: Package },
      { name: "Daftar Harga", href: "/pricelist", icon: Printer },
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

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter(); // Initialize Router
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Hide Sidebar on Login Page
  if (pathname === "/login") return null;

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

  // --- LOGOUT FUNCTION ---
  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin keluar?")) {
      // 1. Hapus Sesi
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // 2. Redirect ke Login
      router.push("/login");
    }
  };

  if (!isMounted) return null;

  return (
    <>
      <aside
        className={`fixed left-0 top-0 z-40 h-screen bg-[#0d1117] text-slate-300 border-r border-slate-800 transition-all duration-300 ease-in-out flex flex-col print:hidden ${
          isCollapsed ? "w-[72px]" : "w-[240px]"
        }`}
      >
        {/* HEADER */}
        <div
          className={`h-16 flex items-center border-b border-slate-800 transition-all ${
            isCollapsed ? "justify-center px-0" : "justify-between px-4"
          }`}
        >
          {!isCollapsed && (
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
          <button
            onClick={toggleSidebar}
            className={`p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition flex items-center justify-center ${
              isCollapsed ? "w-full h-full" : ""
            }`}
          >
            {isCollapsed ? (
              <ChevronRight size={24} />
            ) : (
              <ChevronLeft size={20} />
            )}
          </button>
        </div>

        {/* MENU */}
        <nav className="flex-1 overflow-y-auto py-4 space-y-6 custom-scrollbar">
          {menuItems.map((group, idx) => (
            <div key={idx} className="px-3">
              {!isCollapsed ? (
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
                          ${isCollapsed ? "justify-center px-0 py-3" : ""}
                        `}
                      >
                        <item.icon
                          size={isCollapsed ? 20 : 18}
                          className={`${
                            isActive
                              ? "text-[#58a6ff]"
                              : "text-slate-500 group-hover:text-slate-300"
                          }`}
                        />

                        {!isCollapsed && (
                          <span className="truncate">{item.name}</span>
                        )}

                        {isCollapsed && (
                          <div className="absolute left-16 bg-slate-800 text-white text-xs px-2 py-1.5 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap border border-slate-700 shadow-xl">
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
          {!isCollapsed ? (
            <div className="flex flex-col gap-1 animate-in fade-in">
              <button
                onClick={handleLogout} // <-- Attach Logout Here
                className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-400 hover:text-red-400 hover:bg-red-900/20 rounded-md transition"
              >
                <LogOut size={16} />
                <span>Keluar</span>
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                onClick={handleLogout} // <-- Attach Logout Here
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
          --sidebar-width: ${isCollapsed ? "72px" : "240px"};
        }
      `}</style>
    </>
  );
}
