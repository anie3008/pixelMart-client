# PixelMart Client — Architecture

## 1. Overview
PixelMart is a multi-vendor digital marketplace initially targeting Bangladesh. This repository (`pixelmart-client`) is the **Next.js frontend**. It provides the user interface for buyers, sellers, and admins, and communicates with `pixelmart-server` through REST APIs.

The client is responsible for UI, routing, form interactions, session-aware UX, and calling backend APIs. Business rules, data persistence, authentication validation, payments, and file security are enforced by the server.

## 2. Technology Stack
- **Framework:** Next.js (App Router)
- **Language:** TypeScript (throughout)
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui (reusable primitives, Tailwind-based); visual tokens and component styling are defined in `DESIGN.md`
- **Authentication:** Better Auth (session-based, no email verification)
- **Payments:** Stripe Test Mode (checkout initiated via backend)
- **API:** REST (JSON) to `pixelmart-server`, base path `/api/v1`
- **File uploads:** Sent to backend endpoints (backend handles storage with Multer / imgbb)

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
- Handles file uploads, secure downloads, and seller sales/earnings reporting.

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
      (buyer)/                  # authenticated buyer pages
        dashboard/page.tsx      # buyer dashboard ("Become a Seller" action)
        cart/page.tsx
        checkout/
          success/page.tsx
          cancel/page.tsx
        purchases/page.tsx
        purchases/[orderId]/page.tsx
      (seller)/                 # seller dashboard (approved sellers)
        dashboard/page.tsx      # includes total sales, 10% PixelMart fee, earnings
        products/page.tsx
        products/new/page.tsx
        products/[id]/edit/page.tsx
        orders/page.tsx
      (admin)/                  # admin panel
        dashboard/page.tsx
        users/page.tsx
        sellers/page.tsx        # seller application review
        categories/page.tsx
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
      seller/                   # seller application modal + seller dashboard UI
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
- **Server is the source of truth** for users, products, orders, payments, reviews, seller sales/earnings, and permissions.
- Use server-fetched data for pages that need authoritative state.
- Keep local state small (form inputs, UI toggles, filters).
- **Cart (MVP):** client-side cart (simple local state/storage) for speed and simplicity. The server re-validates product data and prices when creating checkout/orders.
- Seller total sales and net earnings are server-computed (fixed 10% PixelMart platform fee); client only displays them.
- Shared TypeScript types describe API request/response shapes used by the client.

## 6. Authentication & User Management (Better Auth, session-based)
- Authentication uses **Better Auth sessions** backed by MongoDB Atlas via the Better Auth MongoDB Adapter on the server (no JWT/JWKS, no separate auth system).
- **Email verification is not implemented** in this version; registration signs the user in immediately.
- The client uses Better Auth session state to determine signed-in UI and route access; protected pages/layouts (`buyer`/`seller`/`admin`) require a valid session and appropriate role for UX.
- Every protected API operation is independently validated by the server using Better Auth session validation.
- User additional fields on the Better Auth `user` document: `role` (Admin-approved, default `buyer`), `status` (`active` | `suspended`), and optional `image` (imgbb URL).

### Roles
- Exactly three stakeholder roles: `admin`, `seller`, `buyer`.
- Every newly registered user receives `buyer` by default; users cannot select or assign their own roles.
- Only an authorized Admin can grant Seller permissions or assign Admin privileges through a trusted administrative process.

### Registration UI
- Fields: **name** (required), **email** (required, valid email format), **password** (required, minimum 6 characters, at least one uppercase and one lowercase letter), **profile photo** (optional, uploaded to imgbb via backend endpoint).
- Validate required fields and password strength on the frontend and display clear, user-friendly messages (including duplicate email errors and backend validation errors).
- Show a success toast after successful registration, automatically sign in the user, and redirect to the Buyer homepage.
- Session persists until sign-out or configured session expiration.

### Seller application & approval UI (Feature 2)
- A registered `buyer` requests Seller access via a **"Become a Seller"** action in their dashboard, which opens a modal.
- Modal fields (all required): **Store Name**, **Store Description**, **Contact Information**.
- Store name must be unique among active (approved) seller stores/applications (uniqueness is enforced by the backend).
- Store information is maintained in the seller application, separately from the user's personal profile (no separate seller-store collection).
- Submitted applications receive `pending` status; submitting an application never grants Seller permissions.
- Seller application statuses are `pending`, `approved`, `rejected`; status is **not** a stakeholder role.
- Admin reviews pending applications and can approve or reject them; only Admin can change application status.
- On approval, the backend changes the user's role to `seller`; rejected applicants retain `buyer` and may see Admin feedback.

## 7. API Integration
- All backend communication goes through a single REST API client (`src/lib/api.ts`) targeting `/api/v1` (Better Auth routes at `/api/auth/*`).
- The API client handles:
  - base URL (`NEXT_PUBLIC_API_URL`)
  - JSON and `multipart/form-data` requests
  - credential/session forwarding as required
  - consistent error normalization for UI: `{ success, data, message }` / `{ success, error: { code, message } }`
- Feature code calls small API helpers rather than duplicating `fetch` logic.
- Main endpoint groups consumed by the client:
  - **Auth/users:** `/api/auth/*`, `GET/PATCH /api/v1/me`, `POST /api/v1/uploads/profile-photo`, admin `/api/v1/admin/users`
  - **Seller applications & reporting:** `POST /api/v1/seller-applications`, `GET /api/v1/seller-applications/me`, admin `/api/v1/admin/seller-applications`, `GET /api/v1/seller/sales-summary`
  - **Categories:** `GET /api/v1/categories`, admin `/api/v1/admin/categories`
  - **Products:** `GET /api/v1/products`, `GET /api/v1/products/:slug`, seller `/api/v1/seller/products` (+ `resubmit`), admin `/api/v1/admin/products` (+ `approve`/`reject`)
  - **Checkout/orders/payments:** `POST /api/v1/checkout/session`, `GET /api/v1/orders/me`, `GET /api/v1/orders/:id`, `GET /api/v1/seller/orders`, `GET /api/v1/admin/orders`, `GET /api/v1/payments/session/:sessionId`
  - **Downloads/reviews:** `GET /api/v1/orders/:orderId/downloads`, `GET /api/v1/downloads/:productId/:fileKey`, `GET/POST /api/v1/products/:productId/reviews`, admin `DELETE /api/v1/admin/reviews/:id`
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
  6. Backend webhook confirms payment and updates records (including 10% PixelMart fee / seller earnings snapshots).
- The purchases page reflects server-confirmed payment state.

## 9. Security Considerations
- Role-aware UI is for usability only; server enforces real authorization.
- Protected route layouts guard buyer/seller/admin areas.
- No private product files are exposed through public URLs.
- Download actions request server-generated secure access after ownership/payment verification.
- Forms use basic client-side checks for UX; server performs authoritative validation.
- Sensitive config (Stripe secrets, DB credentials, auth secrets, imgbb key) lives only on the server.

## 10. Product Management (UI Contract)
The product UI follows these approved rules; the backend enforces all of them authoritatively.

### Product fields
- **Title:** required, non-whitespace, entered by Seller.
- **Description:** required, non-whitespace; explains features, contents, purpose, and compatibility where relevant.
- **Category:** one primary category per product; Sellers select from Admin-managed categories only (Sellers cannot create/rename/delete categories).
- **Tags:** optional; help buyers discover products in search; Admin can moderate inappropriate/misleading tags.
- **Pricing:** Seller sets regular price; discount price optional and must be lower than regular price; no min/max price limits in MVP; no discount scheduling/expiry in MVP; Seller price changes do not need Admin approval.
- **Thumbnail:** exactly one required thumbnail image (shown on product cards).
- **Preview images:** optional multiple publicly visible images (shown on product details).
- **Downloadable files:** a product can contain multiple downloadable files; private, never exposed through public URLs.

### Product statuses and approval workflow
Statuses: `pending`, `approved`, `rejected` (**no `draft` status**).

1. Seller creates a product; it is saved directly as `pending` for Admin review.
2. Admin reviews and either approves (`approved`) or rejects (`rejected`, optionally providing a rejection reason).
3. Only `approved` products are publicly visible/discoverable.
4. `rejected` products stay unpublished; Seller can edit and resubmit (`pending`).
5. Seller can edit an `approved` product at any time; saved changes become publicly visible immediately without another Admin review.

### Ownership and moderation in UI
- Sellers can only view/edit/delete/submit their own products and see rejection reasons; only Admin approves or rejects submissions.
- Seller dashboard displays total sales and earnings (net after the fixed 10% PixelMart platform fee), computed by the server.
- Admin can manage categories, review submissions, provide rejection reasons, moderate published products/tags, and remove products when necessary.
- Demo videos and live demo links are excluded from MVP.

### Deferred decisions (not yet specified)
- Exact maximum upload size and final downloadable file-format allowlist (backend technical planning).
- Final file-storage provider.
- Product deletion behavior when existing purchases exist, and buyer download-access policy after deletion.

## 11. MVP Scope
### In scope
- Buyer: register/login (no email verification), optional imgbb profile photo, "Become a Seller" application modal, browse/search/filter, product details, cart, Stripe Test Mode checkout, purchase history, secure downloads, reviews.
- Seller: submit seller application and approval status, dashboard with total sales/earnings (10% PixelMart platform fee), product CRUD (created `pending`, resubmit rejected), upload thumbnails/preview images/downloadable files, set prices/discounts, view own listings and sales/orders.
- Admin: dashboard, manage users/sellers, approve/suspend users, review/approve/reject seller applications, manage categories, approve/reject product submissions with rejection reasons, moderate products/tags, manage orders/reviews.

### Explicit exclusions (not in MVP)
- Admin commission management (10% platform fee is fixed)
- Seller wallet or payout requests
- Stripe Connect
- Automated seller payouts
- Email verification
- Separate seller-store collection
- Product `draft` status
- Discount scheduling/expiry dates
- Demo videos and live demo links

## 12. Development Phases (feature-by-feature)
1. **Foundation** — project setup, Tailwind/shadcn setup, base layouts, API client.
2. **Auth & user management** — Better Auth session integration, registration validation + success toast + auto sign-in + redirect (no email verification), imgbb photo upload via backend, buyer default role, seller application UI, protected routes.
3. **Seller applications & admin review** — "Become a Seller" modal (store name/description/contact) in buyer dashboard, application status, and Admin approve/reject UI with role update on approval.
4. **Categories & product management** — admin category management and approval UI; seller product CRUD (created `pending`, resubmit rejected) and thumbnail/preview/file upload UI.
5. **Storefront** — browse/search/filter/product details.
6. **Cart & checkout** — cart UI and Stripe Checkout redirect flow.
7. **Purchases & downloads** — purchase history and secure download actions.
8. **Seller sales/earnings** — display server-computed total sales, 10% PixelMart fee, and net earnings.
9. **Reviews** — purchased-product reviews.
10. **Admin management** — users/sellers/products/orders/reviews moderation.
11. **Hardening** — validation, error handling, responsive polish, end-to-end testing.

Each phase is implemented and tested before moving to the next.
