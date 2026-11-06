import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import fs from "fs/promises";
import path from "path";
import os from "os";

export const dynamic = "force-dynamic";

const TMP_CONFIG_PATH = path.join(os.tmpdir(), "kbh_site_layout_config.json");

// Bersihkan file gambar lama di dalam sub-folder segmen yang tidak lagi dipakai oleh URL aktif
async function cleanupUnusedSlotImages(folderPath: string, activeUrl: string | undefined) {
  if (!activeUrl || !activeUrl.includes(`/images/${folderPath}/`)) return;
  try {
    const activeFileName = activeUrl.split(`/images/${folderPath}/`)[1]?.split("?")[0];
    if (!activeFileName) return;

    const { data: files } = await supabaseServer.storage
      .from("images")
      .list(folderPath, { limit: 30 });

    if (Array.isArray(files) && files.length > 1) {
      const toRemove = files
        .filter((f) => f.name !== activeFileName && !f.name.endsWith(".json"))
        .map((f) => `${folderPath}/${f.name}`);
      if (toRemove.length > 0) {
        await supabaseServer.storage.from("images").remove(toRemove);
      }
    }
  } catch {
    // abaikan jika gagal bersih-bersih
  }
}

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
      const sorted = [...listData]
        .filter(
          (f) => f.name.startsWith("site_settings_") && f.name.endsWith(".json")
        )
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

    // 1. Simpan ke Supabase Cloud Storage (_state/site_settings_<ts>.json + per folder segmen)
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

        // Bersihkan file versi lama di '_state/'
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

      // 2. Simpan juga file JSON terpisah di masing-masing folder segmentasi Supabase
      // serta bersihkan gambar lama di tiap sub-folder yang sudah diganti agar tidak membingungkan
      const segmentUploads: Promise<unknown>[] = [];

      if (payload.hero) {
        segmentUploads.push(
          supabaseServer.storage
            .from("images")
            .upload(
              "01-hero-banner/segment_hero.json",
              Buffer.from(
                JSON.stringify(
                  { hero: payload.hero, updatedAt: timestamp },
                  null,
                  2
                ),
                "utf-8"
              ),
              { contentType: "application/json", cacheControl: "0", upsert: true }
            )
        );
        if (Array.isArray(payload.hero.slides)) {
          payload.hero.slides.forEach(
            (slide: { id?: string; image?: string }, idx: number) => {
              const slideFolder = `01-hero-banner/slide-${
                slide.id || String(idx + 1).padStart(2, "0")
              }`;
              segmentUploads.push(
                cleanupUnusedSlotImages(slideFolder, slide.image)
              );
            }
          );
        }
      }

      if (payload.intro) {
        segmentUploads.push(
          supabaseServer.storage
            .from("images")
            .upload(
              "02-sambutan-kartu/segment_intro.json",
              Buffer.from(
                JSON.stringify(
                  { intro: payload.intro, updatedAt: timestamp },
                  null,
                  2
                ),
                "utf-8"
              ),
              { contentType: "application/json", cacheControl: "0", upsert: true }
            )
        );
        if (Array.isArray(payload.intro.cards)) {
          payload.intro.cards.forEach(
            (card: { image?: string }, idx: number) => {
              const cardFolder = `02-sambutan-kartu/kartu-${idx + 1}`;
              segmentUploads.push(
                cleanupUnusedSlotImages(cardFolder, card.image)
              );
            }
          );
        }
      }

      if (payload.splitBanner) {
        segmentUploads.push(
          supabaseServer.storage
            .from("images")
            .upload(
              "03-split-banner/segment_split_banner.json",
              Buffer.from(
                JSON.stringify(
                  { splitBanner: payload.splitBanner, updatedAt: timestamp },
                  null,
                  2
                ),
                "utf-8"
              ),
              { contentType: "application/json", cacheControl: "0", upsert: true }
            ),
          cleanupUnusedSlotImages(
            "03-split-banner/banner-kiri",
            payload.splitBanner.leftImage
          ),
          cleanupUnusedSlotImages(
            "03-split-banner/banner-kanan",
            payload.splitBanner.rightImage
          )
        );
      }

      if (payload.header || payload.footer) {
        segmentUploads.push(
          supabaseServer.storage
            .from("images")
            .upload(
              "04-header-logo/segment_header_footer.json",
              Buffer.from(
                JSON.stringify(
                  {
                    header: payload.header,
                    footer: payload.footer,
                    announcement: payload.announcement,
                    productShowcase: payload.productShowcase,
                    homeSections: payload.homeSections,
                    themePreset: payload.themePreset,
                    whatsappDefaultMessage: payload.whatsappDefaultMessage,
                    updatedAt: timestamp,
                  },
                  null,
                  2
                ),
                "utf-8"
              ),
              { contentType: "application/json", cacheControl: "0", upsert: true }
            ),
          cleanupUnusedSlotImages(
            "04-header-logo/logo-utama",
            payload.header?.logoUrl
          )
        );
      }

      await Promise.allSettled(segmentUploads);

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

    // Simpan ke /tmp lokal sebagai cadangan offline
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
