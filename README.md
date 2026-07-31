# Arkley Schools Website

The marketing website for **Arkley Schools**, built as a fast,
fully static site with [Astro](https://astro.build).

## Brand

- **Palette:** warm stone ivory (`#f2f1ea`), deep pine green (`#3d4a35`), sage
  (`#a8b18c`), clay (`#b4632e`), straw gold (`#8f7a33` / `#b9a45e`). All tokens
  live in `src/styles/global.css`.
- **Typography:** Cormorant Garamond (editorial serif, headings) + Inter (sans, body/UI),
  self-hosted via Fontsource, with no external font requests.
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
  data/school.ts              Verified facts shared across pages (grades,
                              activities, campus address)
  pages/
    index.astro               Home
    approach.astro            Our Approach
    life-at-arkley.astro      Life at Arkley (daily rhythm + gallery)
    activities.astro          School activities (yoga, meditation, Zumba,
                              dance, abacus, chess, tuitions)
    about.astro               About / Paatashala-to-Arkley story + vision
    admissions.astro          Admissions process, programs, expectations
    contact.astro             Contact / Book a Visit enquiry form
    locations/
      madeenaguda.astro       Madeenaguda, Hyderabad location page (copy this
                              file to add future branches)
  styles/global.css           Design tokens + shared primitives
```

## Photography

All photography is committed in `public/images/school/` and served same-origin.
The build has **no dependency on any external site**: the old build-time photo
fetch from the previous school website was removed because that host now blocks
the downloads, which broke production builds.

The four approved photographs (a child learning with a teacher, children
painting, story time, and music) are reused across the site: the homepage
carousel (child-learning image first), the Life at Arkley gallery, and the
imagery on About, Our Approach, Admissions, and the Madeenaguda location page.
They contain no text, logos, or former-school branding.
`src/components/SchoolPhoto.astro` renders them in fixed-ratio frames (no
layout shift, `object-fit: cover`, lazy-loaded except the hero). To add new
photography, commit approved files to `public/images/school/` and reference
them from the pages.

Remaining editorial SVG artwork (`src/components/BrandArt.astro`) is used only where
illustration is intentional (the home "Growing with purpose" spot).

## SEO and structured data

- Verified school facts (current grades, activities, campus address) live in
  `src/data/school.ts`. Grade 2 is the highest grade currently offered; update
  that file first when this changes.
- Sitewide `EducationalOrganization` and `WebSite` JSON-LD, Open Graph, and
  Twitter card tags live in `src/layouts/BaseLayout.astro`.
- The Madeenaguda location page (`/locations/madeenaguda/`) carries `School`
  JSON-LD with the verified postal address. **Phone, email, hours, and geo
  coordinates are intentionally absent** until the school confirms them; add
  them to both the page and its schema when available.
- The sitemap (`@astrojs/sitemap`) picks up new pages automatically, including
  location pages.
- Outside the codebase: a Google Business Profile for the Madeenaguda school
  has not been created yet. Creating and verifying it (with the exact same
  name and address as the site) is the highest-impact remaining local SEO task.

## Enquiry form

The form on `/contact/` sends enquiries through the Vercel serverless function
`/api/contact`, which uses Resend's HTTP API. The recipient is configured with
the `CONTACT_RECIPIENT_EMAIL` environment variable. For this school, set it to:

```
CONTACT_RECIPIENT_EMAIL=info@arkleyschools.com
```

Before production use:

1. Create or use a Resend account.
2. Verify `arkleyschools.com` in Resend and add the DNS records it provides.
3. Add `RESEND_API_KEY` to the Vercel Production environment.
4. Add `CONTACT_RECIPIENT_EMAIL` with the school's receiving email.
5. Redeploy the project after saving the environment variables.
6. Submit a real test enquiry and confirm delivery to `info@arkleyschools.com`.

The API key is read only on the server and is never included in browser code.
The endpoint validates required fields, rejects malformed requests and past
visit dates, limits input lengths, and includes a honeypot field for basic spam
protection. The form shows success only after Resend accepts the message.

The default sender is `Arkley Schools <noreply@arkleyschools.com>`. The optional
`RESEND_FROM_EMAIL` value may override it, but only with a sender from a domain
verified in Resend. Parent replies are sent to the email address entered on the
form through the email's Reply-To header.

## Arkley Connect proxy (`/connect`)

`vercel.json` rewrites `/connect` and `/connect/*` to the separate Arkley Connect
deployment (`https://school-connect-ruddy.vercel.app`). Vercel proxies these requests
server-side, so the browser stays on `arkleyschools.com/connect`: cookies are set on
the main domain, and client-side navigation, redirects, and Next.js assets keep
working because the Connect app is built with a `/connect` base path (its own login
page lives at `/connect/login`). Vercel serves the static site's files first, so the
rewrite cannot shadow any Arkley Schools page or asset (the build output contains no
`/connect` paths).

Operational notes:

- **Deployment protection** on the Connect Vercel project must be disabled (or a
  protection bypass configured); otherwise proxied requests will get a Vercel
  authentication page instead of the app.
- If a login redirect ever bounces to the `.vercel.app` domain, add
  `https://arkleyschools.com/connect/**` to the Supabase project's allowed redirect
  URLs (and set the app's site URL accordingly). The app code itself should not need
  changes.
- If Connect assets ever 404 through the proxy (only possible if its base path is
  removed), add a `/_next/:path*` rewrite to the same destination.

## Deployment

The site is fully static (`npm run build` → `dist/`) and deploys on Vercel.
`site` in `astro.config.mjs` (and the sitemap URL in `public/robots.txt`) drives
canonical URLs, Open Graph tags, structured data URLs, and the sitemap.

### Canonical domain (required Vercel settings)

The official canonical domain is **`https://arkleyschools.com`** (non-www).
Everything the repository emits (canonicals, sitemap, robots.txt, Open Graph,
JSON-LD) already uses the non-www host, and `vercel.json` permanently redirects
any request arriving on `www.arkleyschools.com` to the non-www domain.

The Vercel project's domain settings must match, otherwise Vercel redirects at
the edge before this repository's rules run. In the Vercel dashboard, under
Project → Settings → Domains:

1. Add both `arkleyschools.com` and `www.arkleyschools.com`.
2. Set `arkleyschools.com` as the **primary** domain (no redirect on it).
3. Set `www.arkleyschools.com` to **Redirect to** `arkleyschools.com`
   with a 308/301 permanent redirect.

If `arkleyschools.com` currently redirects to `www.arkleyschools.com`, the
primary/redirect assignment above is reversed in the dashboard and must be
swapped. Google Search Console cannot fetch the sitemap reliably while the
sitemap's host redirects away from itself.
