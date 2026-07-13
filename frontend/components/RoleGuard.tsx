"use client";
import { useRole, RoleName } from "@/lib/useRole";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2, ShieldX } from "lucide-react";

interface RoleGuardProps {
  allowedRoles: RoleName[];
  children: React.ReactNode;
  /** Jika true, tampilkan pesan "Akses Ditolak" alih-alih redirect */
  showDenied?: boolean;
}

export default function RoleGuard({ allowedRoles, children, showDenied = false }: RoleGuardProps) {
  const { role, loading, hasRole } = useRole();
  const router = useRouter();

  const allowed = hasRole(allowedRoles);

  useEffect(() => {
    if (!loading && !allowed && !showDenied) {
      router.replace("/");
    }
  }, [loading, allowed, showDenied, router]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="animate-spin text-slate-400" size={28} />
      </div>
    );
  }

  if (!allowed) {
    if (showDenied) {
      return (
        <div className="flex flex-col items-center justify-center h-64 gap-4 text-slate-500">
          <ShieldX size={48} className="text-rose-400" />
          <div className="text-center">
            <p className="font-bold text-slate-700 text-lg">Akses Ditolak</p>
            <p className="text-sm mt-1">
              Halaman ini hanya untuk:{" "}
              <span className="font-semibold text-slate-600">
                {allowedRoles.join(", ")}
              </span>
            </p>
          </div>
        </div>
      );
    }
    return null; // akan redirect via useEffect
  }

  return <>{children}</>;
}
