// Instagram Basic Display API integration
const INSTAGRAM_ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;

export interface InstagramMedia {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  permalink: string;
  timestamp: string;
  username?: string;
  thumbnail_url?: string;
}

export interface InstagramResponse {
  data: InstagramMedia[];
  paging?: {
    cursors: {
      before: string;
      after: string;
    };
    next?: string;
  };
}

export interface InstagramMediaMap {
  [postUrl: string]: string; // Maps Instagram post URL to media_url
}

/**
 * Fetch Instagram media from the Instagram Basic Display API
 * @param limit - Number of media items to fetch (default: 25, max: 25)
 * @returns Array of Instagram media items
 */
export async function getInstagramMedia(
  limit: number = 25
): Promise<InstagramMedia[]> {
  if (!INSTAGRAM_ACCESS_TOKEN) {
    console.warn("Instagram access token not configured");
    return [];
  }

  try {
    const fields = "id,caption,media_type,media_url,permalink,timestamp,username";
    const url = `https://graph.instagram.com/me/media?fields=${fields}&limit=${limit}&access_token=${INSTAGRAM_ACCESS_TOKEN}`;

    const response = await fetch(url, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("Instagram API error:", error);
      return [];
    }

    const data: InstagramResponse = await response.json();

    // Filter to only return images (not videos)
    return data.data.filter(
      (media) => media.media_type === "IMAGE" || media.media_type === "CAROUSEL_ALBUM"
    );
  } catch (error) {
    console.error("Failed to fetch Instagram media:", error);
    return [];
  }
}

/**
 * Fetch a single Instagram media item by ID
 * @param mediaId - Instagram media ID
 * @returns Single Instagram media item or null
 */
export async function getInstagramMediaById(
  mediaId: string
): Promise<InstagramMedia | null> {
  if (!INSTAGRAM_ACCESS_TOKEN) {
    console.warn("Instagram access token not configured");
    return null;
  }

  try {
    const fields = "id,caption,media_type,media_url,permalink,timestamp,username";
    const url = `https://graph.instagram.com/${mediaId}?fields=${fields}&access_token=${INSTAGRAM_ACCESS_TOKEN}`;

    const response = await fetch(url, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch (error) {
    console.error("Failed to fetch Instagram media by ID:", error);
    return null;
  }
}

/**
 * Extract Instagram post ID from a post URL
 * Example: https://www.instagram.com/p/ABC123/ -> ABC123
 */
export function extractInstagramPostId(url: string): string | null {
  const match = url.match(/instagram\.com\/(?:p|reel)\/([A-Za-z0-9_-]+)/);
  return match ? match[1] : null;
}

/**
 * Create a map of Instagram post URLs to their media URLs
 * This is useful for matching products with their Instagram images
 * @returns Object mapping permalink to media_url
 */
export async function getInstagramMediaMap(): Promise<InstagramMediaMap> {
  const media = await getInstagramMedia(25); // Fetch max to cover all products

  const map: InstagramMediaMap = {};
  media.forEach((item) => {
    // Normalize URLs for comparison (remove trailing slashes)
    const normalizedPermalink = item.permalink.replace(/\/$/, "");
    map[normalizedPermalink] = item.media_url;
  });

  return map;
}
