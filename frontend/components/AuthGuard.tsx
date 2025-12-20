"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    const checkAuth = async () => {
      // 1. Cek sesi saat ini
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        setIsAuthenticated(true);
        // Jika user login tapi buka halaman login, lempar ke dashboard
        if (pathname === "/login") {
          router.replace("/");
        }
      } else {
        setIsAuthenticated(false);
        // Jika user belum login dan bukan di halaman login, lempar ke login
        if (pathname !== "/login") {
          router.replace("/login");
        }
      }
    };

    checkAuth();

    // 2. Pasang pendengar perubahan status (Login/Logout otomatis)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        setIsAuthenticated(true);
        if (pathname === "/login") router.replace("/");
      } else if (event === "SIGNED_OUT") {
        setIsAuthenticated(false);
        router.replace("/login");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [pathname, router]);

  // Tampilkan loading hanya jika belum ter-mount atau status belum jelas
  // (kecuali di halaman login, kita biarkan render formnya)
  if (!isMounted || (!isAuthenticated && pathname !== "/login")) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return <>{children}</>;
}
