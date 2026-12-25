# PixelMart Client — Design Reference

This file is the visual design reference for `pixelmart-client`. It defines brand direction, color tokens, typography, layout, component styling, and accessibility rules used alongside `ARCHITECTURE.md` and `AGENTS.md`.

## 1. Brand Direction

### Positioning & Aesthetic
**Editorial Commerce meets Studio Craft.** PixelMart should feel like a curated gallery and digital specimen catalog rather than a generic SaaS dashboard. Clean white surfaces, crisp 1px structural hairlines, and high-contrast typography let creators' work — whether a dark-mode UI kit, a Next.js starter, or an editorial e-book — take center stage without visual noise.

### Brand Personality
Modern, creative, trustworthy, professional, premium.

### Target Audience
- **Buyers:** Product designers, indie hackers, frontend engineers, agencies, and founders looking for production-ready assets with clear licensing and tech-stack compatibility.
- **Sellers:** Independent creators who want their products framed with studio-grade presentation, transparent metrics, and credible attribution.

### Visual Hierarchy (Product Card & Discovery)
- **Product Thumbnail (Primary):** 16:10 or 4:3 preview frame with a crisp 1px border so light-themed templates and UI kits never bleed into the page background. No heavy drop shadows; hover subtly darkens the frame border.
- **Product Title (Secondary):** 1–2 lines max, semibold, dark ink, placed immediately below the preview.
- **Price & Format Tag (Scan Anchors):** Right-aligned tabular price paired with a compact technical format badge (Next.js, Figma, SVG) for instant compatibility scanning. Free assets use a muted emerald `Free` tag.
- **Seller Attribution & Rating (Trust Layer):** Compact footer row featuring a 20px creator avatar, seller name, and a concise rating (`★ 4.9 (128)`), keeping social proof informative without competing with the product title.

## 2. Color Palette (WCAG AA/AAA Compliant)
A neutral, warm-alabaster canvas paired with pure white product surfaces and a focused Cobalt Blue primary action color.

| Role | Token Name | HEX | Usage |
|---|---|---|---|
| Background (Canvas) | `bg-canvas` | `#FAFAFA` | Page background; softens glare during long browsing sessions |
| Background (Subtle) | `bg-subtle` | `#F4F4F5` | Filter strips, table headers, footer, secondary pill fills |
| Surface (Card / Modal) | `surface-default` | `#FFFFFF` | Product cards, dropdowns, dialogs, sticky purchase panels |
| Border (Default) | `border-default` | `#E4E4E7` | 1px card frames, section dividers, input outlines |
| Border (Hover / Strong) | `border-strong` | `#A1A1AA` | Card hover state, active input hover |
| Text (Primary) | `text-primary` | `#09090B` | Headings, product titles, prices, primary nav |
| Text (Secondary) | `text-secondary` | `#52525B` | Descriptions, seller names, inactive nav links |
| Text (Muted) | `text-muted` | `#71717A` | Review counts, file sizes, timestamps, placeholders |
| Primary Brand | `brand-primary` | `#2563EB` | Primary interactive links, active tabs, focus rings, key CTAs |
| Primary Hover | `brand-hover` | `#1D4ED8` | Hover state for primary buttons and links |
| Primary Tint | `brand-tint` | `#EFF6FF` | Selected filter chips, subtle highlight banners |
| Secondary / Ink Action | `action-ink` | `#18181B` | High-emphasis checkout / "Buy Now" buttons |
| Accent (Ratings) | `accent-star` | `#F59E0B` | Star rating icons only (paired with `#09090B` numeric score) |
| Accent (Featured) | `accent-indigo` | `#4F46E5` | "Staff Pick" or "Pro" creator badges (on `#EEF2FF` tint) |
| Success | `status-success` | `#15803D` | Verified seller, download ready, `Free` tag (on `#F0FDF4`) |
| Warning | `status-warning` | `#B45309` | License notices, pending review (on `#FFFBEB`) |
| Destructive | `status-error` | `#DC2626` | Form errors, delete/remove actions (on `#FEF2F2`) |

Map these tokens into the Tailwind theme (`tailwind.config.ts`) and shadcn/ui CSS variables when the styling foundation is implemented, so components reference tokens rather than raw hex values.

## 3. Typography System
- **Display & Headings:** Plus Jakarta Sans (600 Semibold, 700 Bold) — geometric clarity with subtle warmth that feels design-forward without sacrificing authority.
- **Body & UI Controls:** Inter (400 Regular, 500 Medium, 600 Semibold) — crisp legibility at 13px–16px across dense filter bars, descriptions, and checkout tables.
- **Technical Specs & Metadata:** JetBrains Mono (400 Regular, 500 Medium) — version numbers (`v2.4.0`), file sizes (`48.2 MB`), license keys, and stack tags (`React 19`, `Tailwind v4`).
- **Numeric Alignment:** `tabular-nums` enforced on all prices, sales counts, ratings, and table columns.

| Role | Size | Weight | Line Height | Tracking |
|---|---|---|---|---|
| Hero Display | 36px–48px | 700 | 1.1 | -0.025em |
| Section Heading (h2) | 24px–28px | 600 | 1.25 | -0.02em |
| Card / Block Title (h3) | 16px–18px | 600 | 1.35 | -0.01em |
| Body Default | 15px–16px | 400 | 1.6 | 0em |
| UI Label / Nav / Meta | 13px–14px | 500 | 1.4 | 0em |
| Micro Tag / Badge | 12px | 500 | 1.2 | 0.01em |

## 4. Spacing & Layout Rules
- **Base Grid:** 4px / 8px spacing scale (4, 8, 12, 16, 24, 32, 48, 64, 96px).
- **Max Content Width:** 1280px (`max-w-7xl`), centered with responsive horizontal gutters (16px mobile, 24px tablet, 32px desktop).
- **Discovery Grid:**
  - Mobile (<640px): 1 column
  - Small Tablet (640px–1023px): 2 columns
  - Desktop (1024px–1279px): 3 columns (or 3 columns + 260px collapsible filter sidebar)
  - Wide Desktop (>=1280px): 4 columns (24px / `gap-6` gutters)
- **Product Detail Layout:** 12-column asymmetric split on desktop — 7 columns for the interactive preview gallery, changelog, and description; 5 columns for a sticky purchase, licensing tier, and file-spec card (see Section 7 for MVP scope of changelog/licensing).
- **Vertical Rhythm:** 48px–64px between major page sections; 16px internal padding on cards; 12px gap between preview thumbnail and card metadata.

## 5. Component Styling Principles (Tailwind + shadcn/ui + Lucide)
Use `lucide-react` for icons (the standard icon set paired with shadcn/ui).

- **Buttons:** 8px radius (`rounded-lg`), 40px default height (`h-10`), 36px compact (`h-9`). Primary uses `#2563EB` (or `#18181B` for checkout CTAs); Secondary uses `#FFFFFF` with 1px solid `#E4E4E7`; Ghost uses transparent with `#F4F4F5` hover. Fast 150ms color transitions, no scale-bounce effects.
- **Inputs & Search:** 40px height, 8px radius, `#FFFFFF` fill, 1px solid `#E4E4E7` border, 2px focus ring in `#2563EB` (`ring-offset-2`). Header search includes a `⌘K` keyboard shortcut hint.
- **Product Cards:** `#FFFFFF` surface, 1px solid `#E4E4E7` border, 12px outer radius (`rounded-xl`), `overflow-hidden` preview frame. Hover transitions the border to `#A1A1AA` — no heavy ambient shadows or glassmorphism.
- **Badges & Chips:** 6px radius (`rounded-md`) for tech/format tags (`#F4F4F5` fill, `#52525B` text); `rounded-full` pills for interactive category filters.
- **Navigation:** Solid `#FFFFFF` sticky 64px (`h-16`) header with a 1px solid `#E4E4E7` bottom border. Left: PixelMart wordmark + core categories; Center: Global search; Right: Sell on PixelMart, Cart icon with item count, and Account menu.
- **Dialogs & Drawers:** `#FFFFFF` surface, 12px radius, 1px solid `#E4E4E7`, subtle shadow (`0 16px 40px -12px rgba(9, 9, 11, 0.12)`), and `rgba(9, 9, 11, 0.4)` backdrop scrim.
- **Tables (Orders, Downloads, Seller Sales & Earnings):** `#FAFAFA` header row with 12px uppercase muted labels, 1px solid `#E4E4E7` horizontal row dividers, 52px row height, and right-aligned `tabular-nums` financial columns.

## 6. Responsive Design & Accessibility Principles
- **Breakpoints:** Mobile-first Tailwind defaults (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`).
- **Mobile Adaptation:**
  - Top navigation links collapse into a slide-over drawer (Sheet), while search remains accessible via a dedicated icon or compact sub-bar.
  - Desktop filter sidebars move into a slide-over filter sheet triggered by a single `Filters` button showing the active filter count.
  - All interactive touch targets meet a 44px × 44px minimum on touch devices.
- **Accessibility:**
  - Strict WCAG 2.1 AA contrast (>= 4.5:1 for body text, >= 3:1 for UI controls and borders).
  - Visible `:focus-visible` outlines (2px solid `#2563EB`, 2px offset) across all keyboard-navigable elements.
  - Semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), descriptive alt text on product previews, and `aria-label` attributes on icon-only Lucide buttons (cart, quick actions).
  - Respects `prefers-reduced-motion: reduce` by disabling hover transitions.

## 7. MVP Scope Notes
This document is a **visual reference only** and does not expand the approved MVP scope in `ARCHITECTURE.md`:
- **Currency:** display prices in `BDT` (integer minor units on the backend). Price examples such as `$49` in the brand reference are illustrative of layout only.
- **Not implemented in MVP:** licensing tiers, product changelogs, wishlist, and payout-related notices. The 7/5 product detail split and warning/success tokens still apply to the images/description, purchase panel, and file-spec card, plus order/review statuses.
- **Free tag:** used only when a seller sets a product price to `0` (no minimum price restriction in MVP).
- **Seller metrics tables:** apply the table styling to the approved seller total sales, 10% PixelMart platform fee, and net earnings views (display-only; no wallet or payout UI).
