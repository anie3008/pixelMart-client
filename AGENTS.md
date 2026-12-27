# PixelMart Client — AGENTS Guide

## 1. Purpose
This file defines how AI agents and contributors should work in `pixelmart-client`.
Follow these rules to keep the frontend simple, consistent, and aligned with the approved PixelMart MVP.

## 2. Tech & Project Constraints
- **Framework:** Next.js (App Router) + **TypeScript**.
- **Styling:** Tailwind CSS.
- **UI primitives:** shadcn/ui; follow `DESIGN.md` for colors, typography, spacing, and component styling.
- **Auth:** Better Auth **session-based** only.
- **API:** REST calls to `pixelmart-server` (separate repo).
- **Payments:** Stripe Test Mode via backend checkout endpoints.

### Hard constraints
- Do **not** introduce JWT/JWKS authentication.
- Do **not** implement a separate authentication system.
- Do **not** add Zod or additional validation libraries for now.
- Do **not** add Mongoose/Prisma/PostgreSQL or backend database logic in this repo.
- Do **not** build the entire application at once.
- Do **not** add MVP-excluded features (admin commission management, wallet/payouts, Stripe Connect, automated payouts, email verification, separate seller-store collection, product `draft` status).
- Seller dashboard displays server-computed total sales and earnings after the fixed 10% PixelMart platform fee; do not add wallet/payout UI.

## 3. Coding Conventions
- Use **TypeScript** with simple, explicit types. Avoid `any` unless unavoidable.
- Keep components small and readable; prefer clear names over clever abstractions.
- Use **feature-oriented** organization:
  - route composition in `src/app/`
  - feature code in `src/features/<feature>/`
  - shared UI in `src/components/`
  - shared helpers in `src/lib/`
  - shared types in `src/types/`
- Keep route files thin (layout/data wiring/composition), not full business logic.
- Reuse existing components/helpers before creating new ones.
- Handle loading, empty, error, and success states for user-facing flows.
- Use consistent naming:
  - components: `PascalCase.tsx`
  - hooks: `useSomething.ts`
  - utilities: `camelCase.ts`
  - route folders: Next.js conventions

## 4. Reusable-Code Principles
- **shadcn/ui** primitives live in `src/components/ui/`.
- Shared layout pieces (navbar, footer, dashboard shell) live in `src/components/layout/`.
- Shared feedback UI (spinner, empty state, error, badges) lives in `src/components/feedback/`.
- Feature-specific UI belongs in `src/features/<feature>/` and should only be promoted to shared components when reused.
- Centralize REST calls in `src/lib/api.ts`; do not scatter raw `fetch` calls across pages/components.
- Centralize constants (roles, categories, statuses, route labels) in `src/lib/constants.ts`.
- Avoid premature abstraction: create a helper/component when it removes real duplication.

## 5. API & Auth Rules
- Use the central API client for all server communication (REST `/api/v1`, Better Auth at `/api/auth/*`; response `{ success, data, message }` / `{ success, error }`).
- Include credentials/session handling required by Better Auth.
- Treat the server as the source of truth for permissions and data.
- Client-side role checks are for UX only; never rely on them for security.
- Do not expose secrets in client code. Only `NEXT_PUBLIC_*` env vars may be used in browser-exposed code.
- For checkout/download actions, call backend endpoints and follow server-provided results/URLs.

### Auth & user management rules
- Roles are strictly `admin`, `seller`, `buyer`; new users are always `buyer`. Never send or offer role selection from the registration form.
- Registration fields: required `name`, required valid `email`, required `password` (min 6 chars, at least one uppercase and one lowercase letter), optional profile photo uploaded via backend imgbb endpoint.
- Validate required fields and password strength on the frontend, display clear inline/toast errors (including duplicate email), show a success toast, auto sign in, and redirect to the Buyer homepage. Do not implement email verification.
- Seller application: "Become a Seller" modal in the buyer dashboard with required `storeName`, `storeDescription`, `contactInfo`; store name must be unique among approved seller applications/stores (backend-enforced). Store info is kept in the application, separate from the personal profile; no separate seller-store collection.
- Submitted applications are `pending` (`pending` | `approved` | `rejected`); application status is not a stakeholder role, and submitting never grants Seller permissions. Only Admin approves/rejects; approval changes role to `seller` on the server, rejection retains `buyer`.
- Do not store imgbb credentials in client code; do not implement a separate auth system or JWT/JWKS.

### Product UI rules
- Product statuses are `pending`, `approved`, `rejected` (no `draft`); creating a product submits it as `pending`. Only `approved` products appear in public listings/details.
- Sellers edit/delete only their own products, see rejection reasons, and can edit/resubmit rejected products; editing an approved product saves visible changes without re-review.
- Seller dashboard shows server-computed total sales and net earnings (fixed 10% PixelMart platform fee); do not compute commission or payouts on the client.
- Categories are created/managed by Admin only; Sellers select one existing primary category.
- Tags are optional and searchable; Admin can moderate inappropriate/misleading tags.
- Discount price (optional) must be lower than regular price; no discount scheduling/expiry in MVP.
- One required thumbnail, optional multiple preview images, and multiple private downloadable files per product.
- Do not add demo videos, live demo links, or client-only permission checks as a substitute for backend enforcement.

## 6. UI & Styling Rules
- Use Tailwind CSS utility classes consistently.
- Prefer shadcn/ui primitives for common controls (buttons, inputs, dialogs, tables, badges, cards).
- Keep UI beginner-friendly, accessible, and responsive:
  - label form fields
  - show validation/error messages near inputs
  - use clear button states (loading/disabled)
  - provide empty states for lists/tables
- Do not add heavy UI libraries beyond the approved stack.

## 7. Development Workflow
1. **Inspect first** — understand existing files and patterns before changing anything.
2. **Work in small slices** — implement one feature or logical module at a time.
3. **Explain decisions** — briefly document important implementation choices.
4. **Keep changes scoped** — do not refactor unrelated files.
5. **Test before moving on** — verify the feature works (happy path + key error cases).
6. **Wait for approval** — only proceed to the next feature after approval.

## 8. Do / Don't
### Do
- Keep code simple, readable, reusable, and maintainable.
- Follow the feature-oriented structure.
- Reuse shadcn/ui and shared components.
- Add only files/folders needed for the current feature.

### Don't
- Don't create empty folders or unnecessary layers.
- Don't add unapproved dependencies.
- Don't introduce JWT/JWKS or a custom auth system.
- Don't copy KIN/BigBite structures blindly.
- Don't implement excluded MVP features.
- Don't modify unrelated code.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
