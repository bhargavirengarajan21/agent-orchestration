import express, { Request, Response } from 'express';
import cors from 'cors';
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

app.listen(PORT, () => {
  console.log(`Agent backend running on http://localhost:${PORT}`);
  console.log(`NewRelic MCP server at http://localhost:${PORT}/mcp/newrelic`);
});