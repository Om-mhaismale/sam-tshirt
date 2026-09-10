# Instagram Integration Setup

This guide explains how to integrate Instagram images into your website using the Instagram Basic Display API.

## What's Been Implemented

The integration fetches your recent Instagram posts and displays them in a gallery on your homepage. Features include:

- **Instagram Gallery Component**: Displays recent posts in a responsive grid
- **Image Modal**: Click any image to view it larger with caption and timestamp
- **Automatic Caching**: Posts are cached for 1 hour to reduce API calls
- **Error Handling**: Gracefully handles missing or invalid tokens

## Files Created/Modified

1. **`lib/instagram.ts`** - API integration for fetching Instagram media
2. **`components/InstagramGallery.tsx`** - UI component for displaying Instagram posts
3. **`app/page.tsx`** - Updated to include Instagram gallery
4. **`.env.local`** - Added `INSTAGRAM_ACCESS_TOKEN`

## How It Works

### 1. Access Token
Your Instagram access token is stored in `.env.local`:
```env
INSTAGRAM_ACCESS_TOKEN=IGAASUWuwjmw...
```

### 2. Fetching Media
The `getInstagramMedia()` function in `lib/instagram.ts` calls the Instagram Basic Display API:
```typescript
await getInstagramMedia(12); // Fetches 12 recent posts
```

### 3. Display
The `InstagramGallery` component shows images in a responsive grid:
- 2 columns on mobile
- 3 columns on tablet
- 4 columns on desktop

### 4. Modal View
Clicking an image opens a modal with:
- Full-size image
- Caption
- Timestamp
- Link to Instagram post

## Important: Token Expiration

⚠️ **Instagram access tokens expire after 60 days.** You'll need to refresh your token to keep the integration working.

### How to Refresh Your Token

Before your token expires, refresh it using this API call:

```bash
curl -X GET "https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=YOUR_ACCESS_TOKEN"
```

This returns a new token with a refreshed 60-day expiration. Update your `.env.local` file with the new token.

### Setting Up Token Auto-Refresh (Recommended)

For production, consider implementing automatic token refresh:

1. **Create an API route** (`app/api/refresh-instagram-token/route.ts`):
```typescript
export async function GET(request: Request) {
  const currentToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  
  const response = await fetch(
    `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${currentToken}`
  );
  
  const data = await response.json();
  
  // Store the new token (you'll need to implement this)
  // Consider using a database or secure storage
  
  return Response.json({ success: true, expiresIn: data.expires_in });
}
```

2. **Set up a cron job** to call this endpoint every 30 days.

## Customization

### Change Number of Posts
In `app/page.tsx`, adjust the limit:
```typescript
const instagramMedia = await getInstagramMedia(16); // Fetch 16 posts
```

### Filter by Media Type
The integration currently filters to show only images and carousel albums. To include videos, modify `lib/instagram.ts`:
```typescript
// Remove or adjust this filter
return data.data.filter(
  (media) => media.media_type === "IMAGE" || media.media_type === "CAROUSEL_ALBUM"
);
```

### Adjust Cache Duration
In `lib/instagram.ts`, change the revalidate time:
```typescript
const response = await fetch(url, {
  next: { revalidate: 7200 }, // Cache for 2 hours
});
```

### Style the Gallery
The gallery uses Tailwind CSS. Customize in `components/InstagramGallery.tsx`:
- Grid columns: `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`
- Gap between images: `gap-4`
- Hover effect: `hover:opacity-90`

## API Limits

Instagram Basic Display API limits:
- **200 requests per hour** per user
- **25 media items per request** (max)

With 1-hour caching, you'll stay well within limits for normal traffic.

## Troubleshooting

### No Images Displayed
1. Check if `INSTAGRAM_ACCESS_TOKEN` is set in `.env.local`
2. Check browser console for errors
3. Verify token hasn't expired
4. Check server logs: `npm run dev`

### Token Invalid Error
Your token may have expired. Generate a new one:
1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Navigate to your app → Instagram Basic Display
3. Generate a new access token
4. Update `.env.local`

### Images Not Updating
Clear the Next.js cache:
```bash
rm -rf .next
npm run dev
```

## Security Notes

- ✅ Access token is stored in `.env.local` (not committed to git)
- ✅ Token is only used server-side (not exposed to client)
- ⚠️ Consider using a token management service for production
- ⚠️ Set up monitoring for token expiration

## Next Steps

Consider adding:
- **Product linking**: Link Instagram posts to specific products
- **Hashtag filtering**: Show only posts with specific hashtags
- **User-generated content**: Display customer posts (requires different API setup)
- **Video support**: Add video playback to the modal
- **Pagination**: Load more posts on demand

## Resources

- [Instagram Basic Display API Docs](https://developers.facebook.com/docs/instagram-basic-display-api)
- [Getting Started Guide](https://developers.facebook.com/docs/instagram-basic-display-api/getting-started)
- [Token Refresh Documentation](https://developers.facebook.com/docs/instagram-basic-display-api/guides/long-lived-access-tokens)
