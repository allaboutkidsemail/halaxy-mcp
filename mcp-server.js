import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { MCP_SCOPE_INSTRUCTIONS } from './clinical-practitioners.js';
import { executeHalaxyTool } from './lib/halaxy-api.js';
import {
  MCP_SERVER_NAME,
  MCP_SERVER_VERSION,
  SERVER_INSTRUCTIONS,
} from './lib/config.js';
import {
  executeReportingGuideTool,
  getReportingGuideToolDefinition,
  listMcpResources,
  readMcpResource,
  REPORTING_GUIDE_TOOL_NAME,
} from './lib/resources/index.js';
import { formatToolResult } from './lib/tool-result.js';
import { TOOLS } from './lib/tools/definitions.js';

async function handleToolCall(name, args = {}, requestContext = {}) {
  if (name === REPORTING_GUIDE_TOOL_NAME) {
    return formatToolResult({ status: 200, body: executeReportingGuideTool(args) });
  }

  const result = await executeHalaxyTool(name, args, requestContext);
  return formatToolResult(result);
}

function listMcpTools() {
  return [...TOOLS, getReportingGuideToolDefinition()];
}

export function createMcpServer(requestContext = {}) {
  const scopeNote = `${SERVER_INSTRUCTIONS}\n\n${MCP_SCOPE_INSTRUCTIONS}`;

  const server = new Server(
    {
      name: MCP_SERVER_NAME,
      version: MCP_SERVER_VERSION,
    },
    {
      capabilities: {
        tools: {},
        resources: {},
      },
      instructions: scopeNote,
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: listMcpTools(),
  }));

  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: listMcpResources(),
  }));

  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const { uri } = request.params;
    try {
      const resource = readMcpResource(uri);
      return {
        contents: [
          {
            uri: resource.uri,
            mimeType: resource.mimeType,
            text: resource.text,
          },
        ],
      };
    } catch (error) {
      throw new Error(error.message || `Failed to read resource: ${uri}`);
    }
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      return await handleToolCall(name, args, requestContext);
    } catch (error) {
      return formatToolResult({ status: 500, body: error.message });
    }
  });

  return server;
}