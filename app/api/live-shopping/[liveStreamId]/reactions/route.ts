import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/features/keystone/lib';

const VALID_REACTION_TYPES = ['like', 'heart', 'wow', 'fire', 'laugh'];

export async function GET(
  request: NextRequest,
  { params }: { params: { liveStreamId: string } }
) {
  try {
    const { liveStreamId } = params;

    const reactions = await prisma.liveStreamReaction.findMany({
      where: { liveStreamId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    // Group reactions by type
    const grouped = reactions.reduce(
      (acc, reaction) => {
        acc[reaction.type] = (acc[reaction.type] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return NextResponse.json({ reactions, summary: grouped });
  } catch (error) {
    console.error('[v0] Error fetching reactions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reactions' },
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
    const { type } = await request.json();

    if (!VALID_REACTION_TYPES.includes(type)) {
      return NextResponse.json(
        { error: `Invalid reaction type. Must be one of: ${VALID_REACTION_TYPES.join(', ')}` },
        { status: 400 }
      );
    }

    const userId = request.headers.get('x-user-id');

    // Upsert reaction (replace if user already reacted with same type)
    const reaction = await prisma.liveStreamReaction.upsert({
      where: {
        liveStreamId_userId_type: {
          liveStreamId,
          userId: userId || null,
          type,
        },
      },
      update: { createdAt: new Date() },
      create: {
        liveStreamId,
        userId: userId || null,
        type,
      },
    });

    return NextResponse.json(reaction, { status: 201 });
  } catch (error) {
    console.error('[v0] Error creating reaction:', error);
    return NextResponse.json(
      { error: 'Failed to create reaction' },
      { status: 500 }
    );
  }
}
