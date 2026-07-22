import { NextRequest, NextResponse } from "next/server";
import { keystoneContext } from "@/features/keystone/context";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sudo = keystoneContext.sudo();

    const liveStream = await sudo.query.LiveStream.findOne({
      where: { id },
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
          email
        }
        pinnedProduct {
          id
          title
          handle
          thumbnail
          status
          productVariants {
            id
            title
            sku
            prices {
              amount
              currency {
                code
                symbol
              }
            }
          }
          productImages {
            id
            imagePath
            altText
            image {
              url
            }
          }
        }
        products {
          id
          title
          handle
          thumbnail
          status
          productVariants {
            id
            title
            sku
            prices {
              amount
              currency {
                code
                symbol
              }
            }
          }
          productImages {
            id
            imagePath
            altText
            image {
              url
            }
          }
        }
      `,
    });

    if (!liveStream) {
      return NextResponse.json({ error: "Stream not found" }, { status: 404 });
    }

    return NextResponse.json({ stream: liveStream });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch stream" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const sudo = keystoneContext.sudo();

    const dataToUpdate: any = {};
    if (body.title !== undefined) dataToUpdate.title = body.title;
    if (body.description !== undefined) dataToUpdate.description = body.description;
    if (body.status !== undefined) {
      dataToUpdate.status = body.status;
      if (body.status === "live" && !body.startedAt) {
        dataToUpdate.startedAt = new Date().toISOString();
      } else if (body.status === "ended") {
        dataToUpdate.endedAt = new Date().toISOString();
      }
    }
    if (body.viewerCount !== undefined) dataToUpdate.viewerCount = body.viewerCount;
    if (body.likes !== undefined) dataToUpdate.likes = body.likes;
    if (body.pinnedProductId !== undefined) {
      dataToUpdate.pinnedProduct = body.pinnedProductId
        ? { connect: { id: body.pinnedProductId } }
        : { disconnect: true };
    }

    const updated = await sudo.query.LiveStream.updateOne({
      where: { id },
      data: dataToUpdate,
      query: `
        id
        title
        status
        channelName
        viewerCount
        likes
        pinnedProduct {
          id
          title
          handle
          thumbnail
        }
      `,
    });

    return NextResponse.json({ stream: updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to update stream" },
      { status: 500 }
    );
  }
}
