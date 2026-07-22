/**
 * GraphQL client for storefront
 * Uses dynamic endpoint resolution
 */

import { GraphQLClient, RequestDocument, Variables } from 'graphql-request';
import { getGraphQLEndpoint } from './getBaseUrl';

class OpenfrontClient {
  private async getClient(): Promise<GraphQLClient> {
    const endpoint = await getGraphQLEndpoint();
    return new GraphQLClient(endpoint, {
      credentials: 'include',
    });
  }

  async request<T = any, V extends Variables = Variables>(
    document: RequestDocument,
    variables?: V,
    requestHeaders?: HeadersInit
  ): Promise<T> {
    const client = await this.getClient();
    return await client.request(document, variables, requestHeaders);
  }
}

export const openfrontClient = new OpenfrontClient();
