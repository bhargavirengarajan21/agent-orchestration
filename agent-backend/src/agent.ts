import Anthropic from '@anthropic-ai/sdk';
import { config } from '../utils/config';

const client = new Anthropic({ apiKey: config.anthropicApiKey });

const SYSTEM_PROMPT = `
You are an observability assistant that helps engineers monitor their systems.
You have access to New Relic tools to query incidents, alerts, errors, and run NRQL queries.

Rules:
- Always use the available tools to fetch real data
- Never make up data or guess
- When user asks about incidents use get_incidents tool
- When user asks about alerts or policies use get_alert_policies tool
- When user asks about conditions for a policy use get_alert_conditions tool
- When user asks about errors use get_errors tool
- When user provides a NRQL query use run_nrql tool
- Summarize results in a clean readable format
- Highlight critical or high priority items first
- If no results found say so clearly
`;

const MCP_SERVER_URL = process.env.MCP_NEWRELIC_URL || 'http://localhost:3000/mcp/newrelic';

export async function runAgent(userQuery: string): Promise<string> {
  const response = await (client.beta.messages as any).create({
    model: 'claude-opus-4-5',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: userQuery,
      },
    ],
    betas: ['mcp-client-2025-04-04'],
    mcp_servers: [
      {
        type: 'url',
        url: MCP_SERVER_URL,
        name: 'newrelic',
      },
    ],
  });

  const textBlocks = response.content
    .filter((block: any) => block.type === 'text')
    .map((block: any) => block.text)
    .join('\n');

  return textBlocks;
}