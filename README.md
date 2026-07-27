# Arkley Schools — Website

The marketing website for **Arkley Schools**, built as a fast,
fully static site with [Astro](https://astro.build).

## Brand

- **Palette:** ivory (`#faf5ea`), deep navy (`#1c2b4a`), muted terracotta (`#b95d3b`),
  refined gold (`#a3822f` / `#c2a860`). All tokens live in `src/styles/global.css`.
- **Typography:** Cormorant Garamond (editorial serif, headings) + Inter (sans, body/UI),
  self-hosted via Fontsource — no external font requests.
- **Logo:** the quiet-luxury shield-and-leaf crest, drawn as inline SVG in
  `src/components/Logo.astro` (favicon variant in `public/favicon.svg`).

## Commands

| Command           | Action                                     |
| ----------------- | ------------------------------------------ |
| `npm install`     | Install dependencies                       |
| `npm run dev`     | Start the dev server at `localhost:4321`   |
| `npm run build`   | Build the production site to `dist/`       |
| `npm run preview` | Preview the production build locally       |

## Structure

```
src/
  layouts/BaseLayout.astro    Shared shell: SEO meta, header, footer, reveal animation
  components/
    Logo.astro                Brand crest + wordmark (dark/light variants)
    Header.astro              Sticky nav + polished mobile drawer
    Footer.astro              Navy footer with visit CTA
    PageHero.astro            Inner-page hero
    BrandArt.astro            Editorial SVG artwork (see "Photography" below)
  pages/
    index.astro               Home
    approach.astro            Our Approach
    life-at-arkley.astro      Life at Arkley (daily rhythm + gallery)
    about.astro               About / Paatashala → Arkley story + vision
    admissions.astro          Admissions process, programs, expectations
    contact.astro             Contact / Book a Visit enquiry form
  styles/global.css           Design tokens + shared primitives
```

## Photography

The site uses the school's approved school photographs, currently hosted on the
previous school website. They are **not hotlinked**: `scripts/fetch-photos.mjs`
(run automatically via the npm `prebuild` hook) downloads them into
`public/images/school/` during the build, so the deployed site serves them
same-origin. `src/components/SchoolPhoto.astro` renders them in fixed-ratio frames
(no layout shift, `object-fit: cover`, lazy-loaded except the hero).

**Lead carousel asset (action needed):** the first homepage carousel slide expects a
committed file at `public/images/school/child-reading.jpg` — a child (approx. 4–6)
naturally absorbed in a picture book in a warm, daylight classroom; realistic
photographic style, no text/branding/identifiable real child, optimized for web
(≤ 250 KB, ~1400px wide). The slide renders automatically once the file exists
(`.gitignore` already allows committing it); until then it is skipped at build time.

**Before the old site is decommissioned:** commit the six image files into
`public/images/school/` (remove that path from `.gitignore`). Files already present
are never re-downloaded, and once committed the build no longer depends on
thepaatashala.com being online. If a build runs while a photo is unreachable and not
committed, it fails with a clear error rather than shipping broken images
(`SKIP_PHOTO_FETCH=1` overrides). Also proofread the `alt` texts in the pages —
they were written from photo context, not from viewing every image.

Remaining editorial SVG artwork (`src/components/BrandArt.astro`) is used only where
illustration is intentional (the home "Growing with purpose" spot and the About
journey spot).

## Enquiry form (action needed before launch)

The form on `/contact/` validates input and shows its success state entirely
client-side — **no data is sent anywhere yet** because no email/backend service is
configured. The hookup point is clearly marked (`BACKEND HOOKUP POINT`) in the script
at the bottom of `src/pages/contact.astro`. Good options:

1. **Form service** (fastest): Formspree, Basin, or Web3Forms — POST the form data to
   the service URL from the marked handler.
2. **Serverless function**: an Astro API route (switch to `output: 'server'` with an
   adapter) or a standalone function that relays to email (e.g. Resend, SES).

## Arkley Connect proxy (`/connect`)

`vercel.json` rewrites `/connect` and `/connect/*` to the separate Arkley Connect
deployment (`https://school-connect-ruddy.vercel.app`). Vercel proxies these requests
server-side, so the browser stays on `arkleyschools.com/connect` — cookies are set on
the main domain, and client-side navigation, redirects, and Next.js assets keep
working because the Connect app is built with a `/connect` base path (its own login
page lives at `/connect/login`). Vercel serves the static site's files first, so the
rewrite cannot shadow any Arkley Schools page or asset (the build output contains no
`/connect` paths).

Operational notes:

- **Deployment protection** on the Connect Vercel project must be disabled (or a
  protection bypass configured) — otherwise proxied requests will get a Vercel
  authentication page instead of the app.
- If a login redirect ever bounces to the `.vercel.app` domain, add
  `https://arkleyschools.com/connect/**` to the Supabase project's allowed redirect
  URLs (and set the app's site URL accordingly). The app code itself should not need
  changes.
- If Connect assets ever 404 through the proxy (only possible if its base path is
  removed), add a `/_next/:path*` rewrite to the same destination.

## Deployment

No hosting configuration existed in this repository. The site is fully static
(`npm run build` → `dist/`), so it deploys to Netlify, Vercel, Cloudflare Pages, or
GitHub Pages without adapters. Before launch, update `site` in `astro.config.mjs`
(and `public/robots.txt`) to the final production domain — it drives canonical URLs,
Open Graph tags, and the sitemap.
