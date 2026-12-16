import { getHalaxyApiBase } from './config.js';

let accessToken = null;

function getHalaxyCredentials() {
  const clientId = process.env.HALAXY_CLIENT_ID || process.env.client_id;
  const clientSecret = process.env.HALAXY_CLIENT_SECRET || process.env.client_secret;

  if (!clientId || !clientSecret) {
    throw new Error(
      'Missing Halaxy credentials. Set HALAXY_CLIENT_ID and HALAXY_CLIENT_SECRET.',
    );
  }

  return { clientId, clientSecret };
}

export async function getAccessToken(forceRefresh = false) {
  if (accessToken && !forceRefresh) {
    return accessToken;
  }

  const { clientId, clientSecret } = getHalaxyCredentials();
  const apiBase = getHalaxyApiBase();

  const response = await fetch(`${apiBase}/oauth/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  const data = await response.json();
  if (!response.ok || !data.access_token) {
    throw new Error(
      data.error_description || data.message || 'Failed to obtain Halaxy access token',
    );
  }

  accessToken = data.access_token;
  return accessToken;
}

export function clearAccessTokenCache() {
  accessToken = null;
}