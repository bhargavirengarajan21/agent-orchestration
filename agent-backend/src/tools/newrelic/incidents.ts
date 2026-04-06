import { nerdGraph } from '../../proxy';
import { config } from '../../../utils/config';

export interface Incident {
  id: string;
  title: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  state: 'ACTIVATED' | 'CLOSED';
  createdAt: string;
  entityNames: string[];
}

export interface IncidentQueryOptions {
  priority?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  state?: 'ACTIVATED' | 'CLOSED';
  limit?: number;
}

export async function getIncidents(options: IncidentQueryOptions = {}): Promise<Incident[]> {
  const { priority, state = 'ACTIVATED', limit = 10 } = options;

  const query = `
    query GetIncidents($accountId: Int!) {
      actor {
        account(id: $accountId) {
          aiIssues {
            incidents {
              incidents {
                incidentId
                title
                priority
                state
                createdAt
                entityNames
              }
            }
          }
        }
      }
    }
  `;

  const variables = {
    accountId: parseInt(config.accountId),
  };

  const res = await nerdGraph<any>(query, variables, {
    'nerd-graph-unsafe-experimental-opt-in': 'AiIssues',
  });

  const raw = res?.actor?.account?.aiIssues?.incidents?.incidents ?? [];

  let incidents: Incident[] = raw.map((i: any) => ({
    id: i.incidentId,
    title: i.title,
    priority: i.priority,
    state: i.state,
    createdAt: i.createdAt,
    entityNames: i.entityNames ?? [],
  }));

  if (priority) {
    incidents = incidents.filter((i) => i.priority === priority);
  }

  if (state) {
    incidents = incidents.filter((i) => i.state === state);
  }

  return incidents.slice(0, limit);
}