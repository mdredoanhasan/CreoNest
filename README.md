# PixelMart (Client)

PixelMart is a creative-studio-style, multi-vendor digital product marketplace for website templates, UI kits, source code, graphics, illustrations, e-books and presentation templates. Creators publish and sell their work, and customers discover, buy and securely download it.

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

The client is deployed on Vercel. Set `NEXT_PUBLIC_API_URL` in the project settings, and allow the client origin (with credentials) in the server's CORS configuration.
