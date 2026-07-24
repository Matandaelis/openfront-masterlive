'use client';

import { useState } from 'react';

interface FollowButtonProps {
  isFollowing: boolean;
  onToggleFollow: () => Promise<void>;
  followerCount?: number;
  hostName?: string;
  isLoading?: boolean;
}

export function FollowButton({
  isFollowing,
  onToggleFollow,
  followerCount = 0,
  hostName = 'Host',
  isLoading = false,
}: FollowButtonProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClick = async () => {
    try {
      setIsSubmitting(true);
      await onToggleFollow();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleClick}
        disabled={isSubmitting || isLoading}
        className={`
          px-6 py-2 rounded-lg font-semibold transition-all duration-200
          flex items-center justify-center gap-2
          ${
            isFollowing
              ? 'bg-slate-700 text-white hover:bg-slate-600 border border-slate-600'
              : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 shadow-lg'
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
        aria-label={isFollowing ? `Unfollow ${hostName}` : `Follow ${hostName}`}
      >
        {isSubmitting ? (
          <>
            <span className="animate-spin">⏳</span>
            {isFollowing ? 'Unfollowing...' : 'Following...'}
          </>
        ) : (
          <>
            <span>{isFollowing ? '✓' : '+'}</span>
            {isFollowing ? 'Following' : 'Follow'}
          </>
        )}
      </button>

      {followerCount > 0 && (
        <div className="text-center text-sm text-slate-400">
          <span className="font-semibold text-white">{followerCount.toLocaleString()}</span> followers
        </div>
      )}
    </div>
  );
}
