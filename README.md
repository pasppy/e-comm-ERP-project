# KORA — Contemporary Clothing & Lifestyle E-Commerce Storefront

A self-contained modern fashion e-commerce web application built with React, React Router, Tailwind CSS, and browser LocalStorage persistence. Designed for academic evaluation with a minimalist, editorial retail aesthetic.

## Features Implemented

- **Editorial Landing Page (`/`)**: Hero showcase, 7-category visual grid, Featured Pieces, Autumn/Winter Capsule banner, New Arrivals, Client Favorites, and minimalist studio footer.
- **Product Catalog & Filtering (`/shop`, `/category/:category`)**: 24 curated clothing items across T-Shirts, Shirts, Hoodies, Sweatshirts, Jeans, Trousers, Jackets, Women's Tops, and Dresses with live filters (Category, Gender, Price Range, Size, Color, Availability) and sorting (Featured, Newest Arrivals, Price Low-to-High, Price High-to-Low).
- **Live Search & Suggestions (`/search`)**: Instant search dropdown with product thumbnails and prices while typing; full search results page with active removable filter chips and empty states.
- **Detailed Product View (`/product/:slug`)**: Multi-image gallery with thumbnail switching and zoom, color & size selectors (with required size validation), quantity control, Add to Bag, Buy Now, PIN code delivery estimator, specifications, fabric/care accordions, and related products.
- **Persistent Shopping Bag (`/cart`)**: Automatic variant deduplication (same product + size + color updates quantity), inline size/color/quantity editing, promo code support (`KORA10` for 10% off orders ₹2,999+, `ATELIER500` for ₹500 off orders ₹4,999+), complimentary shipping above ₹2,499, and full LocalStorage persistence.
- **Checkout & Address Management (`/checkout`, `/checkout/payment`)**: Add, edit, remove, and select saved Indian delivery addresses with full field validation. Supports **Cash on Delivery (COD)** and **Simulated UPI Payment** (no real payment gateway or money transfer).
- **Order Confirmation & History (`/order-success/:orderId`, `/account`, `/account/orders`, `/account/orders/:orderId`, `/account/addresses`)**: Generates unique order IDs (`KORA-YYYY-...`), snapshots purchased product details & delivery address in LocalStorage, and displays all placed orders as **Delivered**.

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Notes for Evaluation

- **No Backend / No Authentication**: All catalog data is stored locally in `src/data/products.js` and user state (cart, wishlist, addresses, orders, profile) persists in browser `localStorage`.
- **Simulated Payments**: Both Cash on Delivery and Simulated UPI immediately/shortly confirm orders for academic demonstration and mark them as `Delivered` in Order History.
