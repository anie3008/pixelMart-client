# PixelMart — Digital Products Marketplace

PixelMart is a multi-vendor digital marketplace where creators can sell digital products and customers can discover, purchase, and download high-quality digital resources.

The platform connects digital creators with customers through a secure marketplace featuring product management, seller approval, online payments, secure downloads, and AI-powered product discovery.

## Features

### Customer
- Browse and explore approved digital products.
- Search products by name, description, and tags.
- Filter products by category, price, rating, and file type.
- View product details, previews, and seller information.
- Add products to a shopping cart.
- Complete secure purchases using Stripe.
- Access purchased products and download files securely.
- Submit reviews and ratings for purchased products.
- Discover relevant products using AI-powered recommendations.

### Seller
- Apply to become a seller.
- Create and manage digital products.
- Upload thumbnails, preview images, and downloadable files.
- Edit and delete products.
- Track product approval status.
- Manage a personal seller dashboard.

### Admin
- Manage users and seller applications.
- Approve or reject seller applications.
- Manage product categories.
- Review and approve or reject submitted products.
- Maintain marketplace quality and moderation.

### AI Product Finder
- Understand natural-language product requests.
- Recommend relevant products from the marketplace.
- Provide explanations for recommendations.
- Recommend only eligible, published marketplace products.

## Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Better Auth Client

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB Native Driver
- Better Auth
- OpenAI API

### Services
- MongoDB Atlas — Database
- Cloudinary — Digital asset storage
- Stripe — Payment processing
- OpenAI API — AI-powered recommendations
- Vercel — Frontend deployment

## Project Architecture

PixelMart uses separate frontend and backend applications.

```text
PixelMart/
│
├── pixelMart-client/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   └── public/
│
└── pixelmart-server/
    └── src/
        ├── config/
        ├── middleware/
        ├── modules/
        ├── routes/
        ├── services/
        ├── utils/
        ├── app.ts
        └── server.ts
```

*The folder structure above is illustrative; follow the actual repository structure if it differs.*

## User Roles

| Role | Permissions |
|---|---|
| Buyer | Browse, purchase, download, and review products |
| Seller | Create and manage products |
| Admin | Manage users, sellers, categories, and products |

New users are assigned the buyer role by default. Users must receive admin approval before becoming sellers.

## Authentication

PixelMart uses Better Auth with Express as the central authentication authority.

Authentication features include:
- Email and password authentication.
- Google sign-in.
- Session-based authentication.
- Role-based authorization.
- Suspended-account access restrictions.

## Payments and Orders

Stripe Checkout handles payment processing.

The marketplace uses the following revenue distribution:

- Platform fee: 10%
- Seller earnings: 90%

Order and payment records are maintained separately. Payment confirmation is handled through verified Stripe webhooks.

## Digital Product Storage

Cloudinary manages product assets.

- Public assets: thumbnails and preview images.
- Private assets: downloadable product files.
- Download access: authenticated buyers with verified paid purchases.

Private download credentials and storage keys are never exposed to the frontend.

## AI-Powered Recommendations

The AI Product Finder helps customers discover digital products using natural-language queries.

The Express backend retrieves eligible products from MongoDB and uses the OpenAI API to identify relevant matches.

Recommendations are validated against actual marketplace products to prevent invented or unavailable product listings.

The OpenAI API key is stored exclusively in backend environment variables.

## Environment Variables

Create environment files in the respective repositories.

### Backend — `.env`

```env
PORT=5000
NODE_ENV=development