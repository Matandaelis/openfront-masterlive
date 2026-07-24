'use client';

import { useState } from 'react';
import { LiveStreamPromotion } from '@/types/live-shopping';

interface PromotionBannerProps {
  promotions: LiveStreamPromotion[];
  onApplyCode?: (code: string) => void;
  onCopyCode?: (code: string) => void;
}

export function PromotionBanner({
  promotions,
  onApplyCode,
  onCopyCode,
}: PromotionBannerProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const activePromos = promotions.filter(
    (p) =>
      p.isActive &&
      new Date(p.startsAt) <= new Date() &&
      (!p.expiresAt || new Date(p.expiresAt) > new Date()) &&
      (p.maxUses === 0 || p.currentUses < p.maxUses)
  );

  if (activePromos.length === 0) {
    return null;
  }

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    onCopyCode?.(code);

    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-2">
      {activePromos.map((promo) => {
        const discountText =
          promo.discountType === 'percentage'
            ? `${promo.discountValue}% off`
            : `$${promo.discountValue.toFixed(2)} off`;

        const remainingUses =
          promo.maxUses === 0
            ? 'Unlimited'
            : `${promo.maxUses - promo.currentUses} left`;

        return (
          <div
            key={promo.id}
            className="bg-gradient-to-r from-amber-900 to-orange-900 border-2 border-amber-500 rounded-lg p-3 flex items-center justify-between gap-3"
          >
            <div className="flex-1">
              <div className="text-sm font-bold text-amber-100">
                {discountText}
              </div>
              <div className="text-xs text-amber-200 flex items-center gap-2">
                <code className="font-mono bg-black bg-opacity-30 px-2 py-1 rounded">
                  {promo.code}
                </code>
                <span>•</span>
                <span>{remainingUses}</span>
              </div>
            </div>

            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => handleCopy(promo.code)}
                className={`
                  px-3 py-1 rounded text-xs font-semibold transition-all
                  ${
                    copiedCode === promo.code
                      ? 'bg-green-600 text-white'
                      : 'bg-amber-600 text-white hover:bg-amber-700'
                  }
                `}
              >
                {copiedCode === promo.code ? '✓ Copied' : 'Copy'}
              </button>
              <button
                onClick={() => onApplyCode?.(promo.code)}
                className="px-3 py-1 bg-amber-700 text-white rounded text-xs font-semibold hover:bg-amber-800 transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
