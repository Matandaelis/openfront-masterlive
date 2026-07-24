'use client';

import { useState, useRef, useEffect } from 'react';
import { LiveStreamComment } from '@/types/live-shopping';
import { formatDistanceToNow } from 'date-fns';

interface LiveCommentSectionProps {
  comments: LiveStreamComment[];
  onAddComment: (content: string) => Promise<void>;
  isLoading?: boolean;
}

export function LiveCommentSection({
  comments,
  onAddComment,
  isLoading = false,
}: LiveCommentSectionProps) {
  const [inputValue, setInputValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new comments arrive
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [comments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onAddComment(inputValue);
      setInputValue('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-lg overflow-hidden">
      {/* Comments Display */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto space-y-3 p-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-800"
      >
        {comments.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-400">
            <p className="text-sm">No comments yet. Be the first!</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className="bg-slate-800 rounded-lg p-3 text-sm hover:bg-slate-700 transition-colors"
            >
              <div className="flex justify-between items-start gap-2 mb-1">
                <span className="font-semibold text-blue-400 truncate">
                  {comment.user?.name || 'Anonymous'}
                </span>
                <span className="text-xs text-slate-500 flex-shrink-0">
                  {formatDistanceToNow(new Date(comment.createdAt), {
                    addSuffix: true,
                  })}
                </span>
              </div>
              <p className="text-slate-200 break-words">{comment.content}</p>
              {comment.likeCount > 0 && (
                <div className="mt-2 text-xs text-slate-400">
                  {comment.likeCount} {comment.likeCount === 1 ? 'like' : 'likes'}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Comment Input */}
      <div className="border-t border-slate-700 p-3 bg-slate-950">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add a comment..."
            disabled={isSubmitting || isLoading}
            className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isSubmitting || isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
}
