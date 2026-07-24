'use client';

import { motion } from 'framer-motion';
import { LiveStreamEngagementMetrics } from '@/types/live-shopping';

interface EngagementMetricsProps {
  metrics: LiveStreamEngagementMetrics | null;
  viewerCount?: number;
  isLoading?: boolean;
}

export function EngagementMetrics({
  metrics,
  viewerCount = 0,
  isLoading = false,
}: EngagementMetricsProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 200,
      },
    },
  };

  const metricStats = [
    {
      label: 'Viewers',
      value: viewerCount.toLocaleString(),
      icon: '👥',
      color: 'from-blue-600 to-blue-400',
    },
    {
      label: 'Comments',
      value: (metrics?.totalComments || 0).toLocaleString(),
      icon: '💬',
      color: 'from-green-600 to-green-400',
    },
    {
      label: 'Reactions',
      value: (metrics?.totalReactions || 0).toLocaleString(),
      icon: '❤️',
      color: 'from-pink-600 to-pink-400',
    },
    {
      label: 'Followers',
      value: (metrics?.followerCount || 0).toLocaleString(),
      icon: '⭐',
      color: 'from-yellow-600 to-yellow-400',
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      {/* Main Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {metricStats.map((stat) => (
          <motion.div
            key={stat.label}
            variants={itemVariants}
            className={`bg-gradient-to-br ${stat.color} rounded-lg p-3 text-white shadow-lg`}
          >
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-2xl md:text-3xl font-bold">{stat.value}</div>
            <div className="text-xs md:text-sm opacity-90">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Reaction Breakdown */}
      {metrics && metrics.reactionBreakdown && Object.keys(metrics.reactionBreakdown).length > 0 && (
        <motion.div
          variants={itemVariants}
          className="bg-slate-800 rounded-lg p-4 border border-slate-700"
        >
          <h3 className="text-sm font-semibold text-white mb-3">Top Reactions</h3>
          <div className="space-y-2">
            {Object.entries(metrics.reactionBreakdown).map(([type, count]) => {
              const percentage = metrics.totalReactions > 0 ? (count / metrics.totalReactions) * 100 : 0;
              
              const reactionEmojis: Record<string, string> = {
                like: '👍',
                heart: '❤️',
                wow: '😮',
                fire: '🔥',
                laugh: '😂',
              };

              return (
                <div key={type} className="flex items-center gap-2">
                  <span className="text-lg">{reactionEmojis[type] || '👍'}</span>
                  <div className="flex-1">
                    <div className="bg-slate-700 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                      />
                    </div>
                  </div>
                  <span className="text-sm text-slate-300 min-w-fit">{count}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-8 h-8 border-3 border-slate-700 border-t-blue-500 rounded-full"
          />
        </div>
      )}
    </motion.div>
  );
}
