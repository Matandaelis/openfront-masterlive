import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/features/keystone/lib';

export async function GET(
  request: NextRequest,
  { params }: { params: { liveStreamId: string } }
) {
  try {
    const { liveStreamId } = params;

    // Get comment count
    const totalComments = await prisma.liveStreamComment.count({
      where: { liveStreamId },
    });

    // Get reactions with summary
    const reactions = await prisma.liveStreamReaction.findMany({
      where: { liveStreamId },
    });

    const reactionBreakdown = reactions.reduce(
      (acc, reaction) => {
        acc[reaction.type] = (acc[reaction.type] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    // Get top comments
    const topComments = await prisma.liveStreamComment.findMany({
      where: { liveStreamId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { likeCount: 'desc' },
      take: 5,
    });

    // Get follower count
    const followerCount = await prisma.liveStreamFollower.count({
      where: {
        followedHost: {
          from_LiveStream_host: {
            some: { id: liveStreamId },
          },
        },
      },
    });

    const metrics = {
      totalComments,
      totalReactions: reactions.length,
      reactionBreakdown,
      topComments,
      followerCount,
    };

    return NextResponse.json(metrics);
  } catch (error) {
    console.error('[v0] Error fetching metrics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch metrics' },
      { status: 500 }
    );
  }
}
