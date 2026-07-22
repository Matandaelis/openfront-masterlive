/**
 * Amazon Sales Channel Adapter for OpenFront
 */

export interface SalesChannelProductPayload {
  title: string;
  description?: string;
  sku: string;
  price: number;
  quantity: number;
  images?: string[];
  metadata?: Record<string, any>;
}

export async function createListingFunction({
  product,
  credentials,
}: {
  product: SalesChannelProductPayload;
  credentials: Record<string, any>;
}) {
  // Transform OpenFront product to Amazon Marketplace listing format
  const amazonPayload = {
    SellerSKU: product.sku,
    Title: product.title,
    Description: product.description || "",
    Price: (product.price / 100).toFixed(2),
    Quantity: product.quantity,
    ImageUrls: product.images || [],
    SellerId: credentials.sellerId || "demo-seller",
    MarketplaceId: credentials.marketplaceId || "ATVPDKIKX0DER",
  };

  return {
    success: true,
    externalId: `AMZN-${product.sku}`,
    externalUrl: `https://amazon.com/dp/B000${product.sku}`,
    status: "active",
    payload: amazonPayload,
  };
}

export async function syncOrdersFunction({
  credentials,
}: {
  credentials: Record<string, any>;
}) {
  return {
    success: true,
    ordersSynced: 0,
    timestamp: new Date().toISOString(),
  };
}

export async function updateInventoryFunction({
  sku,
  quantity,
  credentials,
}: {
  sku: string;
  quantity: number;
  credentials: Record<string, any>;
}) {
  return {
    success: true,
    sku,
    updatedQuantity: quantity,
  };
}
