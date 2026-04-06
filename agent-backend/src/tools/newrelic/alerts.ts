import { nerdGraph } from '../../proxy';
import { config } from '../../../utils/config';

export interface AlertPolicy {
  id: string;
  name: string;
  incidentPreference: string;
}

export interface AlertCondition {
  id: string;
  name: string;
  enabled: boolean;
  policyId: string;
}

export interface AlertQueryOptions {
  policyName?: string;
  limit?: number;
}

export async function getAlertPolicies(options: AlertQueryOptions = {}): Promise<AlertPolicy[]> {
  const { policyName, limit = 10 } = options;

  const query = `
    query GetAlertPolicies($accountId: Int!) {
      actor {
        account(id: $accountId) {
          alerts {
            policiesSearch(
              searchCriteria: {
                ${policyName ? `name: "${policyName}"` : ''}
              }
            ) {
              policies {
                id
                name
                incidentPreference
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

  const res = await nerdGraph<any>(query, variables);

  const raw = res?.actor?.account?.alerts?.policiesSearch?.policies ?? [];

  const policies: AlertPolicy[] = raw.map((p: any) => ({
    id: p.id,
    name: p.name,
    incidentPreference: p.incidentPreference,
  }));

  return policies.slice(0, limit);
}

export async function getAlertConditions(policyId: string): Promise<AlertCondition[]> {
  const query = `
    query GetAlertConditions($accountId: Int!) {
      actor {
        account(id: $accountId) {
          alerts {
            nrqlConditionsSearch(
              searchCriteria: {
                policyId: "${policyId}"
              }
            ) {
              nrqlConditions {
                id
                name
                enabled
                policyId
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

  const res = await nerdGraph<any>(query, variables);

  const raw = res?.actor?.account?.alerts?.nrqlConditionsSearch?.nrqlConditions ?? [];

  return raw.map((c: any) => ({
    id: c.id,
    name: c.name,
    enabled: c.enabled,
    policyId: c.policyId,
  }));
}