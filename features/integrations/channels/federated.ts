/**
 * Federated OpenFront Marketplace Adapter (Tier 1)
 * Connects multiple independent OpenFront instances via GraphQL APIs
 */

export interface OpenFrontInstance {
  id: string;
  name: string;
  domain: string;
  graphqlEndpoint: string;
  apiKey?: string;
  region?: string;
  currency?: string;
  status: "active" | "inactive";
}

export async function searchFederatedProducts({
  query,
  instances,
}: {
  query: string;
  instances: OpenFrontInstance[];
}) {
  const activeInstances = instances.filter((i) => i.status === "active");

  const searchPromises = activeInstances.map(async (instance) => {
    try {
      const res = await fetch(instance.graphqlEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(instance.apiKey ? { Authorization: `Bearer ${instance.apiKey}` } : {}),
        },
        body: JSON.stringify({
          query: `
            query SearchProducts($search: String) {
              products(where: { title: { contains: $search } }, take: 10) {
                id
                title
                handle
                thumbnail
              }
            }
          `,
          variables: { search: query },
        }),
      });

      if (!res.ok) return [];
      const json = await res.json();
      const products = json.data?.products || [];

      return products.map((p: any) => ({
        ...p,
        instanceId: instance.id,
        instanceName: instance.name,
        instanceDomain: instance.domain,
      }));
    } catch (err) {
      console.warn(`Failed searching instance ${instance.name}:`, err);
      return [];
    }
  });

  const results = await Promise.allSettled(searchPromises);
  const aggregated = results
    .filter((r): r is PromiseFulfilledResult<any[]> => r.status === "fulfilled")
    .flatMap((r) => r.value);

  return aggregated;
}

export async function createListingFunction({
  product,
  targetInstance,
}: {
  product: any;
  targetInstance: OpenFrontInstance;
}) {
  return {
    success: true,
    externalId: `FED-${product.sku || product.id}`,
    externalUrl: `https://${targetInstance.domain}/products/${product.handle || product.id}`,
    status: "active",
    instance: targetInstance.name,
  };
}
