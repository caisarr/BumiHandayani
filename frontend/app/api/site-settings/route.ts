import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import fs from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

const LOCAL_CONFIG_PATH = path.join(
  process.cwd(),
  "data",
  "site_layout_config.json"
);

export async function GET() {
  // 1. Cek file konfigurasi lokal terlebih dahulu (paling mutakhir & instan)
  try {
    const rawText = await fs.readFile(LOCAL_CONFIG_PATH, "utf-8");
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
    // Lanjut cek Supabase Storage jika file lokal belum ada
  }

  // 2. Fallback baca dari Supabase Storage ('images/site_layout_config.json')
  try {
    const { data, error } = await supabaseServer.storage
      .from("images")
      .download("site_layout_config.json");

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Not found" },
        {
          status: 404,
          headers: {
            "Cache-Control": "no-store, no-cache, must-revalidate",
          },
        }
      );
    }

    const text = await data.text();
    const config = JSON.parse(text);

    // Simpan salinannya ke lokal agar pembacaan berikutnya instan
    try {
      await fs.mkdir(path.dirname(LOCAL_CONFIG_PATH), { recursive: true });
      await fs.writeFile(
        LOCAL_CONFIG_PATH,
        JSON.stringify(config, null, 2),
        "utf-8"
      );
    } catch {
      // abaikan jika read-only
    }

    return NextResponse.json(config, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Error reading settings";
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
        { error: "Invalid JSON config payload" },
        { status: 400 }
      );
    }

    const jsonString = JSON.stringify(body, null, 2);
    let savedLocal = false;
    let savedCloud = false;

    // 1. Simpan ke file lokal data/site_layout_config.json
    try {
      await fs.mkdir(path.dirname(LOCAL_CONFIG_PATH), { recursive: true });
      await fs.writeFile(LOCAL_CONFIG_PATH, jsonString, "utf-8");
      savedLocal = true;
    } catch (fsErr) {
      console.warn("Local site_layout_config.json write skipped:", fsErr);
    }

    // 2. Simpan ke Supabase Storage ('images/site_layout_config.json')
    try {
      const buffer = Buffer.from(jsonString, "utf-8");
      const { error: uploadError } = await supabaseServer.storage
        .from("images")
        .upload("site_layout_config.json", buffer, {
          contentType: "application/json",
          upsert: true,
        });

      if (!uploadError) {
        savedCloud = true;
      }
    } catch (cloudErr) {
      console.warn("Supabase site_layout_config.json upload fallback:", cloudErr);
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
      settings: body,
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
