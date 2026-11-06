import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import fs from "fs/promises";
import path from "path";
import os from "os";

export const dynamic = "force-dynamic";

// Gunakan folder sementara OS (/tmp) HANYA sebagai cadangan ketika offline.
const TMP_CMS_PATH = path.join(os.tmpdir(), "kbh_cms_data.json");

async function readCurrentCmsData(): Promise<Record<string, unknown>> {
  // 1. Prioritaskan baca dari Supabase Cloud Storage ('_state/cms_data_<timestamp>.json')
  // agar bebas cache CDN dan selalu sinkron di semua perangkat (HP/Laptop & Vercel)
  try {
    const { data: listData, error: listErr } = await supabaseServer.storage
      .from("images")
      .list("_state", {
        limit: 10,
        search: "cms_data_",
        sortBy: { column: "name", order: "desc" },
      });

    if (!listErr && Array.isArray(listData) && listData.length > 0) {
      const sorted = [...listData]
        .filter((f) => f.name.startsWith("cms_data_") && f.name.endsWith(".json"))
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
            try {
              await fs.writeFile(
                TMP_CMS_PATH,
                JSON.stringify(parsed, null, 2),
                "utf-8"
              );
            } catch {
              // abaikan
            }
            return parsed;
          }
        }
      }
    }

    // 2. Fallback ke file lama 'cms_data.json' jika belum ada di '_state/'
    const { data, error } = await supabaseServer.storage
      .from("images")
      .download("cms_data.json");
    if (!error && data) {
      const text = await data.text();
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object") {
        try {
          await fs.writeFile(
            TMP_CMS_PATH,
            JSON.stringify(parsed, null, 2),
            "utf-8"
          );
        } catch {
          // abaikan
        }
        return parsed;
      }
    }
  } catch {
    // lanjut ke fallback lokal jika offline
  }

  // 3. Fallback baca dari /tmp lokal jika sedang offline
  try {
    const raw = await fs.readFile(TMP_CMS_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return parsed;
    }
  } catch {
    // abaikan
  }

  return {};
}

export async function GET() {
  try {
    const data = await readCurrentCmsData();
    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { empty: true },
        {
          status: 200,
          headers: {
            "Cache-Control": "no-store, no-cache, must-revalidate",
          },
        }
      );
    }

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to read CMS data";
    return NextResponse.json(
      { error: message },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid payload" },
        { status: 400 }
      );
    }

    const existing = await readCurrentCmsData();
    const timestamp =
      typeof body.updatedAt === "number" && body.updatedAt > 0
        ? body.updatedAt
        : Date.now();

    const merged: Record<string, unknown> = {
      ...existing,
      ...body,
      updatedAt: timestamp,
    };

    const jsonString = JSON.stringify(merged, null, 2);
    let savedLocal = false;
    let savedCloud = false;

    // 1. Simpan ke Supabase Cloud Storage ('_state/cms_data_<timestamp>.json')
    try {
      const buffer = Buffer.from(jsonString, "utf-8");
      const versionedPath = `_state/cms_data_${timestamp}.json`;

      const { error: uploadVersionedErr } = await supabaseServer.storage
        .from("images")
        .upload(versionedPath, buffer, {
          contentType: "application/json",
          cacheControl: "0",
          upsert: true,
        });

      if (!uploadVersionedErr) {
        savedCloud = true;

        // Hapus file state versi lama di '_state/' agar tetap bersih
        const { data: oldFiles } = await supabaseServer.storage
          .from("images")
          .list("_state", {
            limit: 25,
            search: "cms_data_",
          });

        if (Array.isArray(oldFiles) && oldFiles.length > 1) {
          const toRemove = oldFiles
            .filter(
              (f) =>
                f.name.startsWith("cms_data_") &&
                `_state/${f.name}` !== versionedPath
            )
            .map((f) => `_state/${f.name}`);
          if (toRemove.length > 0) {
            await supabaseServer.storage.from("images").remove(toRemove);
          }
        }
      }

      // Perbarui juga 'cms_data.json' untuk kompatibilitas
      await supabaseServer.storage
        .from("images")
        .upload("cms_data.json", buffer, {
          contentType: "application/json",
          cacheControl: "0",
          upsert: true,
        });
    } catch (cloudErr) {
      console.warn("Supabase cms_data upload error:", cloudErr);
    }

    // 2. Simpan ke /tmp lokal sebagai cadangan offline
    try {
      await fs.writeFile(TMP_CMS_PATH, jsonString, "utf-8");
      savedLocal = true;
    } catch {
      // abaikan
    }

    return NextResponse.json({
      success: true,
      savedLocal,
      savedCloud,
      data: merged,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Internal Server Error";
    console.error("API /api/cms-data PUT error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return PUT(req);
}
