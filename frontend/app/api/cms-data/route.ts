import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import fs from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

const LOCAL_CMS_PATH = path.join(process.cwd(), "data", "cms_data.json");

async function readCurrentCmsData(): Promise<Record<string, unknown>> {
  // 1. Coba baca dari file lokal data/cms_data.json
  try {
    const raw = await fs.readFile(LOCAL_CMS_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return parsed;
    }
  } catch {
    // lanjut ke Supabase Storage
  }

  // 2. Coba baca dari Supabase Storage ('images/cms_data.json')
  try {
    const { data, error } = await supabaseServer.storage
      .from("images")
      .download("cms_data.json");
    if (!error && data) {
      const text = await data.text();
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object") {
        try {
          await fs.mkdir(path.dirname(LOCAL_CMS_PATH), { recursive: true });
          await fs.writeFile(
            LOCAL_CMS_PATH,
            JSON.stringify(parsed, null, 2),
            "utf-8"
          );
        } catch {
          // abaikan jika read-only
        }
        return parsed;
      }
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
    const merged: Record<string, unknown> = {
      ...existing,
      ...body,
      updatedAt: new Date().toISOString(),
    };

    const jsonString = JSON.stringify(merged, null, 2);
    let savedLocal = false;
    let savedCloud = false;

    // 1. Simpan ke file lokal data/cms_data.json
    try {
      await fs.mkdir(path.dirname(LOCAL_CMS_PATH), { recursive: true });
      await fs.writeFile(LOCAL_CMS_PATH, jsonString, "utf-8");
      savedLocal = true;
    } catch (fsErr) {
      console.warn("Local cms_data.json write skipped:", fsErr);
    }

    // 2. Simpan ke Supabase Storage ('images/cms_data.json')
    try {
      const buffer = Buffer.from(jsonString, "utf-8");
      const { error: uploadError } = await supabaseServer.storage
        .from("images")
        .upload("cms_data.json", buffer, {
          contentType: "application/json",
          upsert: true,
        });
      if (!uploadError) {
        savedCloud = true;
      }
    } catch (cloudErr) {
      console.warn("Supabase cms_data.json upload fallback:", cloudErr);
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

