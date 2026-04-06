import { nerdGraph } from '../../proxy';
import { config } from '../../../utils/config';

export interface ErrorTrace {
  id: string;
  message: string;
  errorClass: string;
  entityName: string;
  timestamp: string;
  count: number;
}

export interface ErrorQueryOptions {
  entityName?: string;
  since?: string;
  limit?: number;
}

export async function getErrors(options: ErrorQueryOptions = {}): Promise<ErrorTrace[]> {
  const { entityName, since = '1 hour ago', limit = 10 } = options;

  const entityFilter = entityName
    ? `AND entityName = '${entityName}'`
    : '';

  const query = `
    query GetErrors($accountId: Int!) {
      actor {
        account(id: $accountId) {
          nrql(
            query: "SELECT count(*), latest(errorMessage) AS message, latest(errorClass) AS errorClass, latest(entityName) AS entityName FROM TransactionError WHERE true ${entityFilter} SINCE ${since} FACET error.class, entityName LIMIT ${limit}"
          ) {
            results
          }
        }
      }
    }
  `;

  const variables = {
    accountId: parseInt(config.newRelicAccountId),
  };

  const res = await nerdGraph<any>(query, variables);

  const raw = res?.actor?.account?.nrql?.results ?? [];

  return raw.map((e: any, index: number) => ({
    id: `err-${index}`,
    message: e.message ?? 'Unknown error',
    errorClass: e.errorClass ?? 'Unknown',
    entityName: e.entityName ?? 'Unknown',
    timestamp: new Date().toISOString(),
    count: e['count'] ?? 0,
  }));
}