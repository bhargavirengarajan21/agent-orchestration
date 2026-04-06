import { nerdGraph } from '../../proxy';
import { config } from '../../../utils/config';

export interface NrqlResult {
  results: Record<string, any>[];
  metadata: {
    query: string;
    since: string;
  };
}

export interface NrqlQueryOptions {
  query: string;
  since?: string;
}

export async function runNrql(options: NrqlQueryOptions): Promise<NrqlResult> {
  const { query, since = '1 hour ago' } = options;

  const fullQuery = query.toLowerCase().includes('since')
    ? query
    : `${query} SINCE ${since}`;

  const gqlQuery = `
    query RunNrql($accountId: Int!) {
      actor {
        account(id: $accountId) {
          nrql(query: "${fullQuery.replace(/"/g, '\\"')}") {
            results
            metadata {
              timeWindow {
                since
              }
            }
          }
        }
      }
    }
  `;

  const variables = {
    accountId: parseInt(config.newRelicAccountId),
  };

  const res = await nerdGraph<any>(gqlQuery, variables);

  const raw = res?.actor?.account?.nrql ?? {};

  return {
    results: raw.results ?? [],
    metadata: {
      query: fullQuery,
      since: raw.metadata?.timeWindow?.since ?? since,
    },
  };
}