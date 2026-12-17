import {
  applyPractitionerScope,
  buildClinicalPractitionerBundle,
  buildClinicalPractitionerRoleBundle,
  isAllowedPractitionerId,
  isPractitionerScopedTool,
} from '../practitioner-scope.js';
import { getHalaxyApiBase } from './config.js';
import { toToolResult } from './fhir-result.js';
import { clearAccessTokenCache, getAccessToken } from './halaxy-auth.js';
import { ENDPOINTS } from './tools/definitions.js';

export async function executeHalaxyTool(name, args = {}, _requestContext = {}) {
  const apiBase = getHalaxyApiBase();
  const token = await getAccessToken();

  async function fetchHalaxyJson(path, queryParams = {}, retry = true) {
    const params = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value);
      }
    });
    const url = `${apiBase}/${path}${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    const data = await response.json();
    if (retry && data.resourceType === 'OperationOutcome' && data.issue?.[0]?.code === 'expired') {
      clearAccessTokenCache();
      const newToken = await getAccessToken(true);
      const retryResponse = await fetch(url, {
        headers: {
          Authorization: `Bearer ${newToken}`,
          'Content-Type': 'application/json',
        },
      });
      return retryResponse.json();
    }
    return data;
  }

  if (name === 'list_practitioners') {
    const data = await buildClinicalPractitionerBundle(fetchHalaxyJson);
    return toToolResult(data);
  }

  if (name === 'list_practitioner_roles') {
    const data = await buildClinicalPractitionerRoleBundle(fetchHalaxyJson);
    return toToolResult(data);
  }

  if (name === 'list_locations') {
    const params = {};
    Object.entries(args).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params[key] = value;
      }
    });

    let locationData = await fetchHalaxyJson('Location/', params);
    const hasLocations = locationData.resourceType === 'Bundle'
      && Array.isArray(locationData.entry)
      && locationData.entry.length > 0;

    if (!hasLocations) {
      const orgData = await fetchHalaxyJson('Organization/', params);
      const entries = (orgData.entry || []).map((item) => ({
        resource: {
          resourceType: 'Location',
          id: item.resource?.id,
          name: item.resource?.name,
          status: item.resource?.active === false ? 'inactive' : 'active',
          _clinicSource: 'Organization',
        },
      }));
      locationData = {
        resourceType: 'Bundle',
        type: 'searchset',
        total: orgData.total ?? entries.length,
        note: 'Location/ unavailable; returning Organization resources as clinic locations.',
        entry: entries,
      };
    }

    return toToolResult(locationData);
  }

  if (name === 'get_practitioner' && args.id && !isAllowedPractitionerId(args.id)) {
    const data = {
      resourceType: 'OperationOutcome',
      issue: [{
        severity: 'error',
        code: 'forbidden',
        diagnostics: `Practitioner ${args.id} is outside the clinical staff allowlist.`,
      }],
    };
    return toToolResult(data, 403);
  }

  if (name === 'list_appointments' && args.practitioner && !isAllowedPractitionerId(args.practitioner)) {
    const data = {
      resourceType: 'OperationOutcome',
      issue: [{
        severity: 'error',
        code: 'forbidden',
        diagnostics: `Practitioner ${args.practitioner} is outside the clinical staff allowlist.`,
      }],
    };
    return toToolResult(data, 403);
  }

  if (name === 'create_patient') {
    const response = await fetch(`${apiBase}/Patient`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/fhir+json',
      },
      body: JSON.stringify(args.patient),
    });
    const data = await response.json();
    return toToolResult(data, response.status);
  }

  if (name === 'replace_patient') {
    const response = await fetch(`${apiBase}/Patient/${args.id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/fhir+json',
      },
      body: JSON.stringify(args.patient),
    });
    const data = await response.json();
    return toToolResult(data, response.status);
  }

  if (name === 'create_appointment') {
    const response = await fetch(`${apiBase}/Appointment/$book`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/fhir+json',
      },
      body: JSON.stringify(args.appointment),
    });
    const text = await response.text();
    try {
      const data = JSON.parse(text);
      return toToolResult(data, response.status);
    } catch {
      return { status: response.status || 500, body: text.slice(0, 500) };
    }
  }

  const endpointResolver = ENDPOINTS[name];
  if (!endpointResolver) {
    throw new Error(`Unknown tool: ${name}`);
  }

  let url = `${apiBase}/${endpointResolver(args)}`;
  let method = 'GET';
  let body = null;
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  if (name === 'update_patient') {
    method = 'PATCH';
    body = JSON.stringify(args.patient);
    headers['Content-Type'] = 'application/fhir+json';
  } else if (name.startsWith('list_') || name === 'export_patient_ids') {
    const params = new URLSearchParams();
    Object.entries(args).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value);
      }
    });
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
  }

  const response = await fetch(url, { method, headers, body });
  const data = await response.json();

  if (data.resourceType === 'OperationOutcome' && data.issue?.[0]?.code === 'expired') {
    clearAccessTokenCache();
    const newToken = await getAccessToken(true);
    headers.Authorization = `Bearer ${newToken}`;
    const retryResponse = await fetch(url, { method, headers, body });
    const retryData = await retryResponse.json();
    const scopedRetry = isPractitionerScopedTool(name)
      ? await applyPractitionerScope(name, retryData, fetchHalaxyJson)
      : retryData;
    return toToolResult(scopedRetry, retryResponse.status);
  }

  const scopedData = isPractitionerScopedTool(name)
    ? await applyPractitionerScope(name, data, fetchHalaxyJson)
    : data;

  return toToolResult(scopedData, response.status);
}