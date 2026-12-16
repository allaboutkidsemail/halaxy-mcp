/** Reserved for future Halaxy user passthrough (mirrors aak-dashboard-mcp HTTP headers). */

export function extractBearerToken(headerValue) {
  if (!headerValue || typeof headerValue !== 'string') {
    return null;
  }
  const value = headerValue.trim();
  if (value.startsWith('Bearer ')) {
    return value.slice('Bearer '.length).trim() || null;
  }
  return value || null;
}

export function buildRequestContext(req) {
  const userDashboardToken = extractBearerToken(req.headers['x-dashboard-authorization']);
  if (!userDashboardToken) {
    return {};
  }
  return { userDashboardToken };
}