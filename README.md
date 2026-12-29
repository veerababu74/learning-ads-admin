# Chocolate storefront

Next.js + TypeScript frontend for the chocolate shop. Catalog, blog, and reviews currently come from dummy data in `lib/data.ts`. Cart state is stored in the browser.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

- `/` home
- `/products` catalog with dummy filters
- `/products/[slug]` product detail
- `/cart` cart
- `/checkout` dummy checkout
- `/blog` and `/blog/[slug]`
- `/about`, `/faq`

## Deploy

This site is set up for Netlify. Build command: `npm run build`. Publish directory: `.next`. Node.js 22 is required because Next.js 16 needs Node 20.9 or newer. The Next.js runtime plugin is declared in `netlify.toml` so Netlify does not publish the raw `.next` folder.

## Backend later

Replace the helpers in `lib/data.ts` with API calls. Keep the TypeScript types in `lib/types.ts` as the contract.
