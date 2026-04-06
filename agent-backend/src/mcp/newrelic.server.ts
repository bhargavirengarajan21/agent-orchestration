import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerNewRelicTools } from '../tools/newrelic/index';

const newRelicMcpServer = new McpServer({
  name: 'newrelic-mcp-server',
  version: '1.0.0',
});

registerNewRelicTools(newRelicMcpServer);

export { newRelicMcpServer };