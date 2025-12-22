"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getSession();

      // Jika tidak ada session & bukan di halaman login -> tendang ke login
      if (!data.session && pathname !== "/login") {
        router.push("/login");
      }
      // Jika ada session tapi buka halaman login -> tendang ke dashboard
      else if (data.session && pathname === "/login") {
        router.push("/");
      }

      setLoading(false);
    };

    checkUser();

    // Listener auth state change (Logout tiba-tiba)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_OUT") router.push("/login");
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [router, pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-400 font-medium">Memuat Sistem...</p>
      </div>
    );
  }

  return <>{children}</>;
}
