# Splitbux

**Track Solo. Split Smart. Zero Ads.**

Splitbux is a React + Vite + Tailwind PWA hosted on Cloudflare Pages with a Supabase backend. Public pages (`/`, `/blog`, `/tools/bill-splitter`, `/privacy`, `/terms`, `/about`, `/contact`) are statically prerendered via `react-dom/server`, while the authenticated dashboard (`/app/*`) and invite handler (`/join/*`) are lazy-loaded.

## Development & Build

```bash
npm install
npm run dev       # Local Vite dev server
npm test          # Vitest unit suite
npm run build     # tsc + client build + SSR build + scripts/prerender.mjs
```

To deploy to Cloudflare Pages:

```bash
npx wrangler pages deploy dist --project-name=splitbux
```

## How to Add a Blog Post

1. **Create a cover image (recommended WebP, `1200x630`):**
   Save it under `public/images/`, for example `public/images/my-new-guide.webp`.

2. **Create a Markdown file in `src/content/blogs/`:**
   Filename example: `src/content/blogs/my-new-guide.md`

   Include all required frontmatter fields:

   ```markdown
   ---
   title: Keep Title Under 48 Characters for Best SEO
   slug: my-new-guide
   excerpt: One-sentence summary strictly under 160 characters for meta descriptions.
   date: 2026-12-06
   updated: 2026-12-06
   readTime: 4 min read
   author: Your Name
   image: /images/my-new-guide.webp
   ---

   Opening paragraph introducing the topic.

   ## Section Heading

   Body content with **bold**, lists, and internal links like
   [Free Bill Splitter](/tools/bill-splitter) or [Launch Splitbux](/app).
   ```

   > **SEO note:** `scripts/prerender.mjs` enforces `<title>` under `60` characters and meta description (`excerpt`) under `160` characters. Keep `title` concise (`<= 48` chars if you want ` | Splitbux` appended, or `< 60` chars standalone).

3. **Build and verify:**
   Run `npm run build`. The prerender script automatically generates:
   - `dist/blog/<slug>/index.html` with `Article` + `BreadcrumbList` JSON-LD
   - Updated paginated `/blog` and `/blog/page/*` index pages
   - Updated `dist/sitemap.xml` and `dist/rss.xml`

## Pre-Launch Checklist

- [ ] **Review blog posts & copy:** Expand or customize the three starter guides in `src/content/blogs/*.md` as needed (already authored by Nikshey Dhiman, `niksheydhiman@gmail.com`, Delhi).
- [ ] **Cloudflare Domain & Redirects:**
  - Enable **Always Use HTTPS** in Cloudflare SSL/TLS (`http://` → `https://`).
  - Add a Cloudflare **Bulk Redirect** from `www.splitbux.com/*` → `https://splitbux.com/$1` (HTTP 301). *(Cloudflare Pages `_redirects` only supports path rewrites `/app/*` and `/join/*`.)*
- [ ] **Cloudflare Web Analytics:** Enable cookieless Web Analytics in Cloudflare Pages (or set `VITE_CF_ANALYTICS_TOKEN` at build time). Verify no third-party ad scripts exist.
- [ ] **Supabase Production Hardening:**
  - Verify Row-Level Security (RLS) is enabled on every table (`profiles`, `personal_expenses`, `groups`, `group_members`, `group_expenses`, `expense_splits`, `settlements`).
  - Confirm only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are in client env (never `service_role`).
  - Add `https://splitbux.com/app/profile` and `https://splitbux.com/app` to Supabase **Authentication → URL Configuration → Redirect URLs** for Google OAuth and Magic Links.
  - *(Optional)* Deploy a `SECURITY DEFINER` Postgres RPC `delete_own_account()` in Supabase so in-app deletion also removes the `auth.users` row immediately.
- [ ] **Cloudflare Deploy Auth:** Set `CLOUDFLARE_API_TOKEN` (or run `npx wrangler login`) before deploying with `npx wrangler pages deploy dist --project-name=splitbux`.
- [ ] **Post-Deploy Verification:**
  - Confirm `https://splitbux.com/nonexistent` returns HTTP `404` (`dist/404.html`).
  - Confirm `https://splitbux.com/sitemap.xml`, `/robots.txt`, and `/rss.xml` resolve cleanly.
  - Run Lighthouse (Performance, Accessibility, Best Practices, SEO ≥ 90; LCP < 2.5s, CLS < 0.1, INP < 200ms).
