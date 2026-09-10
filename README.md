# i.got.some.cooltshirts — Shop Website

A minimal grayscale product catalog for the Instagram shop [@i.got.some.cooltshirts](https://www.instagram.com/i.got.some.cooltshirts/). Customers browse, add to cart, and submit orders — delivery and discounts are finalized over WhatsApp. No payment gateway, no accounts.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Google Sheets via Apps Script

---

## Quick Start (local dev with mock data)

```bash
npm install
npm run dev
```

The site runs at `http://localhost:3000` with **8 mock products** built in — no Google Sheet needed for local development.

---

## Setting Up Google Sheets + Apps Script (Production)

### Step 1 — Create the Google Sheet

1. Open [Google Sheets](https://sheets.google.com) and create a new spreadsheet.
2. Rename the first tab to **`Sheet1`** (or update `SHEET_NAME` in `Code.gs`).
3. Add these exact column headers in Row 1 (order matters):

| A | B | C | D | E | F | G | H | I | J |
|---|---|---|---|---|---|---|---|---|---|
| `id` | `name` | `description` | `price` | `category` | `instagram_post_url` | `total_stock` | `sold_qty` | `available` | `status` |

4. Add your products starting from Row 2. For `id`, use simple unique values like `1`, `2`, `3`…
5. For `sold_qty`, enter `0` as a starting value.
6. In column **I** (available), enter this formula for Row 2 and drag down:
   ```
   =G2-H2
   ```
7. In column **J** (status), enter this formula for Row 2 and drag down:
   ```
   =IF(I2<=0,"Sold Out","In Stock")
   ```

> **Important:** For `instagram_post_url`, use the URL of the specific Instagram post (e.g. `https://www.instagram.com/p/ABC123/`). If you use the profile URL, a link placeholder will be shown instead of the carousel embed.

---

### Step 2 — Set Up Google Apps Script

1. In your Google Sheet, click **Extensions → Apps Script**.
2. Delete all existing code in `Code.gs`.
3. Open `Code.gs` from this project and paste the entire contents.
4. Click **Save** (Ctrl+S).

#### Deploy as a Web App

1. Click **Deploy → New deployment**.
2. Click the gear icon ⚙ next to **Type** and select **Web app**.
3. Set:
   - **Description**: `Shop API`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
4. Click **Deploy** and authorize the permissions when prompted.
5. Copy the **Web app URL** — it will look like:
   ```
   https://script.google.com/macros/s/AKfycb.../exec
   ```

> **Note:** Every time you modify `Code.gs`, you must create a **New deployment** (not "Manage deployments → Edit") to publish the changes.

---

### Step 3 — Configure Environment Variables

Edit `.env.local` and replace the placeholder URL:

```env
NEXT_PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_ACTUAL_ID/exec
NEXT_PUBLIC_WHATSAPP_NUMBER=919082725395
NEXT_PUBLIC_SHOP_NAME=i.got.some.cooltshirts
NEXT_PUBLIC_INSTAGRAM_HANDLE=https://www.instagram.com/i.got.some.cooltshirts/
```

Restart the dev server (`npm run dev`) after changing env vars.

---

## Project Structure

```
sam-new/
├── app/
│   ├── globals.css          # Grayscale design tokens + global styles
│   ├── layout.tsx           # Root layout — CartProvider + Navbar + Footer
│   ├── page.tsx             # Home/Catalog page (ISR, 60s revalidate)
│   ├── cart/
│   │   └── page.tsx         # Cart + order submission → WhatsApp redirect
│   └── product/[id]/
│       ├── page.tsx         # Product detail (Instagram embed)
│       └── AddToCartSection.tsx  # Client island — qty + add button
├── components/
│   ├── CatalogClient.tsx    # Category filter + sort + product grid
│   ├── InstagramEmbed.tsx   # Renders Instagram carousel embed
│   ├── Navbar.tsx           # Sticky top bar with cart count
│   ├── ProductCard.tsx      # Grid card with sold-out state
│   ├── QuantitySelector.tsx # − / + quantity input
│   ├── StatusBadge.tsx      # In Stock / Sold Out badge (grayscale)
│   └── icons.tsx            # Inline SVG icons (no external deps)
├── context/
│   └── CartContext.tsx      # Cart state + localStorage persistence
├── lib/
│   └── sheets.ts            # Apps Script API client + WhatsApp URL builder
├── types/
│   └── index.ts             # TypeScript interfaces
└── Code.gs                  # Google Apps Script backend (paste into editor)
```

---

## How Orders Work

1. Customer browses catalog → opens product detail → adds to cart.
2. On the cart page, stock is re-fetched to catch any changes since page load.
3. Customer clicks **"Send Order via WhatsApp"**.
4. App calls the Apps Script POST endpoint — stock is validated server-side (with a distributed lock to prevent double-selling).
5. On success, browser redirects to a pre-filled `wa.me` link with the order summary.
6. **All pricing, discounts, delivery, and confirmation happen over WhatsApp** — there is no payment step.

---

## Design

Pure grayscale — `#000000` through `#FFFFFF` only. No hues, no accent colors. Hierarchy through typography weight, whitespace, and border contrast.
