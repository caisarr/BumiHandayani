import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import fs from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "uploads";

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
    const cleanFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "uploads";
    const uniqueName = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 8)}.${ext}`;
    const fileName = `${cleanFolder}/${uniqueName}`;

    // 1. Unggah ke Supabase Cloud Storage ('images') sebagai prioritas utama
    // agar gambar dapat diakses secara permanen dari semua perangkat (HP/Laptop lain & Vercel)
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
        const { data } = supabaseServer.storage
          .from("images")
          .getPublicUrl(fileName);
        if (data?.publicUrl) {
          cloudPublicUrl = data.publicUrl;
        }
      } else {
        console.warn("Supabase storage upload error:", uploadError.message);
      }
    } catch (cloudErr) {
      console.warn("Supabase storage upload exception:", cloudErr);
    }

    // 2. Simpan juga salinan lokal di public/uploads jika berjalan di komputer lokal (offline fallback)
    let localPublicUrl: string | null = null;
    try {
      const uploadDir = path.join(process.cwd(), "public", "uploads", cleanFolder);
      await fs.mkdir(uploadDir, { recursive: true });
      const filePath = path.join(uploadDir, uniqueName);
      await fs.writeFile(filePath, buffer);
      localPublicUrl = `/uploads/${cleanFolder}/${uniqueName}`;
    } catch {
      // Abaikan di lingkungan serverless read-only (Vercel)
    }

    // WAJIB prioritaskan URL Cloud Supabase agar tersinkronisasi lintas device & tidak hilang saat refresh!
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
      fileName,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    console.error("API /api/upload error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
