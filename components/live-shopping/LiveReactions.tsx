'use client';

import { useState } from 'react';
import { LiveStreamReaction } from '@/types/live-shopping';

interface LiveReactionsProps {
  reactions: LiveStreamReaction[];
  onAddReaction: (type: string) => Promise<void>;
  reactionCounts?: Record<string, number>;
  isLoading?: boolean;
}

const REACTION_EMOJIS: Record<string, string> = {
  like: '👍',
  heart: '❤️',
  wow: '😮',
  fire: '🔥',
  laugh: '😂',
};

const REACTION_LABELS: Record<string, string> = {
  like: 'Like',
  heart: 'Love',
  wow: 'Wow',
  fire: 'Fire',
  laugh: 'Funny',
};

export function LiveReactions({
  reactions,
  onAddReaction,
  reactionCounts = {},
  isLoading = false,
}: LiveReactionsProps) {
  const [isAnimating, setIsAnimating] = useState<string | null>(null);

  const handleReaction = async (type: string) => {
    try {
      setIsAnimating(type);
      await onAddReaction(type);
      // Animation will reset automatically
      setTimeout(() => setIsAnimating(null), 600);
    } catch (error) {
      console.error('[v0] Error adding reaction:', error);
      setIsAnimating(null);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 p-4 bg-gradient-to-b from-slate-800 to-slate-900 rounded-lg border border-slate-700">
      {Object.entries(REACTION_EMOJIS).map(([type, emoji]) => {
        const count = reactionCounts[type] || 0;
        const isActive = isAnimating === type;

        return (
          <button
            key={type}
            onClick={() => handleReaction(type)}
            disabled={isLoading}
            className={`
              flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-200
              ${
                count > 0
                  ? 'bg-slate-700 border border-slate-600 hover:bg-slate-600'
                  : 'bg-slate-800 border border-slate-700 hover:bg-slate-700'
              }
              ${
                isActive
                  ? 'scale-110 bg-blue-600 border-blue-500'
                  : 'hover:scale-105'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
              font-medium text-sm
            `}
            title={REACTION_LABELS[type]}
            aria-label={`React with ${REACTION_LABELS[type]}`}
          >
            <span className="text-lg">{emoji}</span>
            {count > 0 && <span className="text-xs text-slate-300">{count}</span>}
          </button>
        );
      })}

      {/* Total reaction count */}
      <div className="ml-auto flex items-center px-3 py-2 bg-slate-700 rounded-full text-sm text-slate-300">
        <span>{reactions.length} reactions</span>
      </div>
    </div>
  );
}
