import axios from "axios";
import { supabase } from "@/lib/supabase";

const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// --- REQUEST INTERCEPTOR (Pasang Token) ---
api.interceptors.request.use(async (config) => {
  // Selalu minta session terbaru dari Supabase sebelum request
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- RESPONSE INTERCEPTOR (Handle Error) ---
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Jika Backend menolak (401)
    if (error.response?.status === 401) {
      console.warn("⚠️ Akses ditolak atau sesi habis. Redirecting...");

      // Redirect ke login jika belum di halaman login
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.includes("/login")
      ) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);
