# Everything by Maries

Online storefront for [everything-bymaries.com](https://everything-bymaries.com): curated handbags,
fashion, footwear, kitchen and home essentials, with ordering through WhatsApp and a private
`/admin` page for managing product pictures and descriptions.

## Stack

- TanStack Start (React 19, file-based routing in `src/routes`)
- TypeScript, Tailwind CSS v4, shadcn/ui
- Supabase (database and picture storage) for the admin page
- Vitest for tests, Vercel for hosting

## Getting started

```sh
bun install
cp .env.example .env   # add your Supabase values when you have them
bun run dev
```

The shop works without any `.env`: it shows the bundled catalog pictures. Only saving from
`/admin` needs Supabase.

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the dev server |
| `bun run build` | Production build |
| `bun run preview` | Preview the production build |
| `bun run test` | Run the tests |
| `bun run lint` | Lint the code |

## Admin page

Open `/admin` directly. There is no link to it on the shop and no sign-in. From there you can add
products and categories, upload pictures and edit descriptions (see below). Because there is no
login, **anyone who knows the address can change the shop**, so keep it private. If you later want
protection, put a password or sign-in in front of it. The page is kept out of search results
(`noindex`, left out of the sitemap and `robots.txt`).

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run these two files from `supabase/migrations`, in order:
   1. `20260101000000_product_photo_sets.sql`: picture/description overrides and the private
      `product-pictures` bucket.
   2. `20260102000000_catalog_categories_products.sql`: the categories and products you add from `/admin`.

   Shoppers can only read; all writes happen on the server. No storage policies are needed: the
   server hands out one-time upload links and signs the picture URLs.
3. Copy the keys from Project Settings → API into `.env` (see `.env.example`):

   | Variable | Where it's used |
   | --- | --- |
   | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser (picture uploads) |
   | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Server (reading saved pictures) |
   | `SUPABASE_SERVICE_ROLE_KEY` | Server only. **Secret**: never commit it or expose it to the browser |

4. Restart the dev server. The "Supabase isn't connected yet" notice on `/admin` disappears once the
   server keys are present.
5. Optional: regenerate the types after changing the database:

   ```sh
   npx supabase gen types typescript --project-id <your-project-ref> > src/integrations/supabase/types.ts
   ```

The Supabase code lives in `src/integrations/supabase` and `src/lib/photos.functions.ts`.

## Deploying to Vercel

1. Run `bun install` once locally and commit the updated `bun.lock`.
2. Push the project to GitHub and import it in Vercel. The build settings come from `vercel.json`
   (`bun install`, `bun run build`); the server output is detected automatically.
3. Add the six environment variables above in Project Settings → Environment Variables. The
   `VITE_` ones must be set **before** the build runs.
4. Add the domain: Project Settings → Domains → `everything-bymaries.com`, and `www.everything-bymaries.com`
   set to redirect to it. Then add the DNS records Vercel shows at your domain registrar.
5. Redeploy after changing any environment variable.

## SEO

Everything lives in `src/lib/seo.ts`:

- **Per-page tags**: title, description, canonical link, Open Graph and Twitter cards through
  `seo({ title, description, path, ... })`. Use it in a route's `head()` for any new page.
- **Structured data (JSON-LD)**: the store and website on every page (including shop search),
  plus product and breadcrumb data on each product page. No price is included because prices are
  confirmed on WhatsApp.
- **`/sitemap.xml`** and **`/robots.txt`**: generated from the catalog, so new products are picked up
  automatically (`src/routes/sitemap[.]xml.ts`, `src/routes/robots[.]txt.ts`).
- **Icons and sharing**: favicon, app icons, `site.webmanifest` and the 1200×630 share image
  (`og-image.jpg`) are in `public/`.
- Shop search results (`/shop?q=...`) are marked `noindex`; `/shop` is the canonical page.

After the first deploy, add the site in [Google Search Console](https://search.google.com/search-console)
and submit `https://everything-bymaries.com/sitemap.xml`.

## Adding products and categories (from `/admin`)

- **Add product**: enter a name, choose a category, optionally add a description, labels
  (New arrival, Best seller, Gift idea) and pictures, then press *Add to shop*. It appears on the shop
  straight away, in that category, with its own page (`/product/<name>`) and a sitemap entry. New
  products are listed first.
- **Categories**: open the *Categories* panel to add one (name, optional tagline). Tick *shoe sizes* if
  its products are ordered by size. It then shows up in the category list when adding a product, on the
  home page's category grid and in the shop filters. A category's cover picture is its first product's
  picture. A category can only be deleted when it has no products.
- **Your products** can be renamed, moved to another category, relabelled or deleted (this also removes
  their pictures). The original products can't be renamed, moved or deleted: only their pictures and
  descriptions can be changed.

The original catalog still lives in `src/lib/catalog.ts` (pictures in `src/assets`). Everything added
from `/admin` is stored in Supabase.
