import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/features/keystone/lib';

export async function POST(
  request: NextRequest,
  { params }: { params: { liveStreamId: string } }
) {
  try {
    const { liveStreamId } = params;
    const followerId = request.headers.get('x-user-id');

    if (!followerId) {
      return NextResponse.json(
        { error: 'User must be authenticated' },
        { status: 401 }
      );
    }

    // Get the host ID from the live stream
    const liveStream = await prisma.liveStream.findUnique({
      where: { id: liveStreamId },
      select: { hostId: true },
    });

    if (!liveStream?.hostId) {
      return NextResponse.json(
        { error: 'Live stream not found' },
        { status: 404 }
      );
    }

    // Create follow relationship
    const follow = await prisma.liveStreamFollower.upsert({
      where: {
        followerId_hostId: {
          followerId,
          hostId: liveStream.hostId,
        },
      },
      update: {},
      create: {
        followerId,
        hostId: liveStream.hostId,
      },
    });

    return NextResponse.json(follow, { status: 201 });
  } catch (error) {
    console.error('[v0] Error following:', error);
    return NextResponse.json(
      { error: 'Failed to follow' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { liveStreamId: string } }
) {
  try {
    const { liveStreamId } = params;
    const followerId = request.headers.get('x-user-id');

    if (!followerId) {
      return NextResponse.json(
        { error: 'User must be authenticated' },
        { status: 401 }
      );
    }

    // Get the host ID from the live stream
    const liveStream = await prisma.liveStream.findUnique({
      where: { id: liveStreamId },
      select: { hostId: true },
    });

    if (!liveStream?.hostId) {
      return NextResponse.json(
        { error: 'Live stream not found' },
        { status: 404 }
      );
    }

    // Delete follow relationship
    await prisma.liveStreamFollower.delete({
      where: {
        followerId_hostId: {
          followerId,
          hostId: liveStream.hostId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[v0] Error unfollowing:', error);
    return NextResponse.json(
      { error: 'Failed to unfollow' },
      { status: 500 }
    );
  }
}
