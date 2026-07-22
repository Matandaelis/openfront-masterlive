'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';

interface Product {
  id: string;
  title: string;
  handle?: string;
  description?: string;
  price?: number;
  image?: string;
  variants?: Array<{
    id: string;
    title: string;
    prices?: Array<{ amount: number }>;
  }>;
}

interface ProductShowcaseProps {
  productIds?: string[];
  onAddToCart?: (productId: string, variantId?: string) => void;
  isHost?: boolean;
  onProductChange?: (productId: string) => void;
}

export function ProductShowcase({
  productIds = [],
  onAddToCart,
  isHost = false,
  onProductChange,
}: ProductShowcaseProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [currentProductIndex, setCurrentProductIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch products by IDs
  useEffect(() => {
    if (productIds.length === 0) {
      setProducts([]);
      return;
    }

    const fetchProducts = async () => {
      setLoading(true);
      try {
        // This would fetch from your product API
        // For now, we'll use mock data structure
        const mockProducts: Product[] = productIds.map((id, idx) => ({
          id,
          title: `Product ${idx + 1}`,
          handle: `product-${idx + 1}`,
          description: `High-quality product available for $${(99 + idx * 10).toFixed(2)}`,
          price: 99 + idx * 10,
          image: `/placeholder-product.jpg`,
          variants: [
            {
              id: `${id}-1`,
              title: 'Default',
              prices: [{ amount: 99 + idx * 10 }],
            },
          ],
        }));
        setProducts(mockProducts);
        setError(null);
      } catch (err) {
        console.error('[v0] Failed to fetch products:', err);
        setError('Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [productIds]);

  const handleNextProduct = () => {
    const nextIndex = (currentProductIndex + 1) % products.length;
    setCurrentProductIndex(nextIndex);
    if (onProductChange && products[nextIndex]) {
      onProductChange(products[nextIndex].id);
    }
  };

  const handlePreviousProduct = () => {
    const prevIndex = (currentProductIndex - 1 + products.length) % products.length;
    setCurrentProductIndex(prevIndex);
    if (onProductChange && products[prevIndex]) {
      onProductChange(products[prevIndex].id);
    }
  };

  if (loading) {
    return (
      <div className="bg-background border border-border rounded-lg p-4 flex items-center justify-center min-h-[300px]">
        <p className="text-muted-foreground">Loading products...</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="bg-background border border-border rounded-lg p-4 flex items-center justify-center min-h-[300px]">
        <p className="text-muted-foreground">No products available</p>
      </div>
    );
  }

  const currentProduct = products[currentProductIndex];

  return (
    <div className="bg-background border border-border rounded-lg overflow-hidden">
      {/* Product Image */}
      <div className="bg-muted aspect-square relative overflow-hidden">
        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
          <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-foreground text-lg">{currentProduct.title}</h3>
          {currentProduct.price && (
            <p className="text-2xl font-bold text-primary mt-1">
              ${currentProduct.price.toFixed(2)}
            </p>
          )}
        </div>

        {currentProduct.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {currentProduct.description}
          </p>
        )}

        {/* Navigation Controls */}
        {isHost && products.length > 1 && (
          <div className="flex gap-2 pt-2">
            <button
              onClick={handlePreviousProduct}
              className="flex-1 px-3 py-2 border border-border rounded hover:bg-muted text-sm font-medium transition-colors"
            >
              Previous
            </button>
            <button
              onClick={handleNextProduct}
              className="flex-1 px-3 py-2 border border-border rounded hover:bg-muted text-sm font-medium transition-colors"
            >
              Next
            </button>
          </div>
        )}

        {/* Add to Cart Button */}
        {!isHost && (
          <button
            onClick={() => {
              if (onAddToCart && currentProduct.variants?.[0]) {
                onAddToCart(currentProduct.id, currentProduct.variants[0].id);
              }
            }}
            className="w-full px-4 py-2 bg-primary text-primary-foreground rounded font-medium hover:bg-primary/90 transition-colors"
          >
            Add to Cart
          </button>
        )}

        {/* Product Counter */}
        {products.length > 1 && (
          <div className="text-xs text-muted-foreground text-center pt-2">
            {currentProductIndex + 1} of {products.length}
          </div>
        )}

        {error && (
          <p className="text-xs text-red-500">{error}</p>
        )}
      </div>
    </div>
  );
}
