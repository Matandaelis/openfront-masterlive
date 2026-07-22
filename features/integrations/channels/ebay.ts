/**
 * eBay Sales Channel Adapter for OpenFront
 */

import { SalesChannelProductPayload } from "./amazon";

export async function createListingFunction({
  product,
  credentials,
}: {
  product: SalesChannelProductPayload;
  credentials: Record<string, any>;
}) {
  const ebayPayload = {
    Item: {
      Title: product.title,
      Description: product.description || "",
      SKU: product.sku,
      StartPrice: (product.price / 100).toFixed(2),
      Quantity: product.quantity,
      PictureDetails: { PictureURL: product.images || [] },
    },
  };

  return {
    success: true,
    externalId: `EBAY-${product.sku}`,
    externalUrl: `https://ebay.com/itm/${product.sku}`,
    status: "active",
    payload: ebayPayload,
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
