# PixelMart

PixelMart is a creative-studio-style digital product marketplace for website templates, UI kits, source code, graphics, illustrations, e-books and presentation templates.

## Key features

- Neo-brutalist public marketplace with dark mode
- MongoDB-backed product search, filters, sorting and pagination
- Product detail galleries, licenses and live-preview modal
- Better Auth with MongoDB, Google login and JWT
- MongoDB-backed cart, wishlist, orders, reviews and seller applications
- Product/profile image uploads and secure digital downloads through the backend
- Buyer, seller and admin dashboards
- MongoDB-backed seller/admin dashboards and coupons
- Command palette and catalog-search recommendations

## Packages

Next.js, React, TypeScript, Tailwind CSS, Better Auth, MongoDB adapter, next-themes, Framer Motion, Lucide React, Recharts, Sonner, SweetAlert2, Stripe JS, cmdk, Radix UI, class-variance-authority, clsx and tailwind-merge.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Client environment

Set the public origin of the separate backend in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

The backend must provide the marketplace API routes and Better Auth endpoints used by this client. Keep MongoDB, Better Auth secrets, Google OAuth secrets and ImgBB API keys in the backend environment only. The client does not contain server routes or a catalog migration script.

For a separate backend origin, configure its CORS policy to allow the client origin with credentials. Set Better Auth's public URL and Google OAuth callback URL on the backend, not in this client.

## Code organisation

1. `src/app` contains route groups, layouts and pages.
2. `src/components/shared` contains the navbar, footer, providers and global widgets.
3. `src/components/home` and `src/components/products` contain marketplace UI.
4. `src/components/dashboard` contains the shared responsive dashboard shell.
5. `src/lib` contains client API and Better Auth client helpers.
6. `src/types` contains shared TypeScript types.

## Suggested commit messages

1. chore: initialize PixelMart Next.js project
2. feat: add pixel playground theme and dark mode
3. feat: configure Better Auth and MongoDB
4. feat: create public and dashboard layouts
5. feat: build marketplace navigation and footer
6. feat: add homepage hero and asset spotlight
7. feat: add featured, trending and review sections
8. feat: build explore page URL filters
9. feat: create product detail gallery
10. feat: add license badge and live preview
11. feat: add cart and checkout pages
12. feat: integrate Stripe payment result pages
13. feat: build command palette
14. feat: create buyer dashboard
15. feat: add Pixel Points and purchase views
16. feat: create seller dashboard
17. feat: add seller product and earnings pages
18. feat: create admin dashboard
19. feat: add moderation and coupon controls
20. feat: add PixelBot recommendations
21. feat: add wishlist and comparison foundations
22. feat: add loading, error and not-found states
23. docs: document setup and environment variables
