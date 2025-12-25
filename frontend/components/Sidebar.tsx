"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  FileText,
  Users,
  Calculator,
  BookOpen,
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Kasir / POS", href: "/pos", icon: Calculator },
    { name: "Riwayat Transaksi", href: "/transactions", icon: ShoppingCart },
    { name: "Stok Produk", href: "/products", icon: Package },
    { name: "Pelanggan", href: "/contacts", icon: Users },
    { name: "Laporan Keuangan", href: "/reports", icon: FileText },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col hidden md:flex border-r border-slate-800 sticky top-0 h-screen">
      {/* Header Logo */}
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-2xl font-black text-amber-500 tracking-tight">
          KOPERASI
          <br />
          <span className="text-white">DAPUR MBG</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Sistem Akuntansi Terintegrasi
        </p>
      </div>

      {/* Navigasi */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? "bg-amber-600 text-white font-bold shadow-lg shadow-amber-900/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <item.icon
                size={20}
                className={`${
                  isActive
                    ? "text-white"
                    : "text-slate-500 group-hover:text-amber-400"
                } transition-colors`}
              />
              <span className="text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 text-center">
        <p className="text-[10px] text-slate-600">v1.0.0 Production</p>
      </div>
    </aside>
  );
}
