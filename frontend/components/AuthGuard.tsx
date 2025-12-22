// frontend/components/AuthGuard.tsx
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
      // Kita tetap ambil sesi untuk data, tapi tidak memaksa logout
      const { data } = await supabase.auth.getSession();

      // [MODE SANTAI] Logika Redirect DIMATIKAN
      // Jika Anda ingin mengaktifkan lagi nanti, uncomment bagian ini:

      /* if (!data.session && pathname !== "/login") {
         router.push("/login");
      }
      */

      setLoading(false);
    };

    checkUser();

    // Listener auth state change
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // if (event === 'SIGNED_OUT') router.push('/login'); // Matikan juga
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [router, pathname]);

  // Tampilkan loading sebentar agar tidak flicker, lalu tampilkan konten
  if (loading) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  return <>{children}</>;
}
