import axios from "axios";
import { supabase } from "@/lib/supabase";

const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// --- PERBAIKAN: Gunakan 'export const' ---
// Ini memungkinkan import menggunakan kurung kurawal: import { api } from ...
export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

// Interceptor Request: Menyisipkan Token Supabase
api.interceptors.request.use(async (config) => {
  // Menggunakan getSession() agar token selalu fresh (bahkan setelah login)
  const { data } = await supabase.auth.getSession();

  if (data.session?.access_token) {
    config.headers.Authorization = `Bearer ${data.session.access_token}`;
  }
  return config;
});

// Interceptor Response: Handle Token Expired (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.includes("/login")
      ) {
        // Redirect ke login jika sesi habis
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);
