import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import fs from "fs/promises";
import path from "path";
import os from "os";

export const dynamic = "force-dynamic";

// Gunakan folder sementara OS (/tmp) HANYA sebagai cadangan ketika offline.
// JANGAN membaca dari process.cwd()/data karena di Vercel file Git bersifat statis/read-only
// dan akan menimpa perubahan terbaru dari Cloud setiap kali halaman di-refresh.
const TMP_CONFIG_PATH = path.join(os.tmpdir(), "kbh_site_layout_config.json");

async function readCloudSiteSettings(): Promise<Record<string, unknown> | null> {
  try {
    // 1. Cari file state ber-timestamp terbaru di folder '_state/' (bebas cache CDN 100%)
    const { data: listData, error: listErr } = await supabaseServer.storage
      .from("images")
      .list("_state", {
        limit: 10,
        search: "site_settings_",
        sortBy: { column: "name", order: "desc" },
      });

    if (!listErr && Array.isArray(listData) && listData.length > 0) {
      // Urutkan secara eksplisit dari nama file terbaru (site_settings_<timestamp>.json)
      const sorted = [...listData]
        .filter((f) => f.name.startsWith("site_settings_") && f.name.endsWith(".json"))
        .sort((a, b) => b.name.localeCompare(a.name));

      if (sorted.length > 0) {
        const latestPath = `_state/${sorted[0].name}`;
        const { data, error } = await supabaseServer.storage
          .from("images")
          .download(latestPath);
        if (!error && data) {
          const text = await data.text();
          const parsed = JSON.parse(text);
          if (parsed && typeof parsed === "object") {
            return parsed;
          }
        }
      }
    }

    // 2. Fallback ke file lama 'site_layout_config.json' jika belum ada di '_state/'
    const { data, error } = await supabaseServer.storage
      .from("images")
      .download("site_layout_config.json");

    if (!error && data) {
      const text = await data.text();
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object") {
        return parsed;
      }
    }
  } catch {
    // Lanjut ke fallback lokal jika offline
  }
  return null;
}

export async function GET() {
  // 1. Prioritaskan membaca dari Supabase Cloud agar semua device mendapat data terbaru
  const cloudConfig = await readCloudSiteSettings();
  if (cloudConfig) {
    try {
      await fs.writeFile(
        TMP_CONFIG_PATH,
        JSON.stringify(cloudConfig, null, 2),
        "utf-8"
      );
    } catch {
      // abaikan
    }

    return NextResponse.json(cloudConfig, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  }

  // 2. Fallback baca dari /tmp lokal jika sedang offline
  try {
    const rawText = await fs.readFile(TMP_CONFIG_PATH, "utf-8");
    const parsed = JSON.parse(rawText);
    if (parsed && typeof parsed === "object") {
      return NextResponse.json(parsed, {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      });
    }
  } catch {
    // Belum ada cache lokal
  }

  return NextResponse.json(
    { error: "Not found" },
    {
      status: 404,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON config payload" },
        { status: 400 }
      );
    }

    const timestamp =
      typeof body.updatedAt === "number" && body.updatedAt > 0
        ? body.updatedAt
        : Date.now();

    const payload = {
      ...body,
      updatedAt: timestamp,
    };

    const jsonString = JSON.stringify(payload, null, 2);
    let savedLocal = false;
    let savedCloud = false;

    // 1. Simpan ke Supabase Cloud Storage dengan nama ber-timestamp (_state/site_settings_<ts>.json)
    // agar CDN tidak pernah menyajikan cache lama saat di-refresh atau dibuka di perangkat lain
    try {
      const buffer = Buffer.from(jsonString, "utf-8");
      const versionedPath = `_state/site_settings_${timestamp}.json`;

      const { error: uploadVersionedErr } = await supabaseServer.storage
        .from("images")
        .upload(versionedPath, buffer, {
          contentType: "application/json",
          cacheControl: "0",
          upsert: true,
        });

      if (!uploadVersionedErr) {
        savedCloud = true;

        // Bersihkan file versi lama di '_state/' agar storage tetap rapi
        const { data: oldFiles } = await supabaseServer.storage
          .from("images")
          .list("_state", {
            limit: 25,
            search: "site_settings_",
          });

        if (Array.isArray(oldFiles) && oldFiles.length > 1) {
          const toRemove = oldFiles
            .filter(
              (f) =>
                f.name.startsWith("site_settings_") &&
                `_state/${f.name}` !== versionedPath
            )
            .map((f) => `_state/${f.name}`);
          if (toRemove.length > 0) {
            await supabaseServer.storage.from("images").remove(toRemove);
          }
        }
      }

      // Perbarui juga file root 'site_layout_config.json' sebagai cadangan kompatibilitas
      await supabaseServer.storage
        .from("images")
        .upload("site_layout_config.json", buffer, {
          contentType: "application/json",
          cacheControl: "0",
          upsert: true,
        });
    } catch (cloudErr) {
      console.warn("Supabase site_settings upload error:", cloudErr);
    }

    // 2. Simpan ke /tmp lokal sebagai cadangan offline
    try {
      await fs.writeFile(TMP_CONFIG_PATH, jsonString, "utf-8");
      savedLocal = true;
    } catch {
      // abaikan
    }

    if (!savedLocal && !savedCloud) {
      return NextResponse.json(
        { error: "Failed to persist site settings" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      savedLocal,
      savedCloud,
      settings: payload,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Internal Server Error";
    console.error("API /api/site-settings PUT error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return PUT(req);
}
