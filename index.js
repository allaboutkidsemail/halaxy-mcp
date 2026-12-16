#!/usr/bin/env node

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createMcpServer } from './mcp-server.js';
import { buildRequestContext } from './lib/request-context.js';

const PORT = Number(process.env.PORT || 8080);
const MCP_API_KEY = process.env.MCP_API_KEY;

function methodNotAllowed(res) {
  res.status(405).json({
    jsonrpc: '2.0',
    error: {
      code: -32000,
      message: 'Method not allowed.',
    },
    id: null,
  });
}

function unauthorized(res) {
  res.status(401).json({
    jsonrpc: '2.0',
    error: {
      code: -32001,
      message: 'Unauthorized',
    },
    id: null,
  });
}

function requireMcpAuth(req, res, next) {
  if (!MCP_API_KEY) {
    console.warn('MCP_API_KEY is not set; /mcp is accessible without authentication');
    return next();
  }

  const authHeader = req.headers.authorization;
  if (authHeader === `Bearer ${MCP_API_KEY}`) {
    return next();
  }

  return unauthorized(res);
}

async function handleMcpRequest(req, res) {
  const requestContext = buildRequestContext(req);
  const server = createMcpServer(requestContext);

  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);

    res.on('close', () => {
      transport.close();
      server.close();
    });
  } catch (error) {
    console.error('Error handling MCP request:', error);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: '2.0',
        error: {
          code: -32603,
          message: 'Internal server error',
        },
        id: null,
      });
    }
  }
}

const app = express();

app.use(cors({
  origin: '*',
  exposedHeaders: ['Mcp-Session-Id'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Dashboard-Authorization'],
}));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'halaxy-mcp' });
});

app.use('/mcp', requireMcpAuth);
app.post('/mcp', express.json(), handleMcpRequest);
app.get('/mcp', (_req, res) => methodNotAllowed(res));
app.delete('/mcp', (_req, res) => methodNotAllowed(res));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Halaxy MCP HTTP server listening on port ${PORT}`);
  console.log(`Health: http://0.0.0.0:${PORT}/health`);
  console.log(`MCP endpoint: http://0.0.0.0:${PORT}/mcp`);
});

process.on('SIGINT', () => {
  console.log('Shutting down...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Shutting down...');
  process.exit(0);
});
