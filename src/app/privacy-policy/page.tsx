import type { Metadata } from "next";
import { LegalLayout } from "@/components/layout/LegalLayout";

export const metadata: Metadata = {
  title: "Privacy Policy | PixelMart",
  description: "How PixelMart handles account, marketplace, and purchase data.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      updatedNote="MVP policy draft — review required before publication."
      intro="This policy describes what data PixelMart collects and uses to operate the marketplace, process purchases, and provide digital downloads."
      sections={[
        {
          heading: "1. Account information",
          paragraphs: [
            "When you register, PixelMart stores your name, email address, and a hashed password managed through Better Auth. You may also optionally upload a profile photo through the configured image hosting service.",
            "Accounts are assigned one of three roles: buyer, seller, or admin. New accounts start as buyers. PixelMart does not send verification emails or maintain a separate authentication system.",
          ],
        },
        {
          heading: "2. Seller application and store information",
          paragraphs: [
            "If you apply to become a seller, PixelMart stores the store name, store description, and contact information you submit, along with the application status (pending, approved, or rejected).",
            "Application review is performed by an administrator. Store information remains part of the seller application record and is displayed with your products only after approval.",
          ],
        },
        {
          heading: "3. Products and reviews",
          paragraphs: [
            "Seller-submitted product descriptions, tags, thumbnail and preview images, and downloadable files are stored and displayed according to their review status. Only approved products from active sellers are publicly listed.",
            "Buyers who have completed a paid purchase of a product may submit a rating and written review. Reviews display the reviewer's display name and comment alongside the associated product.",
          ],
        },
        {
          heading: "4. Purchases and payments",
          paragraphs: [
            "Checkout is processed through Stripe in Test Mode for the MVP. PixelMart stores order and order item records, including product snapshots, amounts, order status, and the fixed 10% platform fee used for seller earnings reporting.",
            "PixelMart does not store full payment card details. Payment processing is handled by Stripe under its own privacy terms.",
          ],
        },
        {
          heading: "5. Digital downloads",
          paragraphs: [
            "After a successful paid order, purchased product files are made available through the buyer's My Purchases page using download links served by the backend. Download access is limited to the purchasing account.",
          ],
        },
        {
          heading: "6. Data retention and your choices",
          paragraphs: [
            "PixelMart keeps the data needed to operate your account, show your store or purchases, and maintain order and review records. You can update your submitted content where the relevant dashboard provides editing tools.",
            "For questions about your data or account deletion requests, refer to the contact channels published on this site once configured. [Owner/legal review: define retention periods, deletion workflow, and data controller details.]",
          ],
        },
      ]}
    />
  );
}
