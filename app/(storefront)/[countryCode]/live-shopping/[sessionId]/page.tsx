'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AgoraRTCProvider } from 'agora-rtc-react';
import { LiveShoppingViewer } from '@/components/live-shopping/LiveShoppingViewer';
import { LiveChat } from '@/components/live-shopping/LiveChat';
import { ProductShowcase } from '@/components/live-shopping/ProductShowcase';

export default function ViewerPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  const [channelName, setChannelName] = useState<string>('');
  const [tokens, setTokens] = useState<{ rtcToken: string; rtmToken: string } | null>(null);
  const [appId, setAppId] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [userName, setUserName] = useState<string>('Viewer');
  const [viewerCount, setViewerCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeViewer = async () => {
      try {
        setLoading(true);

        // Get Agora App ID from env
        const appIdResponse = await fetch('/api/config/agora');
        if (!appIdResponse.ok) {
          throw new Error('Failed to get Agora config');
        }
        const { appId: configAppId } = await appIdResponse.json();
        setAppId(configAppId);

        // Generate user ID for viewer
        const viewerUserId = `viewer-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        setUserId(viewerUserId);

        // Generate a viewer name
        const viewerNames = ['Alex', 'Jordan', 'Casey', 'Morgan', 'Taylor', 'Riley'];
        setUserName(viewerNames[Math.floor(Math.random() * viewerNames.length)]);

        // Use session ID as channel name
        const channel = `live-shopping-${sessionId}`;
        setChannelName(channel);

        // Request tokens from backend
        const tokenResponse = await fetch('/api/agora/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channelName: channel,
            userId: viewerUserId,
            role: 'subscriber',
            uid: Math.floor(Math.random() * 10000),
          }),
        });

        if (!tokenResponse.ok) {
          throw new Error('Failed to generate tokens');
        }

        const tokenData = await tokenResponse.json();
        setTokens({
          rtcToken: tokenData.token,
          rtmToken: tokenData.rtmToken,
        });

        setError(null);
      } catch (err) {
        console.error('[v0] Viewer initialization error:', err);
        setError(err instanceof Error ? err.message : 'Failed to initialize');
      } finally {
        setLoading(false);
      }
    };

    initializeViewer();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-foreground mb-2">Joining livestream...</p>
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  if (error || !tokens) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error || 'Failed to join livestream'}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded font-medium hover:bg-primary/90"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <AgoraRTCProvider>
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Live Shopping</h1>
                <p className="text-muted-foreground mt-1">
                  Viewers: <span className="font-semibold">{viewerCount}</span>
                </p>
              </div>
              <a
                href="/live-shopping"
                className="px-4 py-2 border border-border rounded font-medium hover:bg-muted transition-colors inline-block"
              >
                Back to Directory
              </a>
            </div>
          </div>

          {/* Main Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Video Feed */}
            <div className="lg:col-span-2">
              <div className="sticky top-4">
                <LiveShoppingViewer
                  channelName={channelName}
                  userId={userId}
                  rtcToken={tokens.rtcToken}
                  appId={appId}
                  onViewerCountChange={setViewerCount}
                />
              </div>
            </div>

            {/* Sidebar */}
            <div className="flex flex-col gap-4">
              {/* Chat */}
              <div className="h-96 flex-shrink-0">
                <LiveChat
                  channelName={channelName}
                  userId={userId}
                  userName={userName}
                  rtmToken={tokens.rtmToken}
                  appId={appId}
                />
              </div>

              {/* Product Showcase */}
              <ProductShowcase
                productIds={['prod-1', 'prod-2', 'prod-3']}
                onAddToCart={(productId, variantId) => {
                  console.log('[v0] Add to cart:', productId, variantId);
                  // Integrate with cart system
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </AgoraRTCProvider>
  );
}
