import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getIncidents } from './incidents';
import { getAlertPolicies, getAlertConditions } from './alerts';
import { getErrors } from './errors';
import { runNrql } from './nrql';

export function registerNewRelicTools(server: McpServer): void {

  // ── get_incidents ──────────────────────────────────────────────
  server.tool(
    'get_incidents',
    'Fetch active or closed incidents from New Relic. Filter by priority and state.',
    {
      priority: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']).optional(),
      state: z.enum(['ACTIVATED', 'CLOSED']).optional(),
      limit: z.number().optional(),
    },
    async ({ priority, state, limit }) => {
      const result = await getIncidents({ priority, state, limit });
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── get_alert_policies ─────────────────────────────────────────
  server.tool(
    'get_alert_policies',
    'Fetch alert policies from New Relic. Optionally filter by policy name.',
    {
      policyName: z.string().optional(),
      limit: z.number().optional(),
    },
    async ({ policyName, limit }) => {
      const result = await getAlertPolicies({ policyName, limit });
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── get_alert_conditions ───────────────────────────────────────
  server.tool(
    'get_alert_conditions',
    'Fetch alert conditions for a specific alert policy by policy ID.',
    {
      policyId: z.string(),
    },
    async ({ policyId }) => {
      const result = await getAlertConditions(policyId);
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── get_errors ─────────────────────────────────────────────────
  server.tool(
    'get_errors',
    'Fetch error traces from New Relic. Filter by entity name and time range.',
    {
      entityName: z.string().optional(),
      since: z.string().optional(),
      limit: z.number().optional(),
    },
    async ({ entityName, since, limit }) => {
      const result = await getErrors({ entityName, since, limit });
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── run_nrql ───────────────────────────────────────────────────
  server.tool(
    'run_nrql',
    'Run any raw NRQL query against New Relic.',
    {
      query: z.string(),
      since: z.string().optional(),
    },
    async ({ query, since }) => {
      const result = await runNrql({ query, since });
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    }
  );
}