import axios from "axios";
import { supabase } from "@/lib/supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// REQUEST INTERCEPTOR: Selalu ambil token terbaru
api.interceptors.request.use(
  async (config) => {
    // getSession() otomatis me-refresh token jika hampir kadaluwarsa
    const { data } = await supabase.auth.getSession();

    if (data?.session?.access_token) {
      config.headers.Authorization = `Bearer ${data.session.access_token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// RESPONSE INTERCEPTOR: Handle jika token ditolak Backend
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Jika Backend menolak (401), berarti sesi benar-benar mati/salah proyek
    if (error.response?.status === 401) {
      console.warn("Sesi tidak valid atau kadaluwarsa. Logout otomatis.");
      await supabase.auth.signOut();
      localStorage.removeItem("sb-access-token");
      // Gunakan window.location agar halaman refresh total
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);
