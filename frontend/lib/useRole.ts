import { useEffect, useState } from "react";

export type RoleName =
  | "superadmin"
  | "manager"
  | "bendahara"
  | "admin_pengadaan"
  | "admin_pusat"
  | "pic_dapur";

export interface RoleDefinition {
  name: RoleName;
  display: string;
  description: string;
  color: string;
  privileged: boolean; // hanya bisa dipilih akun koperasi
}

export const ALL_ROLES: RoleDefinition[] = [
  {
    name: "superadmin",
    display: "Super Admin",
    description: "Akses penuh ke seluruh sistem",
    color: "from-slate-700 to-slate-900",
    privileged: true,
  },
  {
    name: "bendahara",
    display: "Bendahara",
    description: "Kelola invoice, piutang, hutang, approval talangan",
    color: "from-indigo-600 to-blue-700",
    privileged: true,
  },
  {
    name: "manager",
    display: "Manager",
    description: "Setujui PR, PO, dan lihat laporan keuangan",
    color: "from-violet-600 to-purple-700",
    privileged: true,
  },
  {
    name: "admin_pengadaan",
    display: "Admin Pengadaan",
    description: "Kelola supplier, PO, penerimaan barang, retur",
    color: "from-teal-600 to-emerald-700",
    privileged: true,
  },
  {
    name: "admin_pusat",
    display: "Admin Pusat",
    description: "Kelola distribusi dan surat jalan ke dapur",
    color: "from-orange-500 to-amber-600",
    privileged: false,
  },
  {
    name: "pic_dapur",
    display: "PIC Dapur",
    description: "Ajukan talangan dan retur untuk dapur Anda",
    color: "from-rose-500 to-pink-600",
    privileged: false,
  },
];

const KOPERASI_EMAIL = process.env.NEXT_PUBLIC_KOPERASI_EMAIL || "";
const SESSION_KEY = "koperasi_selected_role";

export function useRole() {
  const [role, setRoleState] = useState<RoleName | null>(null);
  const [loading, setLoading] = useState(true);
  const [picContactId, setPicContactId] = useState<number | null>(null);

  useEffect(() => {
    const checkRole = () => {
      const stored = sessionStorage.getItem(SESSION_KEY) as RoleName | null;
      setRoleState(stored);
      setLoading(false);
    };

    checkRole();
    window.addEventListener("role-changed", checkRole);
    return () => window.removeEventListener("role-changed", checkRole);
  }, []);

  // Fetch picContactId saat role = pic_dapur
  useEffect(() => {
    if (role !== "pic_dapur") {
      setPicContactId(null);
      return;
    }
    const fetchPicContact = async () => {
      try {
        const { supabase } = await import("@/lib/supabase");
        const { data: { user } } = await supabase.auth.getUser();
        if (!user?.email) return;
        const { api } = await import("@/lib/axios");
        const res = await api.get("/contacts");
        const contacts: any[] = res.data || [];
        const match = contacts.find(
          (c: any) => c.email && c.email.toLowerCase() === user.email!.toLowerCase()
        );
        if (match) setPicContactId(match.id);
      } catch {
        // silently ignore
      }
    };
    fetchPicContact();
  }, [role]);

  const isSuperAdmin =
    role === "superadmin" || role === "bendahara";

  const hasRole = (required: RoleName[]) =>
    isSuperAdmin || (role !== null && required.includes(role));

  const canAccess = (path: string) => {
    if (isSuperAdmin) return true;
    if (!role) return false;
    const required = ROLE_ACCESS[path];
    if (!required) return true;
    return required.includes(role);
  };

  return {
    role,
    primaryRole: role,
    loading,
    isSuperAdmin,
    hasRole,
    canAccess,
    picContactId,
  };
}

export function setSelectedRole(role: RoleName) {
  sessionStorage.setItem(SESSION_KEY, role);
  window.dispatchEvent(new Event("role-changed"));
}

export function clearSelectedRole() {
  sessionStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("role-changed"));
}

export function isKoperasiAccount(email: string) {
  const check = email.toLowerCase();
  return check === KOPERASI_EMAIL.toLowerCase() || check === "c4isar@gmail.com";
}

// Pemetaan route → role yang boleh akses
export const ROLE_ACCESS: Record<string, RoleName[]> = {
  "/suppliers":              ["superadmin", "admin_pengadaan", "manager"],
  "/purchase-requests":      ["superadmin", "admin_pengadaan", "manager"],
  "/purchase-orders":        ["superadmin", "admin_pengadaan", "manager"],
  "/goods-receipt":          ["superadmin", "admin_pengadaan"],
  "/surat-jalan":            ["superadmin", "admin_pusat", "manager", "admin_pengadaan"],
  "/talangan/ajukan":        ["superadmin", "pic_dapur", "admin_pusat"],
  "/talangan/persetujuan":   ["superadmin", "bendahara", "manager"],
  "/retur/ajukan":           ["superadmin", "pic_dapur", "admin_pusat"],
  "/retur/persetujuan":      ["superadmin", "admin_pengadaan", "manager"],
  "/transactions":           ["superadmin", "bendahara", "manager"],
  "/invoices/download":      ["superadmin", "bendahara", "manager"],
  "/debts":                  ["superadmin", "bendahara", "manager"],
  "/purchases":              ["superadmin", "admin_pengadaan", "bendahara"],
  "/purchases/history":      ["superadmin", "admin_pengadaan", "bendahara", "manager"],
  "/reports/trace":          ["superadmin", "manager", "admin_pengadaan"],
  "/reports/profit":         ["superadmin", "manager", "bendahara"],
  "/salary-slips":           ["superadmin", "bendahara", "manager"],
  "/products":               ["superadmin", "admin_pengadaan", "manager"],
  "/contacts":               ["superadmin", "admin_pusat", "manager"],
  "/internal-pricelist":     ["superadmin", "admin_pusat", "manager"],
  "/pricelist":              ["superadmin", "admin_pusat", "admin_pengadaan"],
  "/invoices/grouped":       ["superadmin", "bendahara", "manager", "admin_pusat"],
  "/receipts":               ["superadmin", "bendahara", "admin_pusat"],
};
