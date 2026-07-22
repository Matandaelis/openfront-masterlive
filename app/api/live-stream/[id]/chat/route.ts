import { NextRequest, NextResponse } from "next/server";
import { keystoneContext } from "@/features/keystone/context";

// Global memory cache for live stream chat messages
const globalChatStore: Record<
  string,
  Array<{
    id: string;
    userName: string;
    message: string;
    timestamp: number;
    type?: "chat" | "reaction" | "system";
    reactionType?: string;
  }>
> = (globalThis as any).liveStreamChatStore || {};

if (process.env.NODE_ENV !== "production") {
  (globalThis as any).liveStreamChatStore = globalChatStore;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const messages = globalChatStore[id] || [];

    const sudo = keystoneContext.sudo();
    const stream = await sudo.query.LiveStream.findOne({
      where: { id },
      query: `
        id
        status
        viewerCount
        likes
        pinnedProduct {
          id
          title
          handle
          thumbnail
          productVariants {
            id
            title
            prices {
              amount
              currency {
                symbol
                code
              }
            }
          }
        }
      `,
    });

    return NextResponse.json({
      messages,
      stream,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch live chat" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const { userName = "Guest", message = "", type = "chat", reactionType } = body;

    if (!globalChatStore[id]) {
      globalChatStore[id] = [];
    }

    const newMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userName,
      message,
      timestamp: Date.now(),
      type,
      reactionType,
    };

    globalChatStore[id].push(newMessage);
    // Keep max 100 recent messages
    if (globalChatStore[id].length > 100) {
      globalChatStore[id] = globalChatStore[id].slice(-100);
    }

    if (type === "reaction") {
      try {
        const sudo = keystoneContext.sudo();
        const currentStream = await sudo.query.LiveStream.findOne({
          where: { id },
          query: "likes",
        });
        const newLikes = (currentStream?.likes || 0) + 1;
        await sudo.query.LiveStream.updateOne({
          where: { id },
          data: { likes: newLikes },
        });
      } catch (err) {
        console.warn("Failed to increment likes:", err);
      }
    }

    return NextResponse.json({ message: newMessage });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to post message" },
      { status: 500 }
    );
  }
}
