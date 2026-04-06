import express, { Request, Response } from 'express';
import cors from 'cors';
import { getIncidents } from './tools/newrelic/incidents';
import { getAlertPolicies } from './tools/newrelic/alerts';
import { getErrors } from './tools/newrelic/errors';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { newRelicMcpServer } from './mcp/newrelic.server';
import * as dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ── NewRelic MCP endpoint ────────────────────────────────────────
app.post('/mcp/newrelic', async (req: Request, res: Response) => {
  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    res.on('close', () => {
      transport.close();
    });

    await newRelicMcpServer.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err: any) {
    console.error('MCP error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── Health check ─────────────────────────────────────────────────
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    mcpServers: ['/mcp/newrelic'],
  });
});

app.use((req, res, next) => {
  res.setHeader('ngrok-skip-browser-warning', 'true');
  next();
});

// ── Ask endpoint ─────────────────────────────────────────────────
app.post('/ask', async (req: Request, res: Response) => {
  const { query } = req.body;

  if (!query) {
    res.status(400).json({ error: 'query is required' });
    return;
  }

  try {
    const { runAgent } = await import('./agent');
    const response = await runAgent(query);
    res.json({ success: true, data: response });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});


app.get('/incidents', async (req: Request, res: Response) => {
  try {
    const { priority, state, limit } = req.query;
    const data = await getIncidents({
      priority: priority as any,
      state: state as any,
      limit: limit ? parseInt(limit as string) : 10,
    });
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/alerts', async (req: Request, res: Response) => {
  try {
    const { policyName, limit } = req.query;
    const data = await getAlertPolicies({
      policyName: policyName as string,
      limit: limit ? parseInt(limit as string) : 10,
    });
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/errors', async (req: Request, res: Response) => {
  try {
    const { entityName, since, limit } = req.query;
    const data = await getErrors({
      entityName: entityName as string,
      since: since as string,
      limit: limit ? parseInt(limit as string) : 10,
    });
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Agent backend running on http://localhost:${PORT}`);
  console.log(`NewRelic MCP server at http://localhost:${PORT}/mcp/newrelic`);
});