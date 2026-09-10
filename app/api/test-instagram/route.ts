import { NextResponse } from "next/server";

// Test endpoint to verify Instagram API connection
export async function GET() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;

  if (!token) {
    return NextResponse.json(
      { error: "Instagram access token not configured" },
      { status: 500 }
    );
  }

  try {
    const fields = "id,caption,media_type,media_url,permalink,timestamp,username";
    const url = `https://graph.instagram.com/me/media?fields=${fields}&limit=5&access_token=${token}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: "Instagram API error", details: data },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      postCount: data.data?.length || 0,
      posts: data.data?.map((post: any) => ({
        id: post.id,
        permalink: post.permalink,
        media_url: post.media_url,
        media_type: post.media_type,
      })),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch", message: error.message },
      { status: 500 }
    );
  }
}
