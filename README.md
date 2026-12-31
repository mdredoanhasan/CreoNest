<<<<<<< HEAD
# PixelMart (Client)

PixelMart is a creative-studio-style, multi-vendor digital product marketplace for website templates, UI kits, source code, graphics, illustrations, e-books and presentation templates. Creators publish and sell their work, and customers discover, buy and securely download it.
=======
# CreoNest

CreoNest is a creative-studio-style digital product marketplace for website templates, UI kits, source code, graphics, illustrations, e-books and presentation templates.
>>>>>>> 66cf756 (Add some new features)

## Links

| Resource | URL |
|---|---|
| Live site | https://pixelmart-iota.vercel.app |
| Live API | https://pixelmart-server-orcin.vercel.app |
| Client repository | https://github.com/mdredoanhasan/PixelMart |
| Server repository | https://github.com/mdredoanhasan/PixelMart-Server |

## Purpose

To give independent creators one place to sell digital assets, and to give buyers transparent product information, secure payment and instant access to what they purchase.

## Key Features

### Marketplace
- Neo-brutalist public design with dark mode
- Product search, filters, sorting and pagination backed by MongoDB
- Product detail pages with image galleries, licenses and a live preview modal
- Command palette and catalog-search recommendations

### Accounts
- Email/password and Google login with Better Auth and JWT
- Cart, wishlist, orders and reviews
- Seller application flow
- Product and profile image uploads
- Secure digital downloads

### Dashboards
- **Buyer:** purchases, downloads, reviews and profile
- **Seller:** product management, sales and earnings
- **Admin:** moderation, management and coupons

## Tech Stack and NPM Packages

| Area | Packages |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| Styling and UI | Tailwind CSS, Radix UI, class-variance-authority, clsx, tailwind-merge, next-themes |
| Authentication | Better Auth, MongoDB adapter |
| Animation | Framer Motion |
| Charts | Recharts |
| Notifications | Sonner, SweetAlert2 |
| Payment | Stripe JS |
| Icons and commands | Lucide React, cmdk |

## Project Structure

```text
src/
├── app/                    # Route groups, layouts and pages
├── components/
│   ├── shared/             # Navbar, footer, providers, global widgets
│   ├── home/               # Home page sections
│   ├── products/           # Marketplace UI
│   └── dashboard/          # Responsive dashboard shell
├── lib/                    # API and Better Auth client helpers
└── types/                  # Shared TypeScript types
```

## Getting Started

### Prerequisites
- Node.js (LTS) and npm
- The PixelMart server running locally or deployed

### Installation

```bash
git clone https://github.com/mdredoanhasan/PixelMart.git
cd PixelMart
npm install
```

### Environment Variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

In production, set it to `https://pixelmart-server-orcin.vercel.app`. MongoDB, Better Auth, Google OAuth and ImgBB secrets stay on the server only.

### Run

```bash
npm run dev
```

Open http://localhost:3000.

## Deployment

<<<<<<< HEAD
The client is deployed on Vercel. Set `NEXT_PUBLIC_API_URL` in the project settings, and allow the client origin (with credentials) in the server's CORS configuration.
=======
1. chore: initialize CreoNest Next.js project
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
15. feat: add CreoNest Points and purchase views
16. feat: create seller dashboard
17. feat: add seller product and earnings pages
18. feat: create admin dashboard
19. feat: add moderation and coupon controls
20. feat: add CreoNest Assistant recommendations
21. feat: add wishlist and comparison foundations
22. feat: add loading, error and not-found states
23. docs: document setup and environment variables
>>>>>>> 66cf756 (Add some new features)
