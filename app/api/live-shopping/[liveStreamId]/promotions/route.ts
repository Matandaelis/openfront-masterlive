import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/features/keystone/lib';

export async function GET(
  request: NextRequest,
  { params }: { params: { liveStreamId: string } }
) {
  try {
    const { liveStreamId } = params;

    const promotions = await prisma.liveStreamPromotion.findMany({
      where: { liveStreamId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(promotions);
  } catch (error) {
    console.error('[v0] Error fetching promotions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch promotions' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { liveStreamId: string } }
) {
  try {
    const { liveStreamId } = params;
    const hostId = request.headers.get('x-user-id');

    // Verify user is the host
    const liveStream = await prisma.liveStream.findUnique({
      where: { id: liveStreamId },
      select: { hostId: true },
    });

    if (!liveStream || liveStream.hostId !== hostId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      code,
      discountType,
      discountValue,
      maxUses,
      expiresAt,
    } = body;

    if (!code || !discountType || !discountValue) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if code already exists
    const existingCode = await prisma.liveStreamPromotion.findUnique({
      where: { code },
    });

    if (existingCode) {
      return NextResponse.json(
        { error: 'Promotion code already exists' },
        { status: 409 }
      );
    }

    const promotion = await prisma.liveStreamPromotion.create({
      data: {
        liveStreamId,
        code: code.toUpperCase(),
        discountType,
        discountValue: parseFloat(discountValue),
        maxUses: parseInt(maxUses) || 0,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    return NextResponse.json(promotion, { status: 201 });
  } catch (error) {
    console.error('[v0] Error creating promotion:', error);
    return NextResponse.json(
      { error: 'Failed to create promotion' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { liveStreamId: string } }
) {
  try {
    const { liveStreamId } = params;
    const hostId = request.headers.get('x-user-id');

    // Verify user is the host
    const liveStream = await prisma.liveStream.findUnique({
      where: { id: liveStreamId },
      select: { hostId: true },
    });

    if (!liveStream || liveStream.hostId !== hostId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { promotionId, isActive } = body;

    if (!promotionId) {
      return NextResponse.json(
        { error: 'Promotion ID is required' },
        { status: 400 }
      );
    }

    const promotion = await prisma.liveStreamPromotion.update({
      where: { id: promotionId },
      data: { isActive },
    });

    return NextResponse.json(promotion);
  } catch (error) {
    console.error('[v0] Error updating promotion:', error);
    return NextResponse.json(
      { error: 'Failed to update promotion' },
      { status: 500 }
    );
  }
}
