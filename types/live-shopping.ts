export interface LiveStreamComment {
  id: string;
  liveStreamId: string;
  userId: string | null;
  content: string;
  likeCount: number;
  createdAt: Date;
  user?: {
    id: string;
    name: string;
    email?: string;
  };
}

export interface LiveStreamReaction {
  id: string;
  liveStreamId: string;
  userId: string | null;
  type: 'like' | 'heart' | 'wow' | 'fire' | 'laugh';
  createdAt: Date;
}

export interface LiveStreamFollower {
  id: string;
  followerId: string;
  hostId: string;
  createdAt: Date;
}

export interface LiveStreamPromotion {
  id: string;
  liveStreamId: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxUses: number;
  currentUses: number;
  isActive: boolean;
  startsAt: Date;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface LiveStreamEngagementMetrics {
  totalComments: number;
  totalReactions: number;
  reactionBreakdown: Record<string, number>;
  topComments: LiveStreamComment[];
  followerCount: number;
}

export interface LiveStreamCheckout {
  productId: string;
  variantId: string;
  quantity: number;
  priceOverride?: number;
  promoCode?: string;
}

export interface LiveStreamAnalytics {
  liveStreamId: string;
  peakViewerCount: number;
  averageViewerCount: number;
  totalViewerSessions: number;
  conversionRate: number;
  totalRevenue: number;
  topProducts: Array<{
    productId: string;
    name: string;
    unitsSold: number;
    revenue: number;
  }>;
  engagementMetrics: LiveStreamEngagementMetrics;
}

export interface AddToCartFromStream {
  productId: string;
  variantId: string;
  quantity: number;
  liveStreamId: string;
  promoCode?: string;
}

export interface StreamFlashSale {
  id: string;
  liveStreamId: string;
  productId: string;
  originalPrice: number;
  salePrice: number;
  quantity: number;
  quantitySold: number;
  startsAt: Date;
  endsAt: Date;
  isActive: boolean;
}
