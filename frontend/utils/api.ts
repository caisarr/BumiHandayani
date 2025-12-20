import axios from "axios";

// 1. Buat instance Axios
const api = axios.create({
  // Ganti URL ini sesuai port backend Anda!
  // Node.js biasanya port 5000 atau 8080. Python biasanya 8000.
  baseURL: "http://localhost:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// 2. Interceptor Request (Otomatis pasang Token)
// Ini agar Anda tidak perlu memasang header token manual di setiap request biasa
api.interceptors.request.use(
  (config) => {
    // Ambil token dari localStorage jika ada
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 3. Interceptor Response (Opsional: Handle jika token expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Jika backend membalas 401 (Unauthorized), bisa logout otomatis
    if (error.response && error.response.status === 401) {
      // console.log("Token expired or invalid");
      // Opsional: localStorage.removeItem('token');
      // Opsional: window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
