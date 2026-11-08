import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import fs from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

function sanitizeFolderPath(rawFolder: string): string {
  const parts = rawFolder
    .split("/")
    .map((segment) => segment.trim().replace(/[^a-zA-Z0-9_-]/g, ""))
    .filter(Boolean);
  return parts.length > 0 ? parts.join("/") : "00-umum";
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const rawFolder = (formData.get("folder") as string) || "00-umum";

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext =
      file.name
        .split(".")
        .pop()
        ?.toLowerCase()
        .replace(/[^a-z0-9]/g, "") || "jpg";

    // Mendukung struktur sub-folder per segmentasi di Supabase (contoh: "01-hero-banner/slide-01")
    const cleanFolder = sanitizeFolderPath(rawFolder);
    const uniqueName = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 8)}.${ext}`;
    const fileName = `${cleanFolder}/${uniqueName}`;

    // 1. Unggah ke Supabase Cloud Storage ('images/<segmen>/<sub-tempat>/<nama-file>')
    let cloudPublicUrl: string | null = null;
    try {
      let { error: uploadError } = await supabaseServer.storage
        .from("images")
        .upload(fileName, buffer, {
          contentType: file.type || "image/jpeg",
          cacheControl: "3600",
          upsert: true,
        });

      // Jika bucket 'images' belum ada, buat otomatis lalu unggah ulang
      if (uploadError && uploadError.message?.toLowerCase().includes("bucket")) {
        await supabaseServer.storage.createBucket("images", { public: true });
        const retry = await supabaseServer.storage
          .from("images")
          .upload(fileName, buffer, {
            contentType: file.type || "image/jpeg",
            cacheControl: "3600",
            upsert: true,
          });
        uploadError = retry.error;
      }

      if (!uploadError) {
        // Jika ini adalah folder slot tunggal (bukan folder '/galeri' atau folder umum item baru),
        // langsung hapus file gambar lama di dalam folder tersebut agar di Supabase hanya ada 1 gambar terbaru
        const isMultiGalleryFolder =
          cleanFolder.endsWith("/galeri") ||
          cleanFolder === "00-umum" ||
          cleanFolder.endsWith("/foto-utama") ||
          cleanFolder.endsWith("/foto-kebun") ||
          cleanFolder.endsWith("/foto-sampul") ||
          cleanFolder.endsWith("/foto-profil");
        if (!isMultiGalleryFolder) {
          try {
            const { data: existingFiles } = await supabaseServer.storage
              .from("images")
              .list(cleanFolder, { limit: 50 });
            if (Array.isArray(existingFiles) && existingFiles.length > 1) {
              const oldPaths = existingFiles
                .filter(
                  (f) =>
                    f.name &&
                    f.name !== uniqueName &&
                    !f.name.endsWith(".json") &&
                    !f.name.startsWith(".")
                )
                .map((f) => `${cleanFolder}/${f.name}`);
              if (oldPaths.length > 0) {
                await supabaseServer.storage.from("images").remove(oldPaths);
              }
            }
          } catch {
            // Abaikan jika gagal cleanup file lama
          }
        }

        const { data } = supabaseServer.storage
          .from("images")
          .getPublicUrl(fileName);
        if (data?.publicUrl) {
          cloudPublicUrl = `${data.publicUrl}?v=${Date.now()}`;
        }
      } else {
        console.warn("Supabase storage upload error:", uploadError.message);
      }
    } catch (cloudErr) {
      console.warn("Supabase storage upload exception:", cloudErr);
    }

    // 2. Simpan juga salinan lokal di public/uploads/<segmen> jika berjalan di komputer lokal
    let localPublicUrl: string | null = null;
    try {
      const uploadDir = path.join(
        process.cwd(),
        "public",
        "uploads",
        ...cleanFolder.split("/")
      );
      await fs.mkdir(uploadDir, { recursive: true });
      const filePath = path.join(uploadDir, uniqueName);
      await fs.writeFile(filePath, buffer);
      localPublicUrl = `/uploads/${cleanFolder}/${uniqueName}`;
    } catch {
      // Abaikan di lingkungan serverless read-only (Vercel)
    }

    // Prioritaskan URL Cloud Supabase agar tersinkronisasi lintas device & tidak hilang saat refresh
    const finalUrl = cloudPublicUrl || localPublicUrl;

    if (!finalUrl) {
      return NextResponse.json(
        { error: "Gagal menyimpan file gambar ke Cloud maupun server." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      url: finalUrl,
      cloudUrl: cloudPublicUrl,
      localUrl: localPublicUrl,
      folder: cleanFolder,
      fileName,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    console.error("API /api/upload error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
