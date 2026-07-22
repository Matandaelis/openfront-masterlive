import { NextRequest, NextResponse } from "next/server";
import { keystoneContext } from "@/features/keystone/context";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const sudo = keystoneContext.sudo();

    const whereClause: any = {};
    if (status) {
      whereClause.status = { equals: status };
    }

    const streams = await sudo.query.LiveStream.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      query: `
        id
        title
        description
        status
        channelName
        scheduledAt
        startedAt
        endedAt
        coverImage
        viewerCount
        likes
        host {
          id
          name
        }
        pinnedProduct {
          id
          title
          handle
          thumbnail
        }
        products {
          id
          title
          handle
          thumbnail
        }
      `,
    });

    return NextResponse.json({ streams });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch live streams" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sudo = keystoneContext.sudo();

    const { title, description, scheduledAt, productIds, coverImage } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const channelName = `stream_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const createData: any = {
      title,
      description: description || "",
      channelName,
      status: "scheduled",
      coverImage: coverImage || "",
      viewerCount: 0,
      likes: 0,
    };

    if (scheduledAt) {
      createData.scheduledAt = new Date(scheduledAt).toISOString();
    }

    if (productIds && Array.isArray(productIds) && productIds.length > 0) {
      createData.products = {
        connect: productIds.map((id: string) => ({ id })),
      };
    }

    const newStream = await sudo.query.LiveStream.createOne({
      data: createData,
      query: `
        id
        title
        description
        status
        channelName
        scheduledAt
        products {
          id
          title
        }
      `,
    });

    return NextResponse.json({ stream: newStream });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to create live stream" },
      { status: 500 }
    );
  }
}
