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
