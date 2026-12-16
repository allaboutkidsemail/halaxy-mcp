/** MCP tool content envelope (matches aak-dashboard-mcp). */

export function formatToolResult(result) {
  const status = typeof result?.status === 'number' ? result.status : 200;
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
    ...(status >= 400 ? { isError: true } : {}),
  };
}