'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface LiveStreamSession {
  id: string;
  title: string;
  channelName: string;
  hostName: string;
  viewerCount: number;
  isActive: boolean;
  products?: Array<{ title: string }>;
}

export default function LiveShoppingDirectory() {
  const router = useRouter();
  const [sessions, setSessions] = useState<LiveStreamSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSessionTitle, setNewSessionTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);
        // Fetch active livestream sessions from API
        const response = await fetch('/api/live-shopping/sessions');
        if (response.ok) {
          const data = await response.json();
          setSessions(data.sessions || []);
        }
      } catch (error) {
        console.error('[v0] Failed to fetch sessions:', error);
        // Use mock data for demo
        setSessions([
          {
            id: 'session-1',
            title: 'Summer Collection Launch',
            channelName: 'live-shopping-session-1',
            hostName: 'Admin',
            viewerCount: 1234,
            isActive: true,
            products: [
              { title: 'Summer Dress' },
              { title: 'Beach Sandals' },
              { title: 'Sun Hat' },
            ],
          },
          {
            id: 'session-2',
            title: 'Tech Gadgets Showcase',
            channelName: 'live-shopping-session-2',
            hostName: 'Admin',
            viewerCount: 856,
            isActive: true,
            products: [
              { title: 'Wireless Headphones' },
              { title: 'Smart Watch' },
            ],
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();

    // Refresh sessions every 10 seconds
    const interval = setInterval(fetchSessions, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateSession = async () => {
    if (!newSessionTitle.trim()) return;

    try {
      setIsCreating(true);
      const response = await fetch('/api/live-shopping/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newSessionTitle }),
      });

      if (response.ok) {
        const { sessionId } = await response.json();
        router.push(`/live-shopping/host?sessionId=${sessionId}`);
      }
    } catch (error) {
      console.error('[v0] Failed to create session:', error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border sticky top-0 bg-background/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-foreground">Live Shopping</h1>
              <p className="text-muted-foreground mt-2">
                Watch live product demonstrations and shop in real-time
              </p>
            </div>
            <Link href="/">
              <Button variant="outline">Back Home</Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Start Broadcast Section */}
        <div className="mb-12 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-foreground mb-4">Start a Broadcast</h2>
          <div className="flex gap-4">
            <input
              type="text"
              value={newSessionTitle}
              onChange={(e) => setNewSessionTitle(e.target.value)}
              placeholder="Enter session title (e.g., 'Summer Collection Launch')"
              className="flex-1 px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleCreateSession();
                }
              }}
              disabled={isCreating}
            />
            <button
              onClick={handleCreateSession}
              disabled={isCreating || !newSessionTitle.trim()}
              className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isCreating ? 'Creating...' : 'Go Live'}
            </button>
          </div>
        </div>

        {/* Active Sessions */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">Active Streams</h2>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-muted rounded-lg h-80 animate-pulse"
                />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-12">
              <svg
                className="w-12 h-12 text-muted-foreground mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              <p className="text-muted-foreground mb-4">No active streams at the moment</p>
              <p className="text-sm text-muted-foreground">Start a broadcast or check back later</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sessions.map((session) => (
                <Link
                  key={session.id}
                  href={`/live-shopping/${session.id}`}
                  className="bg-background border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow group cursor-pointer"
                >
                  {/* Thumbnail */}
                  <div className="bg-black relative aspect-video flex items-center justify-center overflow-hidden">
                    <svg
                      className="w-16 h-16 text-red-500 group-hover:scale-110 transition-transform"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                    </svg>

                    {/* Live Badge */}
                    {session.isActive && (
                      <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                        <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                        LIVE
                      </div>
                    )}

                    {/* Viewer Count */}
                    <div className="absolute bottom-3 right-3 bg-black/60 text-white px-2 py-1 rounded text-xs font-medium">
                      {session.viewerCount.toLocaleString()} watching
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-semibold text-foreground text-lg line-clamp-2">
                      {session.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Hosted by {session.hostName}
                    </p>

                    {/* Products */}
                    {session.products && session.products.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {session.products.slice(0, 3).map((product, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-primary/10 text-primary px-2 py-1 rounded"
                          >
                            {product.title}
                          </span>
                        ))}
                        {session.products.length > 3 && (
                          <span className="text-xs text-muted-foreground px-2 py-1">
                            +{session.products.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* View Button */}
                    <button
                      className="w-full mt-4 px-3 py-2 bg-primary text-primary-foreground rounded font-medium text-sm hover:bg-primary/90 transition-colors"
                      onClick={(e) => {
                        e.preventDefault();
                        router.push(`/live-shopping/${session.id}`);
                      }}
                    >
                      Watch Now
                    </button>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
