import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { DEFAULT_SITE_SETTINGS, SiteLayoutConfig } from "@/lib/coffeeData";
import fs from "fs/promises";
import path from "path";
import os from "os";

export const dynamic = "force-dynamic";

const TMP_CONFIG_PATH = path.join(os.tmpdir(), "kbh_site_layout_config.json");

// Ambil URL file gambar terbaru yang ada di dalam folder slot Supabase Storage
async function getLatestFolderImageUrl(
  folderPath: string
): Promise<string | null> {
  try {
    const { data: files, error } = await supabaseServer.storage
      .from("images")
      .list(folderPath, {
        limit: 25,
        sortBy: { column: "created_at", order: "desc" },
      });

    if (error || !Array.isArray(files)) return null;

    if (files.length === 0) {
      await supabaseServer.storage
        .from("images")
        .upload(
          `${folderPath}/slot_info.json`,
          Buffer.from(
            JSON.stringify(
              {
                folder: folderPath,
                status: "ready",
                updatedAt: Date.now(),
              },
              null,
              2
            ),
            "utf-8"
          ),
          { contentType: "application/json", cacheControl: "0", upsert: true }
        )
        .catch(() => {});
      return null;
    }

    const imageFiles = files
      .filter(
        (f) =>
          f.name &&
          !f.name.endsWith(".json") &&
          !f.name.startsWith(".") &&
          /\.(jpg|jpeg|png|webp|gif|svg|avif)$/i.test(f.name)
      )
      .sort((a, b) => {
        const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
        if (timeB !== timeA) return timeB - timeA;
        return b.name.localeCompare(a.name);
      });

    if (imageFiles.length === 0) return null;

    const latestFile = imageFiles[0];
    const fullPath = `${folderPath}/${latestFile.name}`;
    const { data } = supabaseServer.storage
      .from("images")
      .getPublicUrl(fullPath);

    if (!data?.publicUrl) return null;
    const versionTag = latestFile.updated_at || latestFile.created_at || "";
    const cleanVer = versionTag ? new Date(versionTag).getTime() : "";
    return cleanVer ? `${data.publicUrl}?v=${cleanVer}` : data.publicUrl;
  } catch {
    return null;
  }
}

// Bersihkan file gambar lama di dalam sub-folder segmen yang tidak lagi dipakai oleh URL aktif
async function cleanupUnusedSlotImages(
  folderPath: string,
  activeUrl: string | undefined
) {
  try {
    const activeFileName =
      activeUrl && activeUrl.includes(`/images/${folderPath}/`)
        ? activeUrl.split(`/images/${folderPath}/`)[1]?.split("?")[0]
        : null;

    const { data: files } = await supabaseServer.storage
      .from("images")
      .list(folderPath, { limit: 30 });

    if (Array.isArray(files) && files.length > 0) {
      const toRemove = files
        .filter(
          (f) =>
            f.name &&
            f.name !== activeFileName &&
            !f.name.endsWith(".json") &&
            !f.name.startsWith(".") &&
            f.name !== ".emptyFolderPlaceholder"
        )
        .map((f) => `${folderPath}/${f.name}`);
      if (toRemove.length > 0) {
        await supabaseServer.storage.from("images").remove(toRemove);
      }
    }
  } catch {
    // abaikan jika gagal bersih-bersih
  }
}

async function readCloudSiteSettings(): Promise<Partial<SiteLayoutConfig> | null> {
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

// Sinkronkan gambar secara langsung dari folder-folder segmentasi di Supabase Storage
async function syncFolderImagesToSettings(
  base: Partial<SiteLayoutConfig> | null
): Promise<SiteLayoutConfig> {
  const merged: SiteLayoutConfig = {
    ...DEFAULT_SITE_SETTINGS,
    ...(base || {}),
    announcement: {
      ...DEFAULT_SITE_SETTINGS.announcement,
      ...(base?.announcement || {}),
    },
    header: {
      ...DEFAULT_SITE_SETTINGS.header,
      ...(base?.header || {}),
    },
    hero: {
      ...DEFAULT_SITE_SETTINGS.hero,
      ...(base?.hero || {}),
      slides:
        Array.isArray(base?.hero?.slides) && base.hero.slides.length > 0
          ? base.hero.slides.map((s) => ({ ...s }))
          : DEFAULT_SITE_SETTINGS.hero.slides.map((s) => ({ ...s })),
    },
    intro: {
      ...DEFAULT_SITE_SETTINGS.intro,
      ...(base?.intro || {}),
      cards:
        Array.isArray(base?.intro?.cards) && base.intro.cards.length > 0
          ? base.intro.cards.map((c) => ({ ...c }))
          : DEFAULT_SITE_SETTINGS.intro.cards.map((c) => ({ ...c })),
    },
    productShowcase: {
      ...DEFAULT_SITE_SETTINGS.productShowcase,
      ...(base?.productShowcase || {}),
    },
    splitBanner: {
      ...DEFAULT_SITE_SETTINGS.splitBanner,
      ...(base?.splitBanner || {}),
    },
    footer: {
      ...DEFAULT_SITE_SETTINGS.footer,
      ...(base?.footer || {}),
    },
  };

  // Baca gambar terbaru langsung dari masing-masing folder segmentasi di Supabase secara paralel
  const [
    slideImages,
    cardImages,
    leftBannerImg,
    rightBannerImg,
    logoImg,
  ] = await Promise.all([
    Promise.all(
      merged.hero.slides.map((slide, idx) =>
        getLatestFolderImageUrl(
          `01-hero-banner/slide-${slide.id || String(idx + 1).padStart(2, "0")}`
        )
      )
    ),
    Promise.all(
      merged.intro.cards.map((_, idx) =>
        getLatestFolderImageUrl(`02-sambutan-kartu/kartu-${idx + 1}`)
      )
    ),
    getLatestFolderImageUrl("03-split-banner/banner-kiri"),
    getLatestFolderImageUrl("03-split-banner/banner-kanan"),
    getLatestFolderImageUrl("04-header-logo/logo-utama"),
  ]);

  slideImages.forEach((imgUrl, idx) => {
    if (imgUrl && merged.hero.slides[idx]) {
      merged.hero.slides[idx].image = imgUrl;
    }
  });

  cardImages.forEach((imgUrl, idx) => {
    if (imgUrl && merged.intro.cards[idx]) {
      merged.intro.cards[idx].image = imgUrl;
    }
  });

  if (leftBannerImg) {
    merged.splitBanner.leftImage = leftBannerImg;
  }
  if (rightBannerImg) {
    merged.splitBanner.rightImage = rightBannerImg;
  }
  if (logoImg) {
    merged.header.logoUrl = logoImg;
  }

  return merged;
}

export async function GET() {
  try {
    let baseConfig = await readCloudSiteSettings();
    if (!baseConfig) {
      try {
        const rawText = await fs.readFile(TMP_CONFIG_PATH, "utf-8");
        const parsed = JSON.parse(rawText);
        if (parsed && typeof parsed === "object") {
          baseConfig = parsed;
        }
      } catch {
        // abaikan
      }
    }

    const resolvedConfig = await syncFolderImagesToSettings(baseConfig);

    try {
      await fs.writeFile(
        TMP_CONFIG_PATH,
        JSON.stringify(resolvedConfig, null, 2),
        "utf-8"
      );
    } catch {
      // abaikan
    }

    return NextResponse.json(resolvedConfig, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to load site settings";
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

    const existing = await readCloudSiteSettings();

    const timestamp =
      typeof body.updatedAt === "number" && body.updatedAt > 0
        ? body.updatedAt
        : Date.now();

    const payload = {
      ...DEFAULT_SITE_SETTINGS,
      ...(existing || {}),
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
            (
              slide: { id?: string; title?: string; image?: string },
              idx: number
            ) => {
              const slideId = slide.id || String(idx + 1).padStart(2, "0");
              const slideFolder = `01-hero-banner/slide-${slideId}`;
              segmentUploads.push(
                supabaseServer.storage
                  .from("images")
                  .upload(
                    `${slideFolder}/slot_info.json`,
                    Buffer.from(
                      JSON.stringify(
                        {
                          folder: slideFolder,
                          slideId,
                          title: slide.title,
                          image: slide.image,
                          updatedAt: timestamp,
                        },
                        null,
                        2
                      ),
                      "utf-8"
                    ),
                    {
                      contentType: "application/json",
                      cacheControl: "0",
                      upsert: true,
                    }
                  ),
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
            (card: { title?: string; image?: string }, idx: number) => {
              const cardFolder = `02-sambutan-kartu/kartu-${idx + 1}`;
              segmentUploads.push(
                supabaseServer.storage
                  .from("images")
                  .upload(
                    `${cardFolder}/slot_info.json`,
                    Buffer.from(
                      JSON.stringify(
                        {
                          folder: cardFolder,
                          cardNumber: idx + 1,
                          title: card.title,
                          image: card.image,
                          updatedAt: timestamp,
                        },
                        null,
                        2
                      ),
                      "utf-8"
                    ),
                    {
                      contentType: "application/json",
                      cacheControl: "0",
                      upsert: true,
                    }
                  ),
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
          supabaseServer.storage
            .from("images")
            .upload(
              "03-split-banner/banner-kiri/slot_info.json",
              Buffer.from(
                JSON.stringify(
                  {
                    folder: "03-split-banner/banner-kiri",
                    position: "kiri",
                    badge: payload.splitBanner.leftBadge,
                    title: payload.splitBanner.leftTitle,
                    image: payload.splitBanner.leftImage,
                    updatedAt: timestamp,
                  },
                  null,
                  2
                ),
                "utf-8"
              ),
              { contentType: "application/json", cacheControl: "0", upsert: true }
            ),
          supabaseServer.storage
            .from("images")
            .upload(
              "03-split-banner/banner-kanan/slot_info.json",
              Buffer.from(
                JSON.stringify(
                  {
                    folder: "03-split-banner/banner-kanan",
                    position: "kanan",
                    badge: payload.splitBanner.rightBadge,
                    title: payload.splitBanner.rightTitle,
                    image: payload.splitBanner.rightImage,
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
          supabaseServer.storage
            .from("images")
            .upload(
              "04-header-logo/logo-utama/slot_info.json",
              Buffer.from(
                JSON.stringify(
                  {
                    folder: "04-header-logo/logo-utama",
                    brandTitle: payload.header?.brandTitle,
                    logoUrl: payload.header?.logoUrl,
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
