# Instagram + Google Sheets Integration Guide

## Overview

Your website now automatically pulls Instagram images and displays them with product information from Google Sheets. Everything is unified in one catalog view.

## How It Works

### 1. **Google Sheets Structure**
Your Google Sheets should have these columns:
- `id` - Product ID
- `name` - Product name
- `description` - Product description
- `price` - Price in ₹
- `category` - Category (T-Shirt, Socks, etc.)
- `instagram_post_url` - **Full Instagram post URL** (e.g., `https://www.instagram.com/p/ABC123/`)
- `total_stock` - Total inventory
- `sold_qty` - Number sold
- `available` - Items available
- `status` - "In Stock" or "Sold Out"

### 2. **Instagram Image Mapping**
The system automatically:
1. Fetches your recent Instagram posts (up to 25)
2. Matches each product's `instagram_post_url` with the fetched Instagram posts
3. Pulls the actual image from Instagram
4. Displays it in the product card

### 3. **Result**
Each product card now shows:
- ✅ Real Instagram image (fetched via API)
- ✅ Product name and description (from Google Sheets)
- ✅ Price and stock info (from Google Sheets)
- ✅ Status badge ("In Stock" / "Sold Out")
- ✅ Low stock indicator ("Only X left")

## Setting Up Your Google Sheet

### Example Row:
```
id: 1
name: Classic Black Tee
description: A timeless black t-shirt made from 100% combed cotton
price: 799
category: T-Shirt
instagram_post_url: https://www.instagram.com/p/C_wLNDtPqKL/
total_stock: 50
sold_qty: 12
available: 38
status: In Stock
```

### Important Notes:
1. **Use the full Instagram URL**: `https://www.instagram.com/p/POST_ID/`
2. **Must be YOUR posts**: The API only fetches from your account
3. **Recent posts work best**: The system fetches the 25 most recent posts
4. **Exact URL match**: Make sure the URL in Google Sheets exactly matches the Instagram post

## What Changed from Before

### Before:
- Instagram gallery was **separate** from products
- Products showed placeholder emojis 👕🧦
- Two different sections that looked disconnected

### After:
- Instagram images are **integrated** into product cards
- Each product shows its real Instagram photo
- One unified catalog with consistent design

## Troubleshooting

### Product shows emoji instead of image
1. Check if `instagram_post_url` in Google Sheets is correct
2. Verify the post exists on your Instagram
3. Ensure the post is within your 25 most recent posts
4. Check that the URL doesn't have extra spaces or characters

### No images loading at all
1. Verify `INSTAGRAM_ACCESS_TOKEN` is set in `.env.local`
2. Check if token has expired (they last 60 days)
3. Look at browser console for errors
4. Check server logs: `npm run dev`

### Images are outdated
The images are cached for 1 hour. To force refresh:
```bash
rm -rf .next
npm run dev
```

## Files Modified

1. **`lib/sheets.ts`** - Now enriches products with Instagram images
2. **`lib/instagram.ts`** - Added `getInstagramMediaMap()` function
3. **`app/page.tsx`** - Removed separate Instagram gallery
4. **`components/ProductCard.tsx`** - Already set up to display `image_url`

## Token Management

Your Instagram token expires every **60 days**. Before expiration:

```bash
# Refresh your token
curl -X GET "https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=YOUR_CURRENT_TOKEN"

# Update .env.local with the new token
```

## Customization

### Change how many Instagram posts to fetch
In `lib/instagram.ts`:
```typescript
export async function getInstagramMediaMap(): Promise<InstagramMediaMap> {
  const media = await getInstagramMedia(25); // Change this number (max 25)
  // ...
}
```

### Add fallback image URL
In `lib/sheets.ts`, modify the mapping logic:
```typescript
if (imageUrl) {
  return { ...product, image_url: imageUrl };
} else {
  // Add fallback
  return { ...product, image_url: 'https://your-cdn.com/fallback.jpg' };
}
```

### Match by post ID instead of full URL
Useful if your Google Sheet only has post IDs like `C_wLNDtPqKL`:

```typescript
// In lib/instagram.ts - modify getInstagramMediaMap()
media.forEach((item) => {
  const postId = extractInstagramPostId(item.permalink);
  if (postId) {
    map[postId] = item.media_url;
  }
});

// In lib/sheets.ts - modify product mapping
const postId = extractInstagramPostId(product.instagram_post_url);
if (postId && instagramMap[postId]) {
  return { ...product, image_url: instagramMap[postId] };
}
```

## Performance

- Instagram images are cached for **1 hour** on the server
- Product data from Google Sheets is cached for **1 minute**
- Images load from Instagram's CDN (fast global delivery)
- API limits: 200 requests/hour (well within normal usage)

## Next Steps

1. Update your Google Sheet with correct Instagram post URLs
2. Verify token is active
3. Run `npm run dev` and check the catalog
4. If products show emojis, check the URLs in your sheet
5. Set up token refresh reminder (60 days from now)

## Support

If images aren't showing:
1. Check console: `F12` → Console tab
2. Check server logs in terminal
3. Verify Google Sheet column names match exactly
4. Test one product first before updating all
