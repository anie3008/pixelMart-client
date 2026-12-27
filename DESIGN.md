# PixelMart Client — Design Reference

This file is the visual design reference for `pixelmart-client`. It documents the **existing implemented design** for the homepage and authentication pages, and defines the tokens/patterns to follow for all next features. It complements `AGENTS.md` and `ARCHITECTURE.md`.

## 1. Brand Direction

### Positioning & feel
**A tidy digital marketplace with an editorial, trustworthy tone.** PixelMart should feel calm, clear, and crafted for independent creators and buyers of digital goods. The interface favors strong typography, clear structure, and restrained color over decorative effects.

### Personality
Practical, creative, trustworthy, calm, direct.

### Audience
- **Buyers:** people looking for useful digital products they can purchase and download.
- **Sellers:** independent creators who want a clear place to sell digital goods.
- **Admins:** internal operators who need readable management screens.

### Design principle
Spend visual emphasis on structure and content. One accent color does most of the work. Avoid generic template chrome (gradient washes, heavy shadows, decorative labels, all-caps eyebrows everywhere).

## 2. Visual Identity (Implemented)

### Color tokens
Defined as CSS custom properties in `src/app/globals.css` (`:root`).

| Token | Value | Usage |
|---|---|---|
| `--paper` | `#FAFAF7` | Main page background |
| `--ink` | `#1E2422` | Primary text, headings, brand wordmark |
| `--moss` | `#2E6B5A` | Primary accent: CTAs, focus, links, active brand details |
| `--moss-dark` | `#245445` | Hover state for primary accent |
| `--moss-soft` | `#E8F0ED` | Soft accent background (reserved) |
| `--line` | `#D9E2DC` | Borders, dividers, structural lines |
| `--muted` | `#5E6B66` | Secondary text, helper copy, placeholders context |
| `--error` | `#B94A3A` | Error text |
| `--error-bg` | `#FBEFED` | Error feedback background |
| `--success` | `#2E6B5A` | Success text/accent |
| `--success-bg` | `#EDF5F2` | Success feedback background |
| `--radius` | `4px` | Default control radius |

Supporting neutrals used in components: white (`#FFFFFF` / `#FCFCFA`) for form surfaces, input border `#CFD8D3`, hover border `#9AAAA3`.

### Typography
Loaded via `next/font/google` in `src/app/layout.tsx` and exposed as CSS variables.

- **Display / wordmark / page headings:** `Instrument Serif` (`--font-display`), weight 400. Used for the PixelMart wordmark and major headings.
- **Body / UI:** `DM Sans` (`--font-body`), weights 400/500. Used for body text, labels, buttons, inputs, navigation.
- **Fallbacks:** Georgia/serif for display, Segoe UI/sans-serif for body.

Usage rules:
- Use Instrument Serif for the brand name and primary page titles (`.brand`, `.home-title`, `.auth-title`, `.auth-panel-title`).
- Use DM Sans for everything else (navigation, form labels, inputs, buttons, helper/error text).
- Keep body line-height comfortable (`1.5` global; longer copy `1.7`–`1.75`).
- Avoid adding extra font families unless a future feature clearly needs them.

## 3. Layout & Spacing

### Layout
- **Content max width:** `1120px` (`.site-header-inner`, `.home-page`, `.auth-page`), centered with `24px` horizontal padding.
- **Page structure:** sticky-feeling top header + page content (`.site-main`).
- **Home page:** left-aligned hero content, max text width constrained (`~780px` title, `~580px` lead).
- **Auth pages:** split panel layout (`.auth-layout`) with a brand/info panel on the left and form panel on the right. Collapses to a single column on smaller screens.

### Spacing
- Use a simple 4px-based rhythm (4, 8, 10, 12, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72px as used in existing CSS).
- Keep form fields stacked with consistent gaps (`18px` form gap, `8px` label-to-input gap).
- Keep section spacing generous and readable (home padding `72px 24px 96px`, auth panel padding `56px`).

### Responsive behavior
- Desktop-first existing layout with breakpoints at `960px` and `640px`.
- At `<=960px`: auth layout becomes single-column; form panel stacks below brand panel; decorative pixel grid is hidden.
- At `<=640px`: header wraps, nav becomes full-width, home/auth padding tightens, title sizes reduce via existing clamp/font sizes.
- Touch targets for primary controls are at least `48px` height.

## 4. Components (Implemented Patterns)

### Header / navigation
- **Structure:** `.site-header` with bottom border, inner flex row (`brand` left, nav right).
- **Brand:** pixel-mark grid + "PixelMart" wordmark (`Instrument Serif`).
- **Nav states:** muted links, active link uses ink color. Primary CTA uses moss fill (`.nav-cta`).
- **Session-aware behavior:**
  - Loading: "Checking session..." text.
  - Logged out: "Log in" link + "Create account" CTA.
  - Logged in: role-aware dashboard link (buyer/seller/admin), user name/email + role label, "Sign out" button.

### Buttons / links
- **Primary button (`.button-primary`, `.nav-cta`):** moss background, light text, 4px radius, 48px min height, moss-dark hover, visible focus outline.
- **Secondary button (`.button-secondary`):** transparent/white surface, line border, subtle hover fill.
- **Text/nav action (`.nav-link`, `.nav-button`, `.auth-inline-link`):** muted-to-ink hover; inline auth links are moss and underlined.
- **Disabled/loading:** reduced opacity and `not-allowed` cursor; label changes to loading text.

### Forms
- **Fields:** `.field` wraps label + input + optional hint/error.
- **Labels:** visible `.field-label` above each input.
- **Inputs (`.field-input`):** white background, `#CFD8D3` border, 4px radius, 48px min height, moss focus ring (`box-shadow`), error state via `aria-invalid`.
- **Feedback:** `.form-feedback-error` / `.form-feedback-success` with tinted background, border, and clear text.
- **Inline field error:** `.field-error` below the field.
- **Auth divider:** "or" divider between email/password form and Google sign-in.

### Google sign-in
- White secondary-style button with Google icon (`.button-google`).
- Uses the same loading/disabled pattern and surfaces errors in the form feedback area.

### Auth shell
- Shared `AuthShell` component for login/register.
- Left panel: PixelMart label, value proposition heading/text, small factual list, decorative pixel grid (CSS-only, brand-relevant).
- Right panel: form title, subtitle, form content, footer link.

### Home page
- Public hero with eyebrow, large serif heading, lead text, actions, and a small note.
- Session-aware copy/actions:
  - Logged out: "Create account" + "Log in".
  - Logged in: welcome message and signed-in note.
  - Pending: loading text.

### Guards / loading
- `GuestOnly` redirects authenticated users away from auth pages.
- `RequireAuth` redirects unauthenticated users to `/login` (frontend UX guard only).
- `RequireRole` composes session + role checks for role-specific pages (buyer/seller/admin); role checks are UX only.
- Loading/redirect states use `.loading-page` / `.loading-block` with a small moss pulse dot.

### Feature pages (seller application workflow)
- **Container:** `.page-container` (max-width `1120px`, `48px 24px 80px` padding) with `.page-header` (Instrument Serif `.page-title`, `.page-subtitle`).
- **Surface:** `.surface` = `#FCFCFA` fill, 1px `--line` border, 4px radius, `32px` padding; `.surface-header`, `.surface-title`, `.surface-copy`.
- **Forms:** reuse `.auth-form`, `.field`, `.field-label`, `.field-input`; `.field-textarea` extends inputs for multi-line text. Feedback banners (`.form-feedback-*`) appear at the top of the form/section.
- **Status badges (`.status-badge`):** `pending` uses `--moss-soft` + `--moss-dark`, `approved` uses `--success-bg` + `--success`, `rejected` uses `--error-bg` + `--error`; 6px radius, 12px medium text.
- **Filters (`.filter-bar`, `.filter-chip`):** 36px chips with 4px radius; active chip uses moss fill/light text, inactive uses white fill with `#CFD8D3` border.
- **Tables (`.table-wrap`, `.data-table`):** horizontal scroll wrapper, `--paper` header row with 12px uppercase `--muted` labels, 1px `--line` row dividers, right-aligned text action column, selected row uses `--moss-soft`. Use `tabular-nums` for dates, prices, counts.
- **Secondary destructive action (`.button-danger`):** white surface, `--error` text/border, `--error-bg` hover; same 48px height and 4px radius as other buttons.
- **Details layout:** `.admin-layout` two-column grid (`1fr` + `380px`) collapsing to one column at `<=960px`; `.detail-grid` for label/value pairs with `overflow-wrap: anywhere` on user-supplied text.

### Category management & dialogs
- **Row actions (`.table-actions`):** inline text buttons using `.table-view` (`--moss`) for primary actions and `.table-view-danger` (`--error`, underline on hover) for destructive actions; 16px gap, right-aligned.
- **Form actions (`.form-actions`):** flex row of `.button-primary` / `.button-secondary` controls (`flex: 1 1 140px`) so a single button fills the form width and two buttons share it evenly.
- **Optional field labels (`.field-optional`):** muted, regular-weight suffix on labels.
- **Confirmation dialog (`.dialog-backdrop`, `.dialog`):** `rgba(30, 36, 34, 0.4)` scrim, `#FCFCFA` surface, 1px `--line` border, 4px radius, `28px` padding, `440px` max width; Instrument Serif `.dialog-title`, `.dialog-copy`, `.dialog-actions` with Cancel (`.button-secondary`, focused on open) and destructive confirm (`.button-danger`). Escape and backdrop click close the dialog when not submitting.
- **Slug values (`.category-slug`):** muted 14px text with `overflow-wrap: anywhere`; no extra monospace font.

**Shared visual rules for all next features:** reuse these classes and tokens instead of inventing new colors or radii; keep loading, error, empty, and success states visible; keep controls keyboard-focusable with the existing moss focus outline.

## 5. Accessibility & UX

- Use semantic landmarks (`header`, `nav`, `main`) and visible labels.
- Keep keyboard focus visible (`:focus-visible` outline in moss, 2px, offset 2px).
- Provide `aria-live`/`role="alert"`/`role="status"` where appropriate for loading and feedback messages.
- Keep error messages specific and user-friendly.
- Use `autocomplete` attributes on auth inputs.
- Respect `prefers-reduced-motion: reduce` (animations/transitions minimized).
- Maintain readable contrast (ink on paper, moss on paper/white, white on moss).

## 6. Implementation Notes

- **Current styling implementation:** plain CSS in `src/app/globals.css` with CSS custom properties. No Tailwind/shadcn setup is installed yet in this repo state.
- **Project direction (from AGENTS/ARCHITECTURE):** Tailwind CSS + shadcn/ui are the approved system for future feature work. When Tailwind/shadcn is introduced, map these tokens into Tailwind/shadcn theme variables and preserve this visual identity.
- **Icons:** no icon library added yet; Google icon is inline SVG. Prefer `lucide-react` only when icon needs expand and dependencies are approved/installed per project workflow.
- **Do not redesign existing pages** unless explicitly requested. Extend this design consistently for new features.

## 7. MVP Scope Notes

- This is a visual reference, not a scope expansion.
- Currency/pricing displays (when built) should use `BDT` per architecture.
- Do not add MVP-excluded UI: wallet/payouts, Stripe Connect, automated payout flows, commission management controls, draft product status, discount scheduling.
- Seller sales/earnings UI (future) must display server-computed totals and the fixed 10% PixelMart platform fee; no client-side commission/payout calculations.
- Role-aware UI is for UX only; backend enforces authorization.