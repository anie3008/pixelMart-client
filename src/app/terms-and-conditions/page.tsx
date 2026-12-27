import type { Metadata } from "next";
import { LegalLayout } from "@/components/layout/LegalLayout";

export const metadata: Metadata = {
  title: "Terms and Conditions | PixelMart",
  description: "Marketplace rules for buyers and sellers using PixelMart.",
};

export default function TermsAndConditionsPage() {
  return (
    <LegalLayout
      title="Terms and Conditions"
      updatedNote="MVP terms draft — review required before publication."
      intro="These terms explain the ground rules for using PixelMart to buy and sell digital products."
      sections={[
        {
          heading: "1. Accounts and roles",
          paragraphs: [
            "You must create an account to purchase products or apply to sell. New accounts are created as buyers. Seller status is granted only after an administrator approves your seller application.",
            "You are responsible for the accuracy of the information you provide and for keeping your account credentials secure. Client-side role displays are for convenience; the server enforces permissions.",
          ],
        },
        {
          heading: "2. Buyer purchases and digital downloads",
          paragraphs: [
            "Only approved products from active sellers are listed for purchase. Prices are shown in BDT, and any displayed discount price replaces the regular price at checkout.",
            "Placing an item in your cart does not complete a purchase. A purchase is complete when the order is marked paid. Download links become available in My Purchases for paid orders only.",
            "Digital files are delivered as provided by the seller. [Owner/legal review: define license scope, permitted use, and whether refunds or cancellations are offered; no refund guarantee is implied here.]",
          ],
        },
        {
          heading: "3. Seller responsibilities",
          paragraphs: [
            "Sellers must submit accurate product titles, descriptions, categories, tags, prices, and preview images, and upload the downloadable files buyers will receive.",
            "Products are submitted as pending and require administrator approval before appearing publicly. Sellers may edit or delete their own products; editing a product returns it to pending review.",
            "Sellers are responsible for having the right to distribute the digital resources they list and for providing files that match the product description. PixelMart applies a fixed 10% platform fee when reporting seller sales and earnings.",
          ],
        },
        {
          heading: "4. Reviews and content standards",
          paragraphs: [
            "Only buyers with a paid purchase of a product may submit or update a review for that product. Reviews must reflect your genuine experience.",
            "Administrator moderation applies to products, categories, and tags. Misleading, inappropriate, or unauthorized content may be rejected or removed.",
          ],
        },
        {
          heading: "5. Payments",
          paragraphs: [
            "Payments are processed through Stripe in Test Mode for the MVP. PixelMart records order status (pending, paid, failed, or cancelled) and does not process or store full card details directly.",
          ],
        },
        {
          heading: "6. Availability and changes",
          paragraphs: [
            "PixelMart is provided on an MVP basis and may be updated as features evolve. [Owner/legal review: add governing law, dispute resolution, liability limits, and contact details before finalizing these terms.]",
          ],
        },
      ]}
    />
  );
}
