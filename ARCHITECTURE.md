# PixelMart Client — Architecture

## 1. Overview
PixelMart is a multi-vendor digital marketplace initially targeting Bangladesh. This repository (`pixelmart-client`) is the **Next.js frontend**. It provides the user interface for customers, sellers, and admins, and communicates with `pixelmart-server` through REST APIs.

The client is responsible for UI, routing, form interactions, session-aware UX, and calling backend APIs. Business rules, data persistence, authentication validation, payments, and file security are enforced by the server.

## 2. Technology Stack
- **Framework:** Next.js (App Router)
- **Language:** TypeScript (throughout)
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui (reusable primitives, Tailwind-based)
- **Authentication:** Better Auth (session-based)
- **Payments:** Stripe Test Mode (checkout initiated via backend)
- **API:** REST (JSON) to `pixelmart-server`
- **File uploads:** Sent to backend endpoints (backend handles storage with Multer)

## 3. System Architecture
### Two-repository structure
- `pixelmart-client` — Next.js frontend (this repo)
- `pixelmart-server` — Express.js backend API

### Responsibility boundaries
**Client (this repo):**
- Render pages/layouts and role-based navigation.
- Collect user input and submit requests to the backend.
- Show loading/empty/error/success states.
- Use Better Auth session state for UI access and navigation.
- Redirect users to Stripe Checkout using server-created checkout sessions.

**Server (`pixelmart-server`):**
- Owns business logic and data access (MongoDB Atlas).
- Validates Better Auth sessions independently before protected operations.
- Enforces role/ownership rules.
- Creates Stripe Checkout sessions and verifies webhooks.
- Handles file uploads and secure downloads.

The client never treats client-side checks as security. All protected actions are validated by the server.

## 4. Folder Organization (feature-oriented)
The frontend uses a **feature-oriented** structure. Route files stay thin and compose feature components. Shared UI is reused instead of duplicated. Folders/files are created only when needed (no empty folders).

```text
pixelmart-client/
  ARCHITECTURE.md
  AGENTS.md
  src/
    app/                        # App Router routes/layouts (thin pages)
      layout.tsx
      globals.css
      (public)/                 # storefront pages
        page.tsx                # home
        products/
          page.tsx              # browse/search/filter
          [slug]/
            page.tsx            # product details
      (auth)/                   # login/register
        login/page.tsx
        register/page.tsx
      (customer)/               # authenticated customer pages
        cart/page.tsx
        checkout/
          success/page.tsx
          cancel/page.tsx
        purchases/page.tsx
        purchases/[orderId]/page.tsx
      (seller)/                 # seller dashboard (approved sellers)
        dashboard/page.tsx
        products/page.tsx
        products/new/page.tsx
        products/[id]/edit/page.tsx
        orders/page.tsx
      (admin)/                  # admin panel
        dashboard/page.tsx
        users/page.tsx
        sellers/page.tsx
        products/page.tsx
        orders/page.tsx
        reviews/page.tsx

    features/                   # feature modules (main organization)
      auth/                     # auth UI, session hooks/helpers, types
      products/                 # catalog, product card/grid/filter, seller product form
      cart/                     # cart state, cart UI helpers
      checkout/                 # checkout actions/UI
      orders/                   # purchase history/download UI
      reviews/                  # review form/list UI
      seller/                   # seller dashboard UI
      admin/                    # admin management UI

    components/
      ui/                       # shadcn/ui primitives (button, input, card, table, etc.)
      layout/                   # navbar, footer, container, dashboard shell/sidebar
      feedback/                 # loading, empty state, error message, status badge

    lib/
      api.ts                    # typed REST client (base URL, credentials, errors)
      auth.ts                   # Better Auth client/helpers
      utils.ts                  # small shared helpers (formatPrice, cn, etc.)
      constants.ts              # roles, categories, statuses

    types/                      # shared TypeScript types
      index.ts

  public/                       # static assets (icons/images)
```

**Organization rules:**
- `app/` handles routing and composition only.
- `features/` contains feature-specific components, hooks, and API-facing helpers.
- `components/ui/` contains shadcn/ui primitives and small shared UI wrappers.
- `components/layout/` and `components/feedback/` contain reusable non-feature UI.
- `lib/` contains shared infrastructure (API client, auth, utilities).
- No `services/controllers/models` layers on the client; keep it simple.

## 5. Data & State Strategy
- **Server is the source of truth** for users, products, orders, payments, reviews, and permissions.
- Use server-fetched data for pages that need authoritative state.
- Keep local state small (form inputs, UI toggles, filters).
- **Cart (MVP):** client-side cart (simple local state/storage) for speed and simplicity. The server re-validates product data and prices when creating checkout/orders.
- Shared TypeScript types describe API request/response shapes used by the client.

## 6. Authentication (Better Auth, session-based)
- Authentication uses **Better Auth sessions** (no JWT/JWKS, no separate auth system).
- The client uses Better Auth session state to determine signed-in UI and route access.
- Protected pages/layouts (customer/seller/admin) require a valid session and appropriate role for UX.
- Every protected API operation is independently validated by the server using Better Auth session validation.
- Role-based access is enforced by role (`customer`, `seller`, `admin`) and, where relevant, seller approval status.

## 7. API Integration
- All backend communication goes through a single REST API client (`src/lib/api.ts`).
- The API client handles:
  - base URL (`NEXT_PUBLIC_API_URL`)
  - JSON request/response parsing
  - credential/session forwarding as required
  - consistent error normalization for UI
- Feature code calls small API helpers rather than duplicating `fetch` logic.
- Request/response payloads are typed with shared TypeScript types.

## 8. Payment Integration (Stripe Test Mode)
- Stripe is used in **Test Mode** only.
- The client never handles secret Stripe keys or raw card processing.
- Checkout flow:
  1. Customer confirms cart and requests checkout.
  2. Client calls backend checkout endpoint.
  3. Backend creates pending order/payment records and a Stripe Checkout Session.
  4. Client redirects to Stripe-hosted Checkout.
  5. Stripe redirects back to success/cancel pages.
  6. Backend webhook confirms payment and updates records.
- The purchases page reflects server-confirmed payment state.

## 9. Security Considerations
- Role-aware UI is for usability only; server enforces real authorization.
- Protected route layouts guard customer/seller/admin areas.
- No private product files are exposed through public URLs.
- Download actions request server-generated secure access after ownership/payment verification.
- Forms use basic client-side checks for UX; server performs authoritative validation.
- Sensitive config (Stripe secrets, DB credentials, auth secrets) lives only on the server.

## 10. MVP Scope
### In scope
- Customer: register/login, browse/search/filter, product details, cart, Stripe Test Mode checkout, purchase history, secure downloads, reviews.
- Seller: register as seller, admin approval, dashboard, product CRUD, upload product file/preview images, view own listings and sales/orders.
- Admin: dashboard, manage users/sellers, approve/suspend sellers, moderate products, manage orders/reviews.

### Explicit exclusions (not in MVP)
- Seller earnings dashboard
- Marketplace commission calculation
- Admin commission management
- Seller wallet or payout requests
- Stripe Connect
- Automated seller payouts

## 11. Development Phases (feature-by-feature)
1. **Foundation** — project setup, Tailwind/shadcn setup, base layouts, API client.
2. **Auth** — Better Auth session integration, register/login/logout, protected routes.
3. **Seller onboarding** — seller registration/profile, admin approval flow.
4. **Product management** — seller product CRUD + image/file upload UI.
5. **Storefront** — browse/search/filter/product details.
6. **Cart & checkout** — cart UI and Stripe Checkout redirect flow.
7. **Purchases & downloads** — purchase history and secure download actions.
8. **Reviews** — purchased-product reviews.
9. **Admin management** — users/sellers/products/orders/reviews moderation.
10. **Hardening** — validation, error handling, responsive polish, end-to-end testing.

Each phase is implemented and tested before moving to the next.
