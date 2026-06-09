# Heritage Lustre

Timeless antique jewellery e-commerce — Next.js full-stack app with local data storage (Supabase-ready).

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

| Route | Description |
|-------|-------------|
| `/` | Homepage |
| `/collections` | Shop collection with category filters |
| `/products/[slug]` | Product detail |
| `/checkout` | Secure checkout |

## API routes

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/products` | GET | List products (`?category=`, `?slug=`) |
| `/api/categories` | GET | List categories |
| `/api/newsletter` | POST | Subscribe email (saved to `data/newsletter.json`) |

## Project structure

```
src/
  app/              # App Router pages & API
  components/       # React components by feature
  lib/data/         # Product & category seed data
  lib/db/           # Local persistence (Supabase later)
  types/            # TypeScript interfaces
public/images/      # Jewellery photography
data/               # Local JSON storage
.cursor/rules/      # Cursor AI project rules
```

## Images

Product photos are organized under `public/images/`:

- `hero/` — Homepage hero
- `categories/` — Collection category cards
- `products/` — Individual pieces
- `craftsmanship/` — Brand story section

## Future: Supabase

Data access is isolated in `src/lib/db/`. When migrating, add Supabase client and replace local store implementations without changing UI components.
