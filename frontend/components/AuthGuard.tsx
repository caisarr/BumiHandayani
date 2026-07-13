"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

const PUBLIC_PATHS = ["/login", "/role-select"];

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<"loading" | "ok" | "redirect">("loading");

  useEffect(() => {
    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const isPublic = PUBLIC_PATHS.includes(pathname);

      if (!session) {
        // Belum login sama sekali
        if (!isPublic) {
          router.replace("/login");
          setStatus("redirect");
        } else {
          setStatus("ok");
        }
        return;
      }

      // Sudah login
      if (pathname === "/login") {
        router.replace("/role-select");
        setStatus("redirect");
        return;
      }

      // Cek apakah sudah pilih role (kecuali di halaman role-select)
      if (pathname !== "/role-select") {
        const selectedRole = sessionStorage.getItem("koperasi_selected_role");
        if (!selectedRole) {
          router.replace("/role-select");
          setStatus("redirect");
          return;
        }
      }

      setStatus("ok");
    };

    check();
  }, [pathname, router]);

  if (status === "loading") {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (status === "redirect") return null;

  return <>{children}</>;
}
