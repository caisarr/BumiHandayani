import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import {
  DEFAULT_PRODUCTS,
  DEFAULT_LOCATIONS,
  DEFAULT_STORIES,
  DEFAULT_SELLERS,
  Product,
  LocationItem,
  StoryItem,
  Seller,
} from "@/lib/coffeeData";
import fs from "fs/promises";
import path from "path";
import os from "os";

export const dynamic = "force-dynamic";

const TMP_CMS_PATH = path.join(os.tmpdir(), "kbh_cms_data.json");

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

// Ambil seluruh URL file gambar di dalam folder galeri Supabase Storage
async function getAllFolderImageUrls(folderPath: string): Promise<string[]> {
  try {
    const { data: files, error } = await supabaseServer.storage
      .from("images")
      .list(folderPath, {
        limit: 30,
        sortBy: { column: "created_at", order: "asc" },
      });

    if (error || !Array.isArray(files)) return [];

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
      return [];
    }

    return files
      .filter(
        (f) =>
          f.name &&
          !f.name.endsWith(".json") &&
          !f.name.startsWith(".") &&
          /\.(jpg|jpeg|png|webp|gif|svg|avif)$/i.test(f.name)
      )
      .map((f) => {
        const fullPath = `${folderPath}/${f.name}`;
        const { data } = supabaseServer.storage
          .from("images")
          .getPublicUrl(fullPath);
        const versionTag = f.updated_at || f.created_at || "";
        const cleanVer = versionTag ? new Date(versionTag).getTime() : "";
        return cleanVer
          ? `${data?.publicUrl}?v=${cleanVer}`
          : data?.publicUrl || "";
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Hapus file gambar lama di dalam folder slot jika ada foto baru yang disimpan di folder tersebut,
 * supaya setiap folder item/segmen di Supabase Storage tetap bersih dan hanya berisi gambar aktif.
 */
async function cleanupUnusedSlotImages(
  folderPath: string,
  activeImageUrls: (string | undefined)[]
) {
  try {
    const validUrls = activeImageUrls.filter(
      (u): u is string =>
        typeof u === "string" && u.includes(`/images/${folderPath}/`)
    );
    if (validUrls.length === 0) return;

    const activeFilenames = new Set(
      validUrls.map((u) => u.split(`/images/${folderPath}/`)[1]?.split("?")[0])
    );

    const { data: files, error } = await supabaseServer.storage
      .from("images")
      .list(folderPath, { limit: 50 });

    if (error || !Array.isArray(files) || files.length === 0) return;

    const toDelete = files
      .filter(
        (f) =>
          f.name &&
          !f.name.endsWith(".json") &&
          !f.name.startsWith(".") &&
          !activeFilenames.has(f.name) &&
          f.name !== ".emptyFolderPlaceholder"
      )
      .map((f) => `${folderPath}/${f.name}`);

    if (toDelete.length > 0) {
      await supabaseServer.storage.from("images").remove(toDelete);
    }
  } catch {
    // abaikan jika gagal cleanup
  }
}

async function readCurrentCmsData(): Promise<Record<string, unknown>> {
  // 1. Prioritaskan baca dari Supabase Cloud Storage ('_state/cms_data_<timestamp>.json')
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

async function syncCmsWithFolderImages(
  raw: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const baseProducts: Product[] =
    Array.isArray(raw.products) && raw.products.length > 0
      ? (raw.products as Product[]).map((p) => ({ ...p }))
      : DEFAULT_PRODUCTS.map((p) => ({ ...p }));

  const baseLocations: LocationItem[] =
    Array.isArray(raw.locations) && raw.locations.length > 0
      ? (raw.locations as LocationItem[]).map((l) => ({ ...l }))
      : DEFAULT_LOCATIONS.map((l) => ({ ...l }));

  const baseStories: StoryItem[] =
    Array.isArray(raw.stories) && raw.stories.length > 0
      ? (raw.stories as StoryItem[]).map((s) => ({ ...s }))
      : DEFAULT_STORIES.map((s) => ({ ...s }));

  const baseSellers: Seller[] =
    Array.isArray(raw.sellers) && raw.sellers.length > 0
      ? (raw.sellers as Seller[]).map((s) => ({ ...s }))
      : DEFAULT_SELLERS.map((s) => ({ ...s }));

  // Ambil gambar terbaru dari folder masing-masing item di Supabase Storage secara paralel
  const [resolvedProducts, resolvedLocations, resolvedStories, resolvedSellers] =
    await Promise.all([
      Promise.all(
        baseProducts.map(async (p) => {
          const [mainImg, galleryImgs] = await Promise.all([
            getLatestFolderImageUrl(`05-produk-kopi/produk-${p.id}/utama`),
            getAllFolderImageUrls(`05-produk-kopi/produk-${p.id}/galeri`),
          ]);
          const currentMain = mainImg || p.foto?.[0] || "";
          const currentGallery =
            galleryImgs.length > 0
              ? galleryImgs
              : Array.isArray(p.foto) && p.foto.length > 1
              ? p.foto.slice(1)
              : [];
          return {
            ...p,
            foto: [currentMain, ...currentGallery].filter(Boolean),
          };
        })
      ),
      Promise.all(
        baseLocations.map(async (l) => {
          const folderImg = await getLatestFolderImageUrl(
            `06-peta-kebun/kebun-${l.id}`
          );
          return folderImg ? { ...l, foto: folderImg } : l;
        })
      ),
      Promise.all(
        baseStories.map(async (s) => {
          const folderImg = await getLatestFolderImageUrl(
            `07-cerita-kopi/cerita-${s.id}`
          );
          return folderImg ? { ...s, thumbnail: folderImg } : s;
        })
      ),
      Promise.all(
        baseSellers.map(async (s) => {
          const folderImg = await getLatestFolderImageUrl(
            `08-kontak-wa/admin-${s.id}`
          );
          return folderImg ? { ...s, foto: folderImg } : s;
        })
      ),
    ]);

  return {
    ...raw,
    products: resolvedProducts,
    locations: resolvedLocations,
    stories: resolvedStories,
    sellers: resolvedSellers,
  };
}

export async function GET() {
  try {
    const rawData = await readCurrentCmsData();
    const resolvedData = await syncCmsWithFolderImages(rawData);

    return NextResponse.json(resolvedData, {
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

    const rawMerged: Record<string, unknown> = {
      ...existing,
      ...body,
      updatedAt: timestamp,
    };

    const merged = await syncCmsWithFolderImages(rawMerged);
    merged.updatedAt = timestamp;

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

        // Hapus file state versi lama di '_state/'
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

      // 2. Simpan juga file JSON per-folder segmentasi di Supabase Storage agar terstruktur rapi
      const segmentTasks: Promise<unknown>[] = [];

      if (body.products && Array.isArray(body.products)) {
        segmentTasks.push(
          supabaseServer.storage
            .from("images")
            .upload(
              "05-produk-kopi/data_produk.json",
              Buffer.from(
                JSON.stringify(
                  { products: body.products, updatedAt: timestamp },
                  null,
                  2
                ),
                "utf-8"
              ),
              { contentType: "application/json", cacheControl: "0", upsert: true }
            )
        );
        for (const p of body.products as Array<{
          id?: string;
          nama?: string;
          foto?: string[];
        }>) {
          if (p && p.id && Array.isArray(p.foto)) {
            const utamaFolder = `05-produk-kopi/produk-${p.id}/utama`;
            const galeriFolder = `05-produk-kopi/produk-${p.id}/galeri`;
            segmentTasks.push(
              supabaseServer.storage
                .from("images")
                .upload(
                  `${utamaFolder}/slot_info.json`,
                  Buffer.from(
                    JSON.stringify(
                      {
                        folder: utamaFolder,
                        productId: p.id,
                        nama: p.nama,
                        fotoUtama: p.foto[0],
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
                  `${galeriFolder}/slot_info.json`,
                  Buffer.from(
                    JSON.stringify(
                      {
                        folder: galeriFolder,
                        productId: p.id,
                        nama: p.nama,
                        galeriFotos: p.foto.slice(1),
                        updatedAt: timestamp,
                      },
                      null,
                      2
                    ),
                    "utf-8"
                  ),
                  { contentType: "application/json", cacheControl: "0", upsert: true }
                ),
              cleanupUnusedSlotImages(utamaFolder, [p.foto[0]]),
              cleanupUnusedSlotImages(galeriFolder, p.foto.slice(1))
            );
          }
        }
      }

      if (body.locations && Array.isArray(body.locations)) {
        segmentTasks.push(
          supabaseServer.storage
            .from("images")
            .upload(
              "06-peta-kebun/data_lokasi_kebun.json",
              Buffer.from(
                JSON.stringify(
                  { locations: body.locations, updatedAt: timestamp },
                  null,
                  2
                ),
                "utf-8"
              ),
              { contentType: "application/json", cacheControl: "0", upsert: true }
            )
        );
        for (const l of body.locations as Array<{
          id?: string;
          nama_kebun?: string;
          foto?: string;
        }>) {
          if (l && l.id) {
            const kebunFolder = `06-peta-kebun/kebun-${l.id}`;
            segmentTasks.push(
              supabaseServer.storage
                .from("images")
                .upload(
                  `${kebunFolder}/slot_info.json`,
                  Buffer.from(
                    JSON.stringify(
                      {
                        folder: kebunFolder,
                        locationId: l.id,
                        nama_kebun: l.nama_kebun,
                        foto: l.foto,
                        updatedAt: timestamp,
                      },
                      null,
                      2
                    ),
                    "utf-8"
                  ),
                  { contentType: "application/json", cacheControl: "0", upsert: true }
                ),
              cleanupUnusedSlotImages(kebunFolder, [l.foto])
            );
          }
        }
      }

      if (body.stories && Array.isArray(body.stories)) {
        segmentTasks.push(
          supabaseServer.storage
            .from("images")
            .upload(
              "07-cerita-kopi/data_cerita_kopi.json",
              Buffer.from(
                JSON.stringify(
                  { stories: body.stories, updatedAt: timestamp },
                  null,
                  2
                ),
                "utf-8"
              ),
              { contentType: "application/json", cacheControl: "0", upsert: true }
            )
        );
        for (const s of body.stories as Array<{
          id?: string;
          judul?: string;
          thumbnail?: string;
        }>) {
          if (s && s.id) {
            const ceritaFolder = `07-cerita-kopi/cerita-${s.id}`;
            segmentTasks.push(
              supabaseServer.storage
                .from("images")
                .upload(
                  `${ceritaFolder}/slot_info.json`,
                  Buffer.from(
                    JSON.stringify(
                      {
                        folder: ceritaFolder,
                        storyId: s.id,
                        judul: s.judul,
                        thumbnail: s.thumbnail,
                        updatedAt: timestamp,
                      },
                      null,
                      2
                    ),
                    "utf-8"
                  ),
                  { contentType: "application/json", cacheControl: "0", upsert: true }
                ),
              cleanupUnusedSlotImages(ceritaFolder, [s.thumbnail])
            );
          }
        }
      }

      if (body.sellers && Array.isArray(body.sellers)) {
        segmentTasks.push(
          supabaseServer.storage
            .from("images")
            .upload(
              "08-kontak-wa/data_kontak_wa.json",
              Buffer.from(
                JSON.stringify(
                  { sellers: body.sellers, updatedAt: timestamp },
                  null,
                  2
                ),
                "utf-8"
              ),
              { contentType: "application/json", cacheControl: "0", upsert: true }
            )
        );
        for (const s of body.sellers as Array<{
          id?: string;
          nama?: string;
          foto?: string;
        }>) {
          if (s && s.id) {
            const adminFolder = `08-kontak-wa/admin-${s.id}`;
            segmentTasks.push(
              supabaseServer.storage
                .from("images")
                .upload(
                  `${adminFolder}/slot_info.json`,
                  Buffer.from(
                    JSON.stringify(
                      {
                        folder: adminFolder,
                        sellerId: s.id,
                        nama: s.nama,
                        foto: s.foto,
                        updatedAt: timestamp,
                      },
                      null,
                      2
                    ),
                    "utf-8"
                  ),
                  { contentType: "application/json", cacheControl: "0", upsert: true }
                ),
              cleanupUnusedSlotImages(adminFolder, [s.foto])
            );
          }
        }
      }

      await Promise.allSettled(segmentTasks);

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

    // Simpan ke /tmp lokal sebagai cadangan offline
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
