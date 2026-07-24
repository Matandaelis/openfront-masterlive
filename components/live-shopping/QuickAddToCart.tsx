'use client';

import { useState } from 'react';
import { Product, ProductVariant } from '@/types/domain';

interface QuickAddToCartProps {
  product: Product;
  variant?: ProductVariant;
  onAddSuccess?: (cartId: string) => void;
  onAddError?: (error: string) => void;
  promoCode?: string;
  showCheckoutModal?: boolean;
}

export function QuickAddToCart({
  product,
  variant,
  onAddSuccess,
  onAddError,
  promoCode,
  showCheckoutModal = false,
}: QuickAddToCartProps) {
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickCheckout, setShowQuickCheckout] = useState(showCheckoutModal);

  const handleAddToCart = async () => {
    if (quantity < 1) return;

    try {
      setIsLoading(true);
      const res = await fetch('/api/cart/add-from-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          variantId: variant?.id || null,
          quantity,
          promoCode,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to add to cart');
      }

      const data = await res.json();
      onAddSuccess?.(data.cartId);
      
      // Show success toast or animation
      setQuantity(1);
      
      // Optionally show checkout modal
      if (showCheckoutModal) {
        setShowQuickCheckout(true);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add to cart';
      onAddError?.(message);
    } finally {
      setIsLoading(false);
    }
  };

  const displayPrice = variant?.prices?.[0]?.amount || product.prices?.[0]?.amount || 0;
  const priceInDollars = (displayPrice / 100).toFixed(2);

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg p-4 border border-slate-700">
      {/* Product Info */}
      <div className="mb-4">
        <h3 className="font-bold text-white mb-1">{product.title}</h3>
        <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
          ${priceInDollars}
        </p>
      </div>

      {/* Quantity Selector */}
      <div className="flex items-center gap-3 mb-4">
        <label className="text-sm text-slate-300">Qty:</label>
        <div className="flex items-center border border-slate-600 rounded-lg">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={isLoading}
            className="px-3 py-1 hover:bg-slate-700 disabled:opacity-50"
          >
            −
          </button>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            min="1"
            className="w-12 text-center bg-slate-800 border-l border-r border-slate-600 py-1"
          />
          <button
            onClick={() => setQuantity(quantity + 1)}
            disabled={isLoading}
            className="px-3 py-1 hover:bg-slate-700 disabled:opacity-50"
          >
            +
          </button>
        </div>
      </div>

      {/* Promo Code Display */}
      {promoCode && (
        <div className="mb-3 p-2 bg-green-900 bg-opacity-30 border border-green-600 rounded text-sm text-green-400">
          Promo: {promoCode} applied
        </div>
      )}

      {/* Add to Cart Button */}
      <button
        onClick={handleAddToCart}
        disabled={isLoading || quantity < 1}
        className={`
          w-full py-2 rounded-lg font-semibold transition-all duration-200
          ${
            isLoading
              ? 'bg-slate-700 text-slate-300'
              : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl'
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        {isLoading ? 'Adding...' : 'Add to Cart'}
      </button>

      {/* Quick Checkout Note */}
      {showCheckoutModal && (
        <p className="text-xs text-slate-400 text-center mt-2">
          Complete checkout in the side panel
        </p>
      )}
    </div>
  );
}
