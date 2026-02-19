import { api } from "@/lib/axios";
import toast from "react-hot-toast";

export const downloadPdf = async (
  endpoint: string,
  filename: string = "document.pdf",
  openInNewTab: boolean = true,
) => {
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  let newWindow: Window | null = null;

  // TRICK IPAD: Buka tab baru DULUAN sebelum request ke backend
  if (openInNewTab) {
    newWindow = window.open("", "_blank");
    if (newWindow) {
      newWindow.document.write(`
        <html>
          <head><title>Memuat PDF...</title></head>
          <body style="display:flex;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;background:#f1f5f9;color:#475569;">
            <div style="text-align:center">
              <h3>Sedang menyiapkan dokumen...</h3>
              <p>Mohon tunggu sebentar.</p>
            </div>
          </body>
        </html>
      `);
    }
  }

  const loadingToast = toast.loading("Mengunduh data...");

  try {
    const response = await api.get(endpoint, {
      responseType: "blob",
    });

    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    if (openInNewTab) {
      if (newWindow) {
        newWindow.location.href = url; // Redirect tab kosong tadi ke PDF
      } else {
        // Fallback jika popup blocker sangat agresif
        window.location.href = url;
      }
    } else {
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    }

    toast.success("Dokumen terbuka!", { id: loadingToast });
  } catch (error) {
    console.error("Download Error:", error);
    toast.error("Gagal membuka PDF.", { id: loadingToast });
    if (newWindow) newWindow.close();
  }
};
