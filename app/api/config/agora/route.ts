import { NextResponse } from 'next/server';

export async function GET() {
  const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID || process.env.AGORA_APP_ID;

  if (!appId) {
    return NextResponse.json(
      {
        error: 'Agora App ID not configured',
        appId: null,
      },
      { status: 200 } // Return 200 even if not configured to prevent client errors
    );
  }

  return NextResponse.json({
    appId,
  });
}
