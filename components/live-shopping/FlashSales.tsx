'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { StreamFlashSale } from '@/types/live-shopping';

interface FlashSalesProps {
  sales: StreamFlashSale[];
  onSaleClick?: (sale: StreamFlashSale) => void;
}

export function FlashSales({ sales, onSaleClick }: FlashSalesProps) {
  const [timeLeft, setTimeLeft] = useState<Record<string, string>>({});
  const [selectedSale, setSelectedSale] = useState<StreamFlashSale | null>(null);

  useEffect(() => {
    const updateTimers = () => {
      const newTimeLeft: Record<string, string> = {};

      sales.forEach((sale) => {
        const now = new Date();
        const end = new Date(sale.endsAt);
        const diff = end.getTime() - now.getTime();

        if (diff <= 0) {
          newTimeLeft[sale.id] = 'Ended';
        } else {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diff % (1000 * 60)) / 1000);
          newTimeLeft[sale.id] = `${hours}h ${minutes}m ${seconds}s`;
        }
      });

      setTimeLeft(newTimeLeft);
    };

    updateTimers();
    const interval = setInterval(updateTimers, 1000);

    return () => clearInterval(interval);
  }, [sales]);

  const activeSales = sales.filter(
    (s) =>
      s.isActive &&
      new Date(s.startsAt) <= new Date() &&
      new Date(s.endsAt) > new Date()
  );

  if (activeSales.length === 0) {
    return null;
  }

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
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  };

  const calculateDiscount = (original: number, sale: number) => {
    return Math.round(((original - sale) / original) * 100);
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-3"
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl">⚡</span>
        <h3 className="text-lg font-bold text-white">Flash Sales</h3>
      </div>

      {activeSales.map((sale) => {
        const discount = calculateDiscount(sale.originalPrice, sale.salePrice);
        const soldPercentage = (sale.quantitySold / sale.quantity) * 100;
        const isLimited = soldPercentage >= 80;

        return (
          <motion.div
            key={sale.id}
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            onClick={() => {
              setSelectedSale(sale);
              onSaleClick?.(sale);
            }}
            className="bg-gradient-to-r from-red-900 to-orange-900 border-2 border-red-500 rounded-lg p-3 cursor-pointer transition-all hover:border-red-400"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="font-bold text-white truncate">
                  {sale.id.substring(0, 15)}...
                </h4>
                <p className="text-sm text-red-200">Product #{sale.productId}</p>
              </div>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="bg-red-600 text-white px-2 py-1 rounded font-bold text-sm"
              >
                -{discount}%
              </motion.div>
            </div>

            {/* Price */}
            <div className="mb-2">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-white">
                  ${sale.salePrice.toFixed(2)}
                </span>
                <span className="text-sm text-red-200 line-through">
                  ${sale.originalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Stock Progress */}
            <div className="mb-2">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-red-200">
                  {sale.quantity - sale.quantitySold} left
                </span>
                <span className={`text-xs font-bold ${isLimited ? 'text-amber-300' : 'text-green-300'}`}>
                  {isLimited ? 'Limited!' : 'In stock'}
                </span>
              </div>
              <div className="w-full bg-red-950 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${soldPercentage}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full bg-gradient-to-r from-yellow-400 to-red-600"
                />
              </div>
            </div>

            {/* Timer */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-red-200">Ends in:</span>
              <motion.span
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="font-mono font-bold text-red-300 bg-red-950 px-2 py-1 rounded"
              >
                {timeLeft[sale.id] || 'Loading...'}
              </motion.span>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
