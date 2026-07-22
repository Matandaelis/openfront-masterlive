/**
 * OpenFront Sales Channel Adapters (Tier 1 & Tier 2)
 */

export const salesChannelAdapters = {
  federated: () => import("./federated"),
  amazon: () => import("./amazon"),
  ebay: () => import("./ebay"),
  walmart: () => import("./walmart"),
  etsy: () => import("./etsy"),
};
