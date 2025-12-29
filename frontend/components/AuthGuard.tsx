"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const isLoginPage = pathname === "/login";

      if (!session) {
        // BELUM LOGIN
        if (!isLoginPage) {
          // Jika mencoba buka halaman lain, tendang ke Login
          router.replace("/login");
        } else {
          // Jika memang buka Login, izinkan
          setAuthorized(true);
        }
      } else {
        // SUDAH LOGIN
        if (isLoginPage) {
          // Jika iseng buka Login lagi, kembalikan ke Dashboard
          router.replace("/");
        } else {
          setAuthorized(true);
        }
      }
      setLoading(false);
    };

    checkUser();
  }, [pathname, router]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // Sembunyikan konten jika belum authorized (sedang redirect)
  if (!authorized) return null;

  return <>{children}</>;
}
