import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState, type FormEvent } from "react";
import { Plus, Search, Trash2, ImageIcon, X, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductPicture } from "@/components/product-picture";
import { catalogQuery } from "@/lib/catalog-query";
import type { Category } from "@/lib/catalog";
import { createCategory, createProduct, deleteCategory, deleteProduct, updateProduct } from "@/lib/catalog-admin.functions";
import { PRODUCT_TAGS, type ProductTag } from "@/lib/custom-catalog";
import { createUploadTargets, deletePictures, getAdminStatus, savePhotoSet, saveDescription } from "@/lib/photos.functions";
import type { PhotoProduct, ProductPhoto } from "@/lib/product-photos";
import { supabase } from "@/integrations/supabase/client";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/admin")({
  loader: async ({ context }) => {
    const [status] = await Promise.all([getAdminStatus(), context.queryClient.ensureQueryData(catalogQuery)]);
    return status;
  },
  head: () => seo({
    title: "Product Manager — Everything by Maries",
    description: "Private product, category and picture management for the Maries collection.",
    path: "/admin",
    noindex: true,
  }),
  component: Admin,
});
function Admin() {
  const status = Route.useLoaderData();
  return <section className="mx-auto max-w-6xl px-5 py-10 md:py-16">
    <div className="border-b border-gold/30 pb-7">
      <p className="text-xs uppercase text-muted-foreground">Everything by Maries / Admin</p><h1 className="mt-2 text-3xl md:text-4xl">Product manager</h1>
    </div>
    {!status.supabaseReady && <div role="status" className="mt-7 border border-gold/40 bg-secondary p-5 text-sm leading-relaxed">
      <p className="font-medium">Supabase isn’t connected yet.</p>
      <p className="mt-1 text-muted-foreground">You can look around, but adding products and saving pictures won’t work until the Supabase keys are added. The README has the setup steps.</p>
    </div>}
    <PictureManager />
  </section>;
}
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
type ImageType = (typeof IMAGE_TYPES)[number];
const TAG_LABELS: Record<ProductTag, string> = { new: "New arrival", best: "Best seller", gift: "Gift idea" };
const fieldClass = "h-11 w-full border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const areaClass = "w-full resize-y border border-input bg-background p-3 text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
type NewProduct = { name: string; category: string; description: string; tags: ProductTag[] };

function errorText(e: unknown, fallback: string) { return e instanceof Error ? e.message : fallback; }
function checkPictures(files: File[]) {
  for (const file of files) {
    if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) throw new Error("Choose a JPG, PNG or WebP picture.");
    if (file.size > 10 * 1024 * 1024) throw new Error("Each picture must be smaller than 10 MB.");
  }
}

function PictureManager() {
  const { data } = useSuspenseQuery(catalogQuery);
  const queryClient = useQueryClient(); const router = useRouter();
  const save = useServerFn(savePhotoSet);
  const prepare = useServerFn(createUploadTargets);
  const discard = useServerFn(deletePictures);
  const [search, setSearch] = useState(""); const [category, setCategory] = useState("");
  const [selected, setSelected] = useState(data.products[0]?.id ?? "");
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  const [removing, setRemoving] = useState<ProductPhoto | null>(null);
  const [adding, setAdding] = useState(false);
  const create = useServerFn(createProduct);
  const input = useRef<HTMLInputElement>(null);
  const product = data.products.find((p) => p.id === selected);
  const list = data.products.filter((p) => (!category || p.category === category) && p.name.toLowerCase().includes(search.toLowerCase()));
  async function refresh() { await queryClient.invalidateQueries({ queryKey: catalogQuery.queryKey }); await router.invalidate(); }
  // Uploads pictures for a product and saves them to its gallery. Cleans up if saving fails.
  async function uploadPictures(productId: string, files: File[], existing: ProductPhoto[]) {
    checkPictures(files);
    const uploaded: string[] = []; let saved = false;
    try {
      // The server hands out one-time upload tokens, so the storage bucket itself stays private.
      const targets = await prepare({ data: { productId, files: files.map((f) => ({ type: f.type as ImageType })) } });
      const photos = [...existing];
      for (const [i, file] of files.entries()) {
        const target = targets[i];
        if (!target) throw new Error("Upload failed. Please try again.");
        const result = await supabase.storage.from("product-pictures").uploadToSignedUrl(target.path, target.token, file, { contentType: file.type });
        if (result.error) throw new Error("Upload failed. Please try again.");
        uploaded.push(target.path); photos.push({ path: target.path, url: "" });
      }
      await save({ data: { productId, photos } }); saved = true;
    } catch (e) {
      if (!saved && uploaded.length) await discard({ data: { productId, paths: uploaded } }).catch(() => undefined);
      throw e;
    }
  }
  async function upload(files: FileList | null) {
    if (!files?.length || !product) return;
    setBusy(true); setMessage(""); setError("");
    try {
      await uploadPictures(product.id, Array.from(files), product.photos);
      await refresh(); setMessage("Pictures added.");
    } catch (e) { setError(errorText(e, "Could not add pictures.")); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  }
  async function addProduct(values: NewProduct, files: File[]) {
    checkPictures(files);
    const { id } = await create({ data: values });
    setSelected(id); setSearch(""); setCategory("");
    try { if (files.length) await uploadPictures(id, files, []); }
    catch (e) {
      await refresh();
      throw new Error(`The product was added, but its pictures didn’t upload (${errorText(e, "unknown error")}). Open it from the list to add them again.`);
    }
    await refresh();
    const where = data.categories.find((c) => c.slug === values.category)?.name ?? "the shop";
    setMessage(`“${values.name}” is now live in ${where}.`);
  }
  async function afterDelete(nextId: string) { setSelected(nextId); setMessage("Product deleted."); setError(""); await refresh(); }
  async function remove() {
    if (!product || !removing) return;
    setBusy(true); setMessage(""); setError("");
    try {
      const photos = product.photos.filter((p) => p.path !== removing.path || p.url !== removing.url);
      await save({ data: { productId: product.id, photos } });
      if (removing.path) {
        try { await discard({ data: { productId: product.id, paths: [removing.path] } }); }
        catch { setError("Picture removed from the shop, but its stored file could not be deleted."); }
      }
      setRemoving(null); await refresh(); setMessage("Picture removed.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not remove picture."); }
    finally { setBusy(false); }
  }
  return <>
    <CategoryManager categories={data.categories} products={data.products} onChanged={refresh} />
    <div className="mt-7 flex flex-wrap items-center gap-3">
      <Button onClick={() => { setAdding(true); setMessage(""); setError(""); }} disabled={busy || adding}><Plus aria-hidden="true" />Add product</Button>
      <p className="text-sm text-muted-foreground">New products show on the shop straight away, in the category you choose.</p>
    </div>
    {adding && <ProductForm categories={data.categories} onSubmit={addProduct} onCancel={() => setAdding(false)} />}
    <div className="my-7 grid gap-4 sm:grid-cols-2">
      <label className="flex items-center gap-3 border border-input bg-background px-3"><Search className="size-4 text-muted-foreground" aria-hidden="true" /><input aria-label="Search products" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" className="h-11 min-w-0 w-full bg-transparent outline-none" /></label>
      <select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)} className="h-11 border border-input bg-background px-3"><option value="">All categories</option>{data.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
    </div>
    <div className="grid gap-8 md:grid-cols-[300px_1fr]">
      <div className="max-h-64 overflow-y-auto border-y border-border md:max-h-[700px]" aria-label="Products">{list.map((p) => <Button key={p.id} variant={selected === p.id ? "secondary" : "ghost"} className="h-auto min-h-16 w-full justify-start whitespace-normal rounded-none border-b border-border py-3 text-left" disabled={busy} onClick={() => { setSelected(p.id); setRemoving(null); setMessage(""); setError(""); }}><ProductPicture src={p.image} alt="" className="h-12 w-10 shrink-0 object-cover" /><span className="min-w-0 break-words">{p.name}<span className="mt-1 block text-xs text-muted-foreground">{p.photos.length} pictures{p.custom ? " · added by you" : ""}</span></span></Button>)}{!list.length && <p className="py-6 text-sm text-muted-foreground">No matching products.</p>}</div>
      {product && <div className="min-w-0"><div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h2 className="max-w-full text-2xl">{product.name}</h2><Button onClick={() => input.current?.click()} disabled={busy}><Plus aria-hidden="true" />{busy ? "Saving…" : "Add pictures"}</Button><input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" aria-label="Upload product pictures" onChange={(e) => void upload(e.target.files)} /></div>
      {message && <p role="status" className="mb-5 text-sm">{message}</p>}{error && <p role="alert" className="mb-5 text-sm text-destructive">{error}</p>}
      {product.custom
        ? <ProductDetailsEditor key={`details-${product.id}`} product={product} categories={data.categories} disabled={busy} onSaved={refresh} onDeleted={() => afterDelete(data.products.find((p) => p.id !== product.id)?.id ?? "")} />
        : <p className="mb-8 text-sm text-muted-foreground">This is one of the original products: you can change its pictures and description. Its name and category are fixed.</p>}
      <DescriptionEditor key={product.id} productId={product.id} description={product.description} disabled={busy} onSaved={refresh} />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">{product.photos.map((photo, i) => <div key={photo.path ?? photo.url} className="overflow-hidden rounded border border-border"><ProductPicture src={photo.url} alt={`${product.name}, picture ${i + 1}`} className="aspect-[4/5] w-full object-cover" /><div className="flex items-center justify-between gap-2 p-3"><span className="text-xs text-muted-foreground">{i === 0 ? "Cover picture" : `Picture ${i + 1}`}</span><Button variant="ghost" size="icon" title={`Remove picture ${i + 1}`} aria-label={`Remove picture ${i + 1}`} disabled={busy} onClick={() => setRemoving(photo)}><Trash2 className="text-destructive" aria-hidden="true" /></Button></div></div>)}</div>
      {!product.photos.length && <div className="border border-dashed border-border py-16 text-center"><ImageIcon className="mx-auto size-10 text-muted-foreground" aria-hidden="true" /><p className="mt-4 text-muted-foreground">No pictures</p></div>}
      </div>}
    </div>
    {removing && <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 px-5" role="dialog" aria-modal="true" aria-labelledby="remove-title"><div className="w-full max-w-sm rounded bg-background p-6"><div className="flex items-center justify-between gap-3"><h2 id="remove-title" className="text-2xl">Remove this picture?</h2><Button variant="ghost" size="icon" aria-label="Cancel removal" disabled={busy} onClick={() => setRemoving(null)}><X aria-hidden="true" /></Button></div><ProductPicture src={removing.url} alt="Picture to remove" className="my-5 aspect-square w-full object-contain" /><div className="flex justify-end gap-3"><Button variant="outline" disabled={busy} onClick={() => setRemoving(null)}>Cancel</Button><Button variant="destructive" disabled={busy} onClick={() => void remove()}><Trash2 aria-hidden="true" />Remove</Button></div></div></div>}
  </>;
}

function DescriptionEditor({ productId, description, disabled, onSaved }: { productId: string; description: string; disabled: boolean; onSaved: () => Promise<void> }) {
  const save = useServerFn(saveDescription);
  const [draft, setDraft] = useState(description);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function persist(value: string) {
    setBusy(true); setMessage(""); setError("");
    try {
      await save({ data: { productId, description: value } });
      setDraft(value); await onSaved(); setMessage(value ? "Description saved." : "Description removed.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save description."); }
    finally { setBusy(false); }
  }
  return <form className="mb-8 border-b border-border pb-8" onSubmit={(e) => { e.preventDefault(); void persist(draft); }}>
    <label htmlFor="product-description" className="mb-3 block text-sm font-medium">Description</label>
    <textarea id="product-description" value={draft} onChange={(e) => { setDraft(e.target.value); setMessage(""); }} disabled={disabled || busy} rows={5} className="w-full resize-y border border-input bg-background p-3 text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
    <div className="mt-3 flex flex-wrap gap-3">
      <Button type="submit" disabled={disabled || busy}><Save aria-hidden="true" />{busy ? "Saving…" : "Save description"}</Button>
      <Button type="button" variant="outline" disabled={disabled || busy || (!draft && !description)} onClick={() => void persist("")}><Trash2 aria-hidden="true" />Remove description</Button>
    </div>
    {message && <p role="status" className="mt-3 text-sm">{message}</p>}{error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
  </form>;
}

function TagPicker({ value, onChange, disabled }: { value: ProductTag[]; onChange: (tags: ProductTag[]) => void; disabled: boolean }) {
  return <fieldset className="flex flex-wrap gap-x-5 gap-y-2" disabled={disabled}>
    <legend className="mb-2 text-sm font-medium">Labels <span className="font-normal text-muted-foreground">(optional)</span></legend>
    {PRODUCT_TAGS.map((tag) => <label key={tag} className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={value.includes(tag)} onChange={(e) => onChange(e.target.checked ? [...value, tag] : value.filter((t) => t !== tag))} />{TAG_LABELS[tag]}
    </label>)}
  </fieldset>;
}

function CategoryManager({ categories, products, onChanged }: { categories: Category[]; products: PhotoProduct[]; onChanged: () => Promise<void> }) {
  const add = useServerFn(createCategory);
  const drop = useServerFn(deleteCategory);
  const [name, setName] = useState(""); const [tagline, setTagline] = useState(""); const [usesSizes, setUsesSizes] = useState(false);
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage(""); setError("");
    try {
      await add({ data: { name, tagline, usesSizes } });
      await onChanged(); setMessage(`“${name.trim()}” category added. You can now choose it when adding a product.`);
      setName(""); setTagline(""); setUsesSizes(false);
    } catch (err) { setError(errorText(err, "Could not add the category.")); }
    finally { setBusy(false); }
  }
  async function remove(c: Category) {
    if (!window.confirm(`Delete the “${c.name}” category?`)) return;
    setBusy(true); setMessage(""); setError("");
    try { await drop({ data: { slug: c.slug } }); await onChanged(); setMessage(`“${c.name}” category deleted.`); }
    catch (err) { setError(errorText(err, "Could not delete the category.")); }
    finally { setBusy(false); }
  }
  return <details className="mt-7 border border-border">
    <summary className="cursor-pointer px-4 py-3 text-sm font-medium">Categories ({categories.length})</summary>
    <div className="space-y-6 border-t border-border p-4">
      <ul className="divide-y divide-border border-y border-border" aria-label="Categories">
        {categories.map((c) => <li key={c.slug} className="flex items-center justify-between gap-3 py-2 text-sm">
          <span className="min-w-0">{c.name}<span className="ml-2 text-xs text-muted-foreground">{products.filter((p) => p.category === c.slug).length} products{c.custom ? " · added by you" : ""}</span></span>
          {c.custom && <Button variant="ghost" size="icon" title={`Delete ${c.name}`} aria-label={`Delete ${c.name}`} disabled={busy} onClick={() => void remove(c)}><Trash2 className="text-destructive" aria-hidden="true" /></Button>}
        </li>)}
      </ul>
      <form onSubmit={(e) => void submit(e)} className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="category-name" className="mb-2 block text-sm font-medium">New category name</label><input id="category-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required placeholder="e.g. Hair & Beauty" className={fieldClass} disabled={busy} /></div>
        <div><label htmlFor="category-tagline" className="mb-2 block text-sm font-medium">Short tagline <span className="font-normal text-muted-foreground">(optional)</span></label><input id="category-tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={60} placeholder="e.g. Feel your best" className={fieldClass} disabled={busy} /></div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={usesSizes} onChange={(e) => setUsesSizes(e.target.checked)} disabled={busy} />Products in this category have shoe sizes (shows the size picker)</label>
        <div className="sm:col-span-2"><Button type="submit" disabled={busy || name.trim().length < 2}><Plus aria-hidden="true" />{busy ? "Saving…" : "Add category"}</Button></div>
      </form>
      {message && <p role="status" className="text-sm">{message}</p>}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  </details>;
}

function ProductForm({ categories, onSubmit, onCancel }: { categories: Category[]; onSubmit: (values: NewProduct, files: File[]) => Promise<void>; onCancel: () => void }) {
  const [name, setName] = useState(""); const [category, setCategory] = useState(categories[0]?.slug ?? "");
  const [description, setDescription] = useState(""); const [tags, setTags] = useState<ProductTag[]>(["new"]); const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try { await onSubmit({ name, category, description, tags }, files); onCancel(); }
    catch (err) { setError(errorText(err, "Could not add the product.")); }
    finally { setBusy(false); }
  }
  return <form onSubmit={(e) => void submit(e)} className="mt-5 space-y-5 border border-gold/40 bg-secondary p-5" aria-label="Add a product">
    <div className="flex items-center justify-between gap-3"><h2 className="text-2xl">Add a product</h2><Button type="button" variant="ghost" size="icon" aria-label="Close the form" disabled={busy} onClick={onCancel}><X aria-hidden="true" /></Button></div>
    <div className="grid gap-4 sm:grid-cols-2">
      <div><label htmlFor="new-name" className="mb-2 block text-sm font-medium">Product name</label><input id="new-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required className={fieldClass} disabled={busy} /></div>
      <div><label htmlFor="new-category" className="mb-2 block text-sm font-medium">Category</label><select id="new-category" value={category} onChange={(e) => setCategory(e.target.value)} className={fieldClass} disabled={busy}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
    </div>
    <div><label htmlFor="new-description" className="mb-2 block text-sm font-medium">Description <span className="font-normal text-muted-foreground">(optional)</span></label><textarea id="new-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={2000} className={areaClass} disabled={busy} /></div>
    <TagPicker value={tags} onChange={setTags} disabled={busy} />
    <div>
      <p className="mb-2 text-sm font-medium">Pictures <span className="font-normal text-muted-foreground">(optional, the first is the cover)</span></p>
      <Button type="button" variant="outline" disabled={busy} onClick={() => fileInput.current?.click()}><ImageIcon aria-hidden="true" />{files.length ? `${files.length} picture${files.length === 1 ? "" : "s"} chosen` : "Choose pictures"}</Button>
      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" aria-label="Choose product pictures" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy || name.trim().length < 2 || !category}><Save aria-hidden="true" />{busy ? "Adding…" : "Add to shop"}</Button><Button type="button" variant="outline" disabled={busy} onClick={onCancel}>Cancel</Button></div>
  </form>;
}

function ProductDetailsEditor({ product, categories, disabled, onSaved, onDeleted }: { product: PhotoProduct; categories: Category[]; disabled: boolean; onSaved: () => Promise<void>; onDeleted: () => Promise<void> }) {
  const update = useServerFn(updateProduct);
  const remove = useServerFn(deleteProduct);
  const [name, setName] = useState(product.name); const [category, setCategory] = useState(product.category); const [tags, setTags] = useState<ProductTag[]>(product.tags);
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage(""); setError("");
    try { await update({ data: { id: product.id, name, category, tags } }); await onSaved(); setMessage("Details saved."); }
    catch (err) { setError(errorText(err, "Could not save the details.")); }
    finally { setBusy(false); }
  }
  async function del() {
    if (!window.confirm(`Delete “${product.name}” and all of its pictures? This can’t be undone.`)) return;
    setBusy(true); setMessage(""); setError("");
    try { await remove({ data: { id: product.id } }); await onDeleted(); }
    catch (err) { setError(errorText(err, "Could not delete the product.")); setBusy(false); }
  }
  return <form onSubmit={(e) => void submit(e)} className="mb-8 space-y-4 border-b border-border pb-8" aria-label="Product details">
    <div className="grid gap-4 sm:grid-cols-2">
      <div><label htmlFor="edit-name" className="mb-2 block text-sm font-medium">Name</label><input id="edit-name" value={name} onChange={(e) => { setName(e.target.value); setMessage(""); }} maxLength={120} required className={fieldClass} disabled={disabled || busy} /></div>
      <div><label htmlFor="edit-category" className="mb-2 block text-sm font-medium">Category</label><select id="edit-category" value={category} onChange={(e) => { setCategory(e.target.value); setMessage(""); }} className={fieldClass} disabled={disabled || busy}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
    </div>
    <TagPicker value={tags} onChange={(t) => { setTags(t); setMessage(""); }} disabled={disabled || busy} />
    <div className="flex flex-wrap gap-3">
      <Button type="submit" disabled={disabled || busy || name.trim().length < 2}><Save aria-hidden="true" />{busy ? "Saving…" : "Save details"}</Button>
      <Button type="button" variant="outline" disabled={disabled || busy} onClick={() => void del()}><Trash2 className="text-destructive" aria-hidden="true" />Delete product</Button>
    </div>
    {message && <p role="status" className="text-sm">{message}</p>}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </form>;
}
