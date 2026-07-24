'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { LiveStreamComment, LiveStreamReaction, LiveStreamEngagementMetrics } from '@/types/live-shopping';

interface UseLiveStreamOptions {
  liveStreamId: string;
  enabled?: boolean;
  pollingInterval?: number;
}

export function useLiveStream({ liveStreamId, enabled = true, pollingInterval = 3000 }: UseLiveStreamOptions) {
  const [comments, setComments] = useState<LiveStreamComment[]>([]);
  const [reactions, setReactions] = useState<LiveStreamReaction[]>([]);
  const [metrics, setMetrics] = useState<LiveStreamEngagementMetrics | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<NodeJS.Timeout>();

  // Fetch engagement metrics
  const fetchMetrics = useCallback(async () => {
    if (!enabled || !liveStreamId) return;

    try {
      setLoading(true);
      const res = await fetch(`/api/live-shopping/${liveStreamId}/metrics`);
      if (!res.ok) throw new Error('Failed to fetch metrics');
      const data = await res.json();
      setMetrics(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [liveStreamId, enabled]);

  // Fetch comments
  const fetchComments = useCallback(async () => {
    if (!enabled || !liveStreamId) return;

    try {
      const res = await fetch(`/api/live-shopping/${liveStreamId}/comments`);
      if (!res.ok) throw new Error('Failed to fetch comments');
      const data = await res.json();
      setComments(data);
    } catch (err) {
      console.error('[v0] Error fetching comments:', err);
    }
  }, [liveStreamId, enabled]);

  // Add comment
  const addComment = useCallback(
    async (content: string) => {
      if (!liveStreamId) return;

      try {
        const res = await fetch(`/api/live-shopping/${liveStreamId}/comments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }),
        });
        if (!res.ok) throw new Error('Failed to add comment');
        const newComment = await res.json();
        setComments((prev) => [newComment, ...prev]);
      } catch (err) {
        console.error('[v0] Error adding comment:', err);
        throw err;
      }
    },
    [liveStreamId]
  );

  // Add reaction
  const addReaction = useCallback(
    async (type: string) => {
      if (!liveStreamId) return;

      try {
        const res = await fetch(`/api/live-shopping/${liveStreamId}/reactions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type }),
        });
        if (!res.ok) throw new Error('Failed to add reaction');
        const newReaction = await res.json();
        setReactions((prev) => [newReaction, ...prev]);
      } catch (err) {
        console.error('[v0] Error adding reaction:', err);
        throw err;
      }
    },
    [liveStreamId]
  );

  // Toggle follow
  const toggleFollow = useCallback(async () => {
    if (!liveStreamId) return;

    try {
      const res = await fetch(`/api/live-shopping/${liveStreamId}/follow`, {
        method: isFollowing ? 'DELETE' : 'POST',
      });
      if (!res.ok) throw new Error('Failed to toggle follow');
      setIsFollowing(!isFollowing);
    } catch (err) {
      console.error('[v0] Error toggling follow:', err);
      throw err;
    }
  }, [liveStreamId, isFollowing]);

  // Setup polling
  useEffect(() => {
    if (!enabled || !liveStreamId) return;

    fetchMetrics();
    fetchComments();

    pollingRef.current = setInterval(() => {
      fetchMetrics();
      fetchComments();
    }, pollingInterval);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [enabled, liveStreamId, pollingInterval, fetchMetrics, fetchComments]);

  return {
    comments,
    reactions,
    metrics,
    isFollowing,
    loading,
    error,
    addComment,
    addReaction,
    toggleFollow,
    refetch: fetchMetrics,
  };
}
