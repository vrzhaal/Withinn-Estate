# PROPERTY AGENCY & MANAGEMENT

A premium property marketplace and management platform: cinematic public site (3D hero, smooth
scroll, page transitions, bilingual EN/ID) plus a full admin console with real property CRUD,
image upload, inquiry management and settings — backed by a real Postgres database.

---

## 1. Project structure

```
.
├── index.html                     # SPA shell: fonts, SEO/OG defaults, #root
├── netlify.toml                   # build, SPA fallbacks, role-gated /admin/*, asset caching
├── drizzle.config.ts              # migrations → netlify/database/migrations
├── tailwind.config.ts             # design tokens (ivory / charcoal / bronze / brown, fonts)
├── db/
│   ├── index.ts                   # Drizzle client bound to Netlify DB
│   └── schema.ts                  # properties, property_images, property_features,
│                                  # agents, inquiries, settings
├── netlify/
│   ├── database/migrations/       # generated SQL (applied by the platform, never by hand)
│   └── functions/                 # the API — every file declares its own config.path
│       ├── properties.mts         # GET /api/properties · POST /api/properties
│       ├── properties-item.mts    # GET|PUT|PATCH|DELETE /api/properties/:id  (id or slug on GET)
│       ├── property-images.mts    # POST/PATCH /api/properties/:id/images, DELETE .../:imageId
│       ├── images.mts             # GET /api/images/:key  (serves Netlify Blobs)
│       ├── inquiries.mts          # POST (public) · GET (admin)
│       ├── inquiries-item.mts     # PATCH /api/inquiries/:id  (status)
│       ├── agents.mts             # GET (public) · POST (admin)
│       ├── agents-item.mts        # PUT|DELETE /api/agents/:id
│       ├── settings.mts           # GET (public) · PUT (admin)
│       ├── stats.mts              # GET /api/stats  (admin dashboard aggregates)
│       ├── seed.mts               # POST /api/seed  (8 sample properties + agents + settings)
│       └── _shared/               # auth, http helpers, zod schemas, serializers, seed data
└── src/
    ├── main.tsx                   # Router → Language → Settings → Auth → Favorites → Toast
    ├── App.tsx                    # routes, loading screen, cursor, page transitions
    ├── index.css                  # Tailwind layers + component classes (.shell, .field, .glass…)
    ├── types/property.ts          # Property, Agent, Inquiry, Settings, filters
    ├── lib/
    │   ├── i18n/{en.json,id.json,LanguageProvider.tsx}
    │   ├── format.ts              # price / area / date / slugify
    │   ├── whatsapp.ts            # single place that builds wa.me links
    │   ├── cursor.ts, cn.ts
    ├── services/                  # API abstraction layer (UI never calls fetch directly)
    │   ├── api.ts                 # request wrapper + ApiError
    │   ├── properties.ts          # CRUD, uploads, mock fallback when the API is unreachable
    │   ├── inquiries.ts, agents.ts, settings.ts, stats.ts
    ├── context/                   # Auth (Netlify Identity), Settings, Favorites
    ├── hooks/                     # useProperties, useLenis, useCountUp, useTilt, useSeo,
    │                              # useWebGLSupport, useMediaQuery
    ├── components/
    │   ├── layout/                # Navbar, Footer, PublicLayout, CustomCursor,
    │   │                          # LoadingScreen, PageTransition, ScrollProgress, WhatsAppFab
    │   ├── three/                 # ArchitecturalModel, HeroCanvas, LazyHeroScene (+ fallback)
    │   ├── home/                  # Hero, Services, FeaturedCarousel, About, PropertyMap, Contact
    │   ├── property/              # PropertyCard, PropertyFilterBar, Lightbox
    │   ├── admin/ImageUploader.tsx# drag & drop, preview, reorder, cover, delete
    │   └── ui/                    # Button, Reveal, Modal, Badge, Toast, EmptyState, Spinner…
    ├── pages/                     # Home, Properties, PropertyDetail, Favorites, NotFound
    │   └── admin/                 # AdminLayout, AdminLogin, AdminDashboard, AdminProperties,
    │                              # AdminPropertyForm, AdminInquiries, AdminAgents, AdminSettings
    └── data/mockProperties.ts     # offline sample portfolio (fallback only)
```

## 2. Stack, and one deliberate deviation

| Requested | Built | Why |
| --- | --- | --- |
| Next.js | **Vite + React 18 + TypeScript SPA** | This is a Netlify site with a Functions directory, not a Next runtime. Everything else in the brief (SSR-free routing, API layer, SEO tags, code splitting) is satisfied, and the SPA fallbacks in `netlify.toml` keep clean URLs such as `/properties/luxury-villa-seminyak`. |
| Supabase (or equivalent) | **Netlify DB (Postgres) + Drizzle ORM** | Same guarantees — persistent, migrated SQL storage — with zero external accounts. |
| Supabase Storage | **Netlify Blobs**, served via `/api/images/:key` | Uploads stay inside the platform; the API returns a stable URL. |
| Supabase Auth | **Netlify Identity** (`@netlify/identity`) | Passwords are hashed and stored by Identity (GoTrue) — nothing is ever stored in plaintext by this app. |

Animation and 3D as specified: **Framer Motion**, **Lenis** smooth scroll, **Three.js / React Three
Fiber / Drei**, **Recharts** for the admin charts, **Lucide React** icons.

## 3. Run it

```bash
npm install
npm run dev          # Vite dev server on http://localhost:5173  (UI only, mock data)
netlify dev          # RECOMMENDED: site + functions + database + Identity on http://localhost:8889
```

Other scripts: `npm run build` (typecheck + production bundle), `npm run typecheck`,
`npm run preview`.

`npm run dev` alone has no `/api`, so `propertyService` transparently falls back to the eight
bundled sample properties — the public site is fully browsable, but admin writes will fail. Use
`netlify dev` for the real thing.

## 4. Environment variables

Nothing needs to be set by hand for the standard path. The platform injects:

| Variable | Provided by | Used for |
| --- | --- | --- |
| `NETLIFY_DATABASE_URL` | Netlify DB (when the database is connected) | Drizzle client in `db/index.ts` |
| Identity endpoint + `nf_jwt` cookie | Netlify Identity | login, role checks, CDN role gating |
| Blobs credentials | Netlify Blobs | image storage |

Optional: a Google Maps / Mapbox key. **None is configured**, so `PropertyMap` renders a
hand-built interactive map (real coordinates, clickable markers, preview cards) and the property
detail page embeds OpenStreetMap. Swap in a tile provider later without touching anything else.

## 5. Connect the database

1. In the Netlify UI, add **Netlify DB** to the project (or run `netlify db init` locally).
2. Deploy. Migrations in `netlify/database/migrations/` are applied by the platform automatically.
3. Seed the sample portfolio — sign in as admin, open **Admin → Properties**, and press
   **Seed sample data** (or `curl -X POST https://<site>/api/seed` while authenticated). Seeding is
   idempotent: it returns `409` once any property exists.

To change the schema: edit `db/schema.ts`, run `npx drizzle-kit generate`, commit the new folder
under `netlify/database/migrations/`. Never apply migrations manually.

## 6. Admin login

1. Netlify Identity is already enabled for this site. In **Project configuration → Identity**,
   invite a user with the email **`admin@example.com`**.
2. Accept the invite and set a password. Use a strong generated value, for example
   `PAM-Demo-2026!x7Qv` — **this demo password MUST be replaced before production.** No real
   production credentials exist anywhere in this repository.
3. Give that user the `admin` role: Identity → the user → **Edit user metadata** →
   `app_metadata: { "roles": ["admin"] }`. Without the role the console shows the *Restricted
   Area* state and every privileged endpoint answers `401`.
4. Sign in at **`/admin/login`**.

Protection is layered:

* `netlify.toml` gates `/admin/*` at the CDN with `conditions = { Role = ["admin"] }` and redirects
  everyone else to `/admin/login`.
* `AdminLayout` re-checks the role client-side for UX.
* Every privileged function calls `requireAdmin()` server-side — the actual security boundary.
* Non-public properties return `404` (not `401`) to anonymous callers so drafts aren't disclosed.
* Uploads are validated for MIME type and capped at 4 MB on both client and server.

## 7. Add a property

1. **Admin → Add Property** (`/admin/properties/new`).
2. Fill in title (the slug auto-generates and stays editable), price, currency, location, address,
   type, status, description.
3. Details: bedrooms, bathrooms, land/building size, parking, year built, certificate, agent.
4. Tick features (pool, garden, garage, parking, furnished, ocean view, smart home, security, A/C).
5. Drop images into the uploader. In *create* mode they queue and upload to Netlify Blobs the
   moment you save; in *edit* mode they upload immediately. Reorder by dragging a tile or with the
   arrow buttons, set the cover with the star, delete with the bin.
6. Optional: latitude/longitude, a per-property WhatsApp override, SEO title and description.
7. Save with **Save Property**, **Save as Draft**, or **Save & Publish**. Editing loads everything
   back; **Delete** always asks for confirmation.

Statuses `DRAFT · PUBLISHED · FEATURED · SOLD · RENTED · ARCHIVED` render as badges everywhere, and
the properties table also offers View, Edit, Duplicate, Publish/Unpublish and Delete inline.

## 8. WhatsApp number

One source of truth: **Admin → Settings → WhatsApp Number** (`settings` table). The floating
button, contact section and footer all read it at runtime, so changing it needs no redeploy.
Precedence on a property page: `property.whatsappOverride` → `agent.whatsapp` → global setting.

## 9. Deploy to production

```bash
git push        # continuous deployment, or:
netlify deploy --prod
```

Before going live: connect Netlify DB, seed, invite the real admin user and **change the demo
password**, then set the company profile, WhatsApp number, socials and SEO defaults in
**Admin → Settings**.

## 10. Performance & accessibility notes

* Three.js lives in its own lazy chunk and only mounts when WebGL exists, motion isn't reduced and
  the viewport is ≥768px — otherwise a premium still image stands in. No 3D code is loaded on
  pages that don't use it.
* The entire admin console (including Recharts) is a separate lazy bundle.
* `prefers-reduced-motion` disables the intro, cursor, parallax and count-ups.
* Images are lazy-loaded and served through the image CDN with width/quality parameters.
