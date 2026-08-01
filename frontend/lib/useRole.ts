import { useEffect, useState } from "react";

export type RoleName =
  | "superadmin"
  | "manager"
  | "keuangan"
  | "admin_pengadaan"
  | "admin_pusat"
  | "logistik_pembelian"
  | "driver"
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
    name: "keuangan",
    display: "Keuangan (Bendahara & Akuntan)",
    description: "Kelola invoice, hutang piutang, dan laporan keuangan",
    color: "from-blue-600 to-cyan-700",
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
    name: "logistik_pembelian",
    display: "Logistik & Purchasing",
    description: "Penerimaan barang, pembuatan PO, dan pengiriman ke dapur",
    color: "from-yellow-600 to-orange-700",
    privileged: true,
  },
  {
    name: "driver",
    display: "Driver Pengiriman",
    description: "Akses surat jalan pengiriman barang",
    color: "from-slate-500 to-slate-700",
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
const CONTACT_ID_KEY = "koperasi_contact_id";
const CONTACT_NAME_KEY = "koperasi_contact_name";

/**
 * Deteksi apakah email termasuk akun dapur (bukan koperasi).
 * Akun dapur menggunakan domain @koperasi.internal
 */
export function isDapurAccount(email: string): boolean {
  return email.toLowerCase().endsWith("@koperasi.internal");
}

export function useRole() {
  const [role, setRoleState] = useState<RoleName | null>(null);
  const [loading, setLoading] = useState(true);
  const [picContactId, setPicContactId] = useState<number | null>(null);
  const [picContactName, setPicContactName] = useState<string | null>(null);

  useEffect(() => {
    const checkRole = () => {
      const stored = sessionStorage.getItem(SESSION_KEY) as RoleName | null;
      setRoleState(stored);

      // Juga restore contactId dan contactName dari session
      const storedContactId = sessionStorage.getItem(CONTACT_ID_KEY);
      const storedContactName = sessionStorage.getItem(CONTACT_NAME_KEY);
      if (storedContactId) setPicContactId(parseInt(storedContactId));
      if (storedContactName) setPicContactName(storedContactName);

      setLoading(false);
    };

    checkRole();
    window.addEventListener("role-changed", checkRole);
    return () => window.removeEventListener("role-changed", checkRole);
  }, []);

  // Fetch picContactId saat role = pic_dapur
  useEffect(() => {
    if (role !== "pic_dapur") {
      // Jangan clear jika sudah ada dari session
      return;
    }

    // Cek dulu apakah sudah ada di session
    const existing = sessionStorage.getItem(CONTACT_ID_KEY);
    if (existing) {
      setPicContactId(parseInt(existing));
      setPicContactName(sessionStorage.getItem(CONTACT_NAME_KEY));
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
        if (match) {
          setPicContactId(match.id);
          setPicContactName(match.name);
          sessionStorage.setItem(CONTACT_ID_KEY, String(match.id));
          sessionStorage.setItem(CONTACT_NAME_KEY, match.name);
        }
      } catch {
        // silently ignore
      }
    };
    fetchPicContact();
  }, [role]);

  const isSuperAdmin =
    role === "superadmin" || role === "keuangan";

  const isDapur = role === "pic_dapur";

  const hasRole = (required: RoleName[]) =>
    isSuperAdmin || (role !== null && required.includes(role));

  const canAccess = (path: string) => {
    if (isSuperAdmin) return true;
    if (!role) return false;

    // Dapur hanya bisa akses route /dapur/* dan beberapa route tertentu
    if (isDapur) {
      const dapurAllowed = [
        "/dapur/dashboard",
        "/dapur/pos",
        "/dapur/penerimaan",
        "/dapur/riwayat",
        "/talangan/ajukan",
        "/retur/ajukan",
      ];
      return dapurAllowed.some(prefix => path.startsWith(prefix));
    }

    const required = ROLE_ACCESS[path];
    if (!required) return true;
    return required.includes(role);
  };

  return {
    role,
    primaryRole: role,
    loading,
    isSuperAdmin,
    isDapur,
    hasRole,
    canAccess,
    picContactId,
    picContactName,
  };
}

export function setSelectedRole(role: RoleName) {
  sessionStorage.setItem(SESSION_KEY, role);
  window.dispatchEvent(new Event("role-changed"));
}

export function setDapurSession(contactId: number, contactName: string) {
  sessionStorage.setItem(CONTACT_ID_KEY, String(contactId));
  sessionStorage.setItem(CONTACT_NAME_KEY, contactName);
}

export function clearSelectedRole() {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(CONTACT_ID_KEY);
  sessionStorage.removeItem(CONTACT_NAME_KEY);
  window.dispatchEvent(new Event("role-changed"));
}

export function isKoperasiAccount(email: string) {
  const check = email.toLowerCase();
  return check === KOPERASI_EMAIL.toLowerCase() || check === "c4isar@gmail.com" || check === "koperasitrisaktibhaktinusantar@gmail.com";
}

// Pemetaan route → role yang boleh akses
export const ROLE_ACCESS: Record<string, RoleName[]> = {
  "/suppliers":              ["superadmin", "admin_pengadaan", "manager", "logistik_pembelian"],
  "/purchase-requests":      ["superadmin", "admin_pengadaan", "manager", "logistik_pembelian"],
  "/purchase-orders":        ["superadmin", "admin_pengadaan", "manager", "logistik_pembelian"],
  "/goods-receipt":          ["superadmin", "admin_pengadaan", "logistik_pembelian"],
  "/surat-jalan":            ["superadmin", "admin_pusat", "manager", "admin_pengadaan", "driver", "logistik_pembelian"],
  "/talangan/ajukan":        ["superadmin", "pic_dapur", "admin_pusat"],
  "/talangan/persetujuan":   ["superadmin", "keuangan", "manager"],
  "/retur/ajukan":           ["superadmin", "pic_dapur", "admin_pusat"],
  "/retur/persetujuan":      ["superadmin", "admin_pengadaan", "manager"],
  "/transactions":           ["superadmin", "keuangan", "manager"],
  "/invoices/download":      ["superadmin", "keuangan", "manager"],
  "/debts":                  ["superadmin", "keuangan", "manager"],
  "/purchases":              ["superadmin", "admin_pengadaan", "keuangan", "logistik_pembelian"],
  "/purchases/history":      ["superadmin", "admin_pengadaan", "keuangan", "manager", "logistik_pembelian"],
  "/reports":                ["superadmin", "manager", "keuangan"],
  "/reports/trace":          ["superadmin", "manager", "admin_pengadaan"],
  "/reports/profit":         ["superadmin", "manager", "keuangan"],
  "/salary-slips":           ["superadmin", "keuangan", "manager"],
  "/products":               ["superadmin", "admin_pengadaan", "manager", "logistik_pembelian"],
  "/contacts":               ["superadmin", "admin_pusat", "manager"],
  "/internal-pricelist":     ["superadmin", "admin_pusat", "manager"],
  "/pricelist":              ["superadmin", "admin_pusat", "admin_pengadaan"],
  "/invoices/grouped":       ["superadmin", "keuangan", "manager", "admin_pusat"],
  "/receipts":               ["superadmin", "keuangan", "admin_pusat"],
};
