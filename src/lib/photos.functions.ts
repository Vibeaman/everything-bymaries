import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { photoSchema } from "./product-photos";

// Lets the admin page tell the owner whether Supabase is connected yet.
export const getAdminStatus = createServerFn({ method: "GET" }).handler(async () => ({
  supabaseReady: Boolean(process.env["SUPABASE_URL"] && process.env["SUPABASE_PUBLISHABLE_KEY"] && process.env["SUPABASE_SERVICE_ROLE_KEY"]),
}));

export const readPhotoSets = createServerFn({ method: "GET" }).handler(async () => {
  const { getSupabasePublic, getSupabaseAdmin } = await import("@/integrations/supabase/client.server");
  const client = getSupabasePublic();
  // Until Supabase is configured, the public shop falls back to the bundled catalog pictures.
  if (!client) {
    console.warn("Supabase is not configured; showing bundled catalog pictures.");
    return [];
  }
  const { data, error } = await client.from("product_photo_sets").select("product_id, photos, description");
  if (error) {
    // Don't take the whole storefront down if the table is missing or unreachable.
    console.error("Could not load saved pictures:", error.message);
    return [];
  }
  const sets = (data ?? []).map((row) => ({ product_id: row.product_id, description: row.description, photos: z.array(photoSchema).parse(row.photos) }));
  const paths = [...new Set(sets.flatMap((s) => s.photos.flatMap((p) => p.path ? [p.path] : [])))];
  if (!paths.length) return sets;
  // Only publicly listed catalog paths are signed; no caller-supplied path is accepted.
  const signed = await getSupabaseAdmin().storage.from("product-pictures").createSignedUrls(paths, 3600);
  if (signed.error) throw new Error("Could not load product pictures.");
  const base = process.env["SUPABASE_URL"] ?? "";
  const browserBase = import.meta.env["VITE_SUPABASE_URL"];
  return sets.map((s) => ({ ...s, photos: s.photos.map((p) => {
    if (!p.path) return p;
    const url = signed.data?.find((v) => v.path === p.path)?.signedUrl;
    if (!url) throw new Error("A saved picture is unavailable.");
    return { ...p, url: browserBase && base ? url.replace(base, browserBase) : url };
  }) }));
});

// The admin page has no sign-in, so these server functions use the service-role client.
// Anyone who can reach /admin can change pictures and descriptions.
const IMAGE_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;
const BUCKET = "product-pictures";

function requireOwnedPath(productId: string, path: string) {
  if (!path.startsWith(`${productId}/`) || path.includes("..")) throw new Error("Invalid picture.");
}

async function requireProduct(productId: string) {
  const { findProduct } = await import("./catalog-data.server");
  const product = await findProduct(productId);
  if (!product) throw new Error("Product not found.");
  return product;
}

export const createUploadTargets = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({
    productId: z.string(),
    files: z.array(z.object({ type: z.enum(["image/jpeg", "image/png", "image/webp"]) })).min(1).max(20),
  }).parse(input))
  .handler(async ({ data }) => {
    const product = await requireProduct(data.productId);
    const { getSupabaseAdmin } = await import("@/integrations/supabase/client.server");
    const supabaseAdmin = getSupabaseAdmin();
    return Promise.all(data.files.map(async (file) => {
      const path = `${product.id}/${crypto.randomUUID()}.${IMAGE_TYPES[file.type]}`;
      const { data: signed, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUploadUrl(path);
      if (error || !signed) throw new Error("Could not prepare the upload. Please try again.");
      return { path, token: signed.token };
    }));
  });

export const deletePictures = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ productId: z.string(), paths: z.array(z.string()).min(1).max(20) }).parse(input))
  .handler(async ({ data }) => {
    const product = await requireProduct(data.productId);
    data.paths.forEach((path) => requireOwnedPath(product.id, path));
    const { getSupabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await getSupabaseAdmin().storage.from(BUCKET).remove(data.paths);
    if (error) throw new Error("Could not delete the stored picture.");
    return { success: true };
  });

export const saveDescription = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ productId: z.string(), description: z.string() }).parse(input))
  .handler(async ({ data }) => {
    const product = await requireProduct(data.productId);
    const { getSupabaseAdmin } = await import("@/integrations/supabase/client.server");
    const supabaseAdmin = getSupabaseAdmin();
    // Initialize only missing overrides; never overwrite an existing picture gallery.
    const initial = await supabaseAdmin.from("product_photo_sets").upsert({
      product_id: product.id, photos: product.image ? [{ url: product.image, path: null }] : [],
    }, { onConflict: "product_id", ignoreDuplicates: true });
    if (initial.error) throw new Error("Could not save description. Please try again.");
    const result = await supabaseAdmin.from("product_photo_sets").update({
      description: data.description, updated_at: new Date().toISOString(),
    }).eq("product_id", product.id);
    if (result.error) throw new Error("Could not save description. Please try again.");
    return { success: true };
  });

export const savePhotoSet = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ productId: z.string(), photos: z.array(photoSchema) }).parse(input))
  .handler(async ({ data }) => {
    const product = await requireProduct(data.productId);
    for (const photo of data.photos) {
      if (photo.path) requireOwnedPath(product.id, photo.path);
      else if (!product.image || photo.url !== product.image) throw new Error("Invalid original picture.");
    }
    const photos = data.photos.map((p) => ({ url: p.path ? "" : p.url, path: p.path }));
    const { getSupabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await getSupabaseAdmin().from("product_photo_sets").upsert({ product_id: product.id, photos, updated_at: new Date().toISOString() });
    if (error) throw new Error("Could not save pictures. Please try again.");
    return { success: true };
  });
