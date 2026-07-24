import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/features/keystone/lib';

export async function GET(
  request: NextRequest,
  { params }: { params: { liveStreamId: string } }
) {
  try {
    const { liveStreamId } = params;

    const comments = await prisma.liveStreamComment.findMany({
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
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json(comments);
  } catch (error) {
    console.error('[v0] Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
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
    const { content } = await request.json();

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Comment content is required' },
        { status: 400 }
      );
    }

    // In a real app, you'd get userId from session
    const userId = request.headers.get('x-user-id');

    const comment = await prisma.liveStreamComment.create({
      data: {
        liveStreamId,
        userId: userId || null,
        content: content.trim(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error('[v0] Error creating comment:', error);
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    );
  }
}
