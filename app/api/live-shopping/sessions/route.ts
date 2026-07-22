import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // Adjust path based on your project structure

export async function GET(request: NextRequest) {
  try {
    // Fetch active livestream sessions
    const sessions = await prisma.liveStream.findMany({
      where: {
        status: 'active',
      },
      select: {
        id: true,
        title: true,
        description: true,
        channelName: true,
        viewerCount: true,
        host: {
          select: {
            name: true,
          },
        },
        products: {
          select: {
            title: true,
          },
          take: 3,
        },
      },
      orderBy: {
        startedAt: 'desc',
      },
    });

    const formattedSessions = sessions.map((session) => ({
      id: session.id,
      title: session.title,
      channelName: session.channelName,
      hostName: session.host?.name || 'Host',
      viewerCount: session.viewerCount || 0,
      isActive: true,
      products: session.products,
    }));

    return NextResponse.json({ sessions: formattedSessions });
  } catch (error) {
    console.error('[v0] Failed to fetch sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, userId } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    // Create new livestream session
    const channelName = `live-shopping-${Date.now()}`;
    
    const session = await prisma.liveStream.create({
      data: {
        title,
        channelName,
        status: 'scheduled',
        hostId: userId || 'default-host', // In production, get from authenticated session
        description: `Live shopping session: ${title}`,
      },
    });

    return NextResponse.json(
      {
        sessionId: session.id,
        channelName: session.channelName,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[v0] Failed to create session:', error);
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}
