'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { EngagementMetrics } from '@/components/live-shopping/EngagementMetrics';
import { LiveStreamAnalytics } from '@/types/live-shopping';

export default function LiveAnalyticsPage() {
  const [analytics, setAnalytics] = useState<LiveStreamAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStream, setSelectedStream] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');

  useEffect(() => {
    fetchAnalytics();
  }, [selectedStream, timeRange]);

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        timeRange,
        ...(selectedStream && { liveStreamId: selectedStream }),
      });

      const res = await fetch(`/api/live-shopping/analytics?${params}`);
      if (!res.ok) throw new Error('Failed to fetch analytics');

      const data = await res.json();
      setAnalytics(data);
    } catch (error) {
      console.error('[v0] Error fetching analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 12,
      },
    },
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-slate-700 border-t-blue-500 rounded-full"
        />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-slate-400 text-lg">No analytics data available</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-slate-900 p-4 md:p-6">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto space-y-6"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="space-y-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Live Shopping Analytics
            </h1>
            <p className="text-slate-400">
              Track viewer engagement, conversion rates, and revenue
            </p>
          </div>

          {/* Time Range Selector */}
          <div className="flex gap-2">
            {(['24h', '7d', '30d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`
                  px-4 py-2 rounded-lg font-medium transition-all
                  ${
                    timeRange === range
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }
                `}
              >
                Last {range === '24h' ? '24H' : range === '7d' ? '7 Days' : '30 Days'}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Key Metrics Grid */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[
            {
              label: 'Peak Viewers',
              value: analytics.peakViewerCount.toLocaleString(),
              icon: '👥',
              color: 'from-blue-600 to-blue-400',
            },
            {
              label: 'Avg Viewers',
              value: analytics.averageViewerCount.toLocaleString(),
              icon: '📊',
              color: 'from-purple-600 to-purple-400',
            },
            {
              label: 'Conversion',
              value: `${(analytics.conversionRate * 100).toFixed(1)}%`,
              icon: '📈',
              color: 'from-green-600 to-green-400',
            },
            {
              label: 'Total Revenue',
              value: `$${analytics.totalRevenue.toFixed(2)}`,
              icon: '💰',
              color: 'from-amber-600 to-amber-400',
            },
          ].map((metric) => (
            <motion.div
              key={metric.label}
              whileHover={{ scale: 1.05 }}
              className={`bg-gradient-to-br ${metric.color} rounded-lg p-6 text-white shadow-lg`}
            >
              <div className="text-4xl mb-2">{metric.icon}</div>
              <div className="text-3xl font-bold mb-1">{metric.value}</div>
              <div className="text-sm opacity-90">{metric.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Top Products */}
        {analytics.topProducts.length > 0 && (
          <motion.div
            variants={itemVariants}
            className="bg-slate-800 rounded-lg p-6 border border-slate-700"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Top Performing Products</h2>
            <div className="space-y-3">
              {analytics.topProducts.map((product, index) => (
                <motion.div
                  key={product.productId}
                  whileHover={{ x: 5 }}
                  className="bg-slate-900 rounded-lg p-4 flex items-center justify-between"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                        #{index + 1}
                      </span>
                      <div>
                        <h3 className="font-semibold text-white">{product.name}</h3>
                        <p className="text-sm text-slate-400">
                          {product.unitsSold} units sold
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">
                      ${product.revenue.toFixed(2)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Engagement Metrics */}
        <motion.div variants={itemVariants}>
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h2 className="text-2xl font-bold text-white mb-4">Engagement Summary</h2>
            <EngagementMetrics
              metrics={analytics.engagementMetrics}
              viewerCount={analytics.peakViewerCount}
              isLoading={false}
            />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
