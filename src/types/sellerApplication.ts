export type SellerApplicationStatus = "pending" | "approved" | "rejected";

export type SellerApplicationFilter = "all" | SellerApplicationStatus;

export interface SellerApplication {
  id: string;
  userId: string;
  storeName: string;
  storeDescription: string;
  contactInfo: string;
  status: SellerApplicationStatus;
  reviewedBy?: string;
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmitSellerApplicationInput {
  storeName: string;
  storeDescription: string;
  contactInfo: string;
}
