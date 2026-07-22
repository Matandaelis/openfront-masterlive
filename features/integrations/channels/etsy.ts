/**
 * Etsy Sales Channel Adapter for OpenFront
 */

import { SalesChannelProductPayload } from "./amazon";

export async function createListingFunction({
  product,
  credentials,
}: {
  product: SalesChannelProductPayload;
  credentials: Record<string, any>;
}) {
  return {
    success: true,
    externalId: `ETSY-${product.sku}`,
    externalUrl: `https://etsy.com/listing/${product.sku}`,
    status: "active",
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
}: {
  sku: string;
  quantity: number;
}) {
  return {
    success: true,
    sku,
    updatedQuantity: quantity,
  };
}
