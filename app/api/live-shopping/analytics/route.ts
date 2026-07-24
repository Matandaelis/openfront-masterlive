import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/features/keystone/lib';
import { LiveStreamAnalytics } from '@/types/live-shopping';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const liveStreamId = searchParams.get('liveStreamId');
    const timeRange = searchParams.get('timeRange') || '24h';

    // Calculate date range
    const now = new Date();
    let startDate = new Date();

    switch (timeRange) {
      case '24h':
        startDate.setHours(startDate.getHours() - 24);
        break;
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
    }

    // Get user's livestreams if no specific stream is selected
    const userId = request.headers.get('x-user-id');
    let streams = [];

    if (liveStreamId) {
      streams = [liveStreamId];
    } else if (userId) {
      const userStreams = await prisma.liveStream.findMany({
        where: { hostId: userId },
        select: { id: true },
      });
      streams = userStreams.map((s) => s.id);
    }

    if (streams.length === 0) {
      return NextResponse.json(
        { error: 'No livestreams found' },
        { status: 404 }
      );
    }

    // Fetch stream data
    const streamData = await prisma.liveStream.findMany({
      where: {
        id: { in: streams },
        startedAt: { gte: startDate },
      },
      include: {
        products: true,
        comments: true,
        reactions: true,
      },
    });

    if (streamData.length === 0) {
      return NextResponse.json(
        {
          totalComments: 0,
          totalReactions: 0,
          reactionBreakdown: {},
          topComments: [],
          followerCount: 0,
        }
      );
    }

    // Calculate metrics
    const totalViewers = streamData.reduce((sum, s) => sum + (s.viewerCount || 0), 0);
    const peakViewerCount = Math.max(...streamData.map((s) => s.viewerCount || 0));
    const averageViewerCount = Math.floor(totalViewers / streamData.length);

    // Get engagement metrics
    const totalComments = streamData.reduce((sum, s) => sum + (s.comments?.length || 0), 0);
    const totalReactions = streamData.reduce((sum, s) => sum + (s.reactions?.length || 0), 0);

    const reactionBreakdown = streamData.reduce(
      (acc, s) => {
        s.reactions?.forEach((r) => {
          acc[r.type] = (acc[r.type] || 0) + 1;
        });
        return acc;
      },
      {} as Record<string, number>
    );

    // Get top comments
    const allComments = streamData.flatMap((s) => s.comments || []);
    const topComments = allComments
      .sort((a, b) => b.likeCount - a.likeCount)
      .slice(0, 5);

    // Get follower count
    const followerCount = await prisma.liveStreamFollower.count({
      where: {
        followedHost: {
          from_LiveStream_host: {
            some: { id: { in: streams } },
          },
        },
      },
    });

    // Get revenue and conversion data from line items
    const lineItems = await prisma.lineItem.findMany({
      where: {
        metadata: {
          path: ['addedFromStream'],
          equals: true,
        },
        createdAt: { gte: startDate },
      },
      include: {
        productVariant: true,
      },
    });

    const totalRevenue = lineItems.reduce((sum, item) => {
      const price = item.productVariant?.prices?.[0]?.amount || 0;
      return sum + price * item.quantity;
    }, 0);

    // Calculate conversion rate (would need actual order data in production)
    const totalSessions = streamData.reduce((sum, s) => sum + (s.viewerCount || 1), 0);
    const conversionRate = totalSessions > 0 ? lineItems.length / totalSessions : 0;

    // Get top products
    const productSales: Record<string, { name: string; units: number; revenue: number }> = {};

    lineItems.forEach((item) => {
      const productId = item.productVariant?.productId || 'unknown';
      const price = item.productVariant?.prices?.[0]?.amount || 0;

      if (!productSales[productId]) {
        productSales[productId] = {
          name: item.productVariant?.product?.title || 'Product',
          units: 0,
          revenue: 0,
        };
      }

      productSales[productId].units += item.quantity;
      productSales[productId].revenue += price * item.quantity / 100;
    });

    const topProducts = Object.entries(productSales)
      .map(([productId, data]) => ({
        productId,
        name: data.name,
        unitsSold: data.units,
        revenue: data.revenue,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const analytics: LiveStreamAnalytics = {
      liveStreamId: streams[0],
      peakViewerCount,
      averageViewerCount,
      totalViewerSessions: streamData.length,
      conversionRate,
      totalRevenue: totalRevenue / 100,
      topProducts,
      engagementMetrics: {
        totalComments,
        totalReactions,
        reactionBreakdown,
        topComments,
        followerCount,
      },
    };

    return NextResponse.json(analytics);
  } catch (error) {
    console.error('[v0] Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
