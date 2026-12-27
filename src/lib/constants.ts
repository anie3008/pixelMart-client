export const ROLES = {
  admin: "admin",
  seller: "seller",
  buyer: "buyer",
} as const;

export const SELLER_APPLICATION_STATUSES = [
  "pending",
  "approved",
  "rejected",
] as const;

export const SELLER_APPLICATION_FILTERS = [
  "all",
  ...SELLER_APPLICATION_STATUSES,
] as const;

export const PRODUCT_SORT_OPTIONS = [
  { value: "latest", label: "Latest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;

// Populate only with verified PixelMart contact channels and social accounts.
export const FOOTER_CONTACT_LINKS: { label: string; href: string }[] = [];
export const FOOTER_SOCIAL_LINKS: { label: string; href: string }[] = [];

export const PRODUCT_FILE_TYPE_OPTIONS = [
  { value: "pdf", label: "PDF" },
  { value: "zip", label: "ZIP" },
  { value: "psd", label: "PSD" },
  { value: "ai", label: "AI" },
  { value: "fig", label: "FIG" },
  { value: "svg", label: "SVG" },
  { value: "png", label: "PNG" },
  { value: "jpg", label: "JPG" },
  { value: "webp", label: "WEBP" },
  { value: "mp4", label: "MP4" },
  { value: "mp3", label: "MP3" },
  { value: "docx", label: "DOCX" },
  { value: "pptx", label: "PPTX" },
  { value: "xlsx", label: "XLSX" },
  { value: "epub", label: "EPUB" },
] as const;

