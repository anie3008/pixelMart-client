# PixelMart Client — AGENTS Guide

## 1. Purpose
This file defines how AI agents and contributors should work in `pixelmart-client`.
Follow these rules to keep the frontend simple, consistent, and aligned with the approved PixelMart MVP.

## 2. Tech & Project Constraints
- **Framework:** Next.js (App Router) + **TypeScript**.
- **Styling:** Tailwind CSS.
- **UI primitives:** shadcn/ui.
- **Auth:** Better Auth **session-based** only.
- **API:** REST calls to `pixelmart-server` (separate repo).
- **Payments:** Stripe Test Mode via backend checkout endpoints.

### Hard constraints
- Do **not** introduce JWT/JWKS authentication.
- Do **not** implement a separate authentication system.
- Do **not** add Zod or additional validation libraries for now.
- Do **not** add Mongoose/Prisma/PostgreSQL or backend database logic in this repo.
- Do **not** build the entire application at once.
- Do **not** add MVP-excluded features (seller earnings/commission, admin commission, wallet/payouts, Stripe Connect, automated payouts).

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
- Use the central API client for all server communication.
- Include credentials/session handling required by Better Auth.
- Treat the server as the source of truth for permissions and data.
- Client-side role checks are for UX only; never rely on them for security.
- Do not expose secrets in client code. Only `NEXT_PUBLIC_*` env vars may be used in browser-exposed code.
- For checkout/download actions, call backend endpoints and follow server-provided results/URLs.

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
