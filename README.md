# jhumK

Statement jewellery e-commerce — Next.js app with local data storage (Supabase-ready).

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
| `/checkout` | Checkout |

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
public/images/      # Jewellery photography (including brand logo)
```

## Brand

- Name: **jhumK**
- Palette: champagne `#F1E5D3`, royal wine `#641C32`, antique gold `#B28A48`, emerald `#174B3D`, espresso `#291C19`
- Logo: `public/images/brand/jhumk-logo.png`
