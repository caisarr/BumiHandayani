import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import fs from "fs/promises";
import path from "path";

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

    let localPublicUrl: string | null = null;

    // 1. Simpan ke folder public/uploads lokal agar gambar selalu tampil instan & tidak gagal saat offline
    try {
      const uploadDir = path.join(process.cwd(), "public", "uploads", cleanFolder);
      await fs.mkdir(uploadDir, { recursive: true });
      const filePath = path.join(uploadDir, uniqueName);
      await fs.writeFile(filePath, buffer);
      localPublicUrl = `/uploads/${cleanFolder}/${uniqueName}`;
    } catch (fsErr) {
      console.warn("Local filesystem write skipped (serverless environment):", fsErr);
    }

    // 2. Coba unggah juga ke Supabase Storage ('images')
    let cloudPublicUrl: string | null = null;
    try {
      const { error: uploadError } = await supabaseServer.storage
        .from("images")
        .upload(fileName, buffer, {
          contentType: file.type || "image/jpeg",
          upsert: true,
        });

      if (!uploadError) {
        const { data } = supabaseServer.storage
          .from("images")
          .getPublicUrl(fileName);
        if (data?.publicUrl) {
          cloudPublicUrl = data.publicUrl;
        }
      }
    } catch (cloudErr) {
      console.warn("Supabase storage upload fallback:", cloudErr);
    }

    // Prioritaskan URL lokal jika berhasil ditulis ke public/uploads (pasti cepat & bebas kendala jaringan),
    // atau gunakan URL Cloud Supabase jika di lingkungan serverless read-only.
    const finalUrl = localPublicUrl || cloudPublicUrl;

    if (!finalUrl) {
      return NextResponse.json(
        { error: "Gagal menyimpan file gambar ke server maupun cloud." },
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
