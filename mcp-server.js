import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { MCP_SCOPE_INSTRUCTIONS } from './clinical-practitioners.js';
import {
  applyPractitionerScope,
  buildClinicalPractitionerBundle,
  buildClinicalPractitionerRoleBundle,
  isAllowedPractitionerId,
  isPractitionerScopedTool,
} from './practitioner-scope.js';

let accessToken = null;

const HALAXY_API_BASE = (
  process.env.HALAXY_API_BASE || 'https://au-api.halaxy.com/main'
).replace(/\/$/, '');

function getHalaxyCredentials() {
  const clientId = process.env.HALAXY_CLIENT_ID || process.env.client_id;
  const clientSecret = process.env.HALAXY_CLIENT_SECRET || process.env.client_secret;

  if (!clientId || !clientSecret) {
    throw new Error(
      'Missing Halaxy credentials. Set HALAXY_CLIENT_ID and HALAXY_CLIENT_SECRET.'
    );
  }

  return { clientId, clientSecret };
}

async function getAccessToken(forceRefresh = false) {
  if (accessToken && !forceRefresh) {
    return accessToken;
  }

  const { clientId, clientSecret } = getHalaxyCredentials();

  const response = await fetch(`${HALAXY_API_BASE}/oauth/token`, {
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
      data.error_description || data.message || 'Failed to obtain Halaxy access token'
    );
  }

  accessToken = data.access_token;
  return accessToken;
}

const TOOLS = [
  { name: 'get_patient', description: 'Get patient by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_patients', description: 'List all patients', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, status: { type: 'string' }, family: { type: 'string' }, given: { type: 'string' }, birthdate: { type: 'string' }, gender: { type: 'string' }, generalPractitioner: { type: 'string' } } } },
  { name: 'create_patient', description: 'Create a new patient', inputSchema: { type: 'object', properties: { patient: { type: 'object', description: 'FHIR Patient resource' } }, required: ['patient'] } },
  { name: 'update_patient', description: 'Update an existing patient', inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Patient ID' }, patient: { type: 'object', description: 'FHIR Patient resource with updates' } }, required: ['id', 'patient'] } },
  { name: 'get_practitioner', description: 'Get clinical staff practitioner by ID (scoped allowlist only)', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_practitioners', description: 'List active internal clinical staff only (33 practitioners; excludes admin, bookkeeper, and external EP contacts)', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, family: { type: 'string' }, given: { type: 'string' }, active: { type: 'string' } } } },
  { name: 'get_practitioner_role', description: 'Get practitioner role by ID (clinical staff only)', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_practitioner_roles', description: 'List practitioner roles for clinical staff only', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, practitioner: { type: 'string' }, organization: { type: 'string' }, active: { type: 'string' } } } },
  { name: 'get_organization', description: 'Get organization by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_organizations', description: 'List all organizations', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, name: { type: 'string' }, active: { type: 'string' }, type: { type: 'string' } } } },
  { name: 'get_appointment', description: 'Get appointment by ID (clinical staff appointments only)', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_appointments', description: 'List appointments for clinical staff only. Patient queries are not scoped.', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, date: { type: 'string' }, status: { type: 'string' }, patient: { type: 'string' }, practitioner: { type: 'string' } } } },
  { name: 'create_appointment', description: 'Create a new appointment', inputSchema: { type: 'object', properties: { appointment: { type: 'object', description: 'FHIR Appointment resource' } }, required: ['appointment'] } },
  { name: 'get_encounter', description: 'Get encounter by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_encounters', description: 'List all encounters', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, date: { type: 'string' }, status: { type: 'string' } } } },
  { name: 'get_observation', description: 'Get observation by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_observations', description: 'List all observations', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, code: { type: 'string' }, date: { type: 'string' } } } },
  { name: 'get_condition', description: 'Get condition by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_conditions', description: 'List all conditions', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, code: { type: 'string' }, category: { type: 'string' } } } },
  { name: 'get_medication', description: 'Get medication by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_medications', description: 'List all medications', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, code: { type: 'string' }, form: { type: 'string' } } } },
  { name: 'get_medication_request', description: 'Get medication request by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_medication_requests', description: 'List all medication requests', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, medication: { type: 'string' }, status: { type: 'string' } } } },
  { name: 'get_allergy_intolerance', description: 'Get allergy intolerance by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_allergy_intolerances', description: 'List all allergy intolerances', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, code: { type: 'string' }, category: { type: 'string' } } } },
  { name: 'get_diagnostic_report', description: 'Get diagnostic report by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_diagnostic_reports', description: 'List all diagnostic reports', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, code: { type: 'string' }, date: { type: 'string' } } } },
  { name: 'get_document_reference', description: 'Get document reference by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_document_references', description: 'List all document references', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, type: { type: 'string' }, date: { type: 'string' } } } },
  { name: 'get_care_plan', description: 'Get care plan by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_care_plans', description: 'List all care plans', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, status: { type: 'string' }, date: { type: 'string' } } } },
  { name: 'get_goal', description: 'Get goal by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_goals', description: 'List all goals', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, status: { type: 'string' } } } },
  { name: 'get_procedure', description: 'Get procedure by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_procedures', description: 'List all procedures', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, code: { type: 'string' }, date: { type: 'string' } } } },
  { name: 'get_immunization', description: 'Get immunization by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_immunizations', description: 'List all immunizations', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, vaccine_code: { type: 'string' }, date: { type: 'string' } } } },
  { name: 'get_location', description: 'Get location by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_locations', description: 'List all locations', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, name: { type: 'string' }, status: { type: 'string' } } } },
  { name: 'get_schedule', description: 'Get schedule by ID (clinical staff only)', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_schedules', description: 'List schedules for clinical staff only', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, actor: { type: 'string' }, date: { type: 'string' } } } },
  { name: 'get_slot', description: 'Get slot by ID (clinical staff only)', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_slots', description: 'List slots for clinical staff only', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, schedule: { type: 'string' }, start: { type: 'string' }, status: { type: 'string' } } } },
  { name: 'get_referral', description: 'Get referral by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_referrals', description: 'List all referrals', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, requester: { type: 'string' }, status: { type: 'string' } } } },
  { name: 'get_invoice', description: 'Get invoice by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_invoices', description: 'List all invoices', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, date: { type: 'string' }, status: { type: 'string' } } } },
  { name: 'get_payment', description: 'Get payment by ID', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'list_payments', description: 'List all payments', inputSchema: { type: 'object', properties: { page: { type: 'integer' }, _count: { type: 'integer' }, pagination: { type: 'boolean' }, patient: { type: 'string' }, date: { type: 'string' }, amount: { type: 'string' } } } },
];

const ENDPOINTS = {
  get_patient: (args) => `Patient/${args.id}`,
  list_patients: () => 'Patient/',
  create_patient: () => 'Patient/',
  update_patient: (args) => `Patient/${args.id}`,
  get_practitioner: (args) => `Practitioner/${args.id}`,
  list_practitioners: () => 'Practitioner/',
  get_practitioner_role: (args) => `PractitionerRole/${args.id}`,
  list_practitioner_roles: () => 'PractitionerRole/',
  get_organization: (args) => `Organization/${args.id}`,
  list_organizations: () => 'Organization/',
  get_appointment: (args) => `Appointment/${args.id}`,
  list_appointments: () => 'Appointment/',
  create_appointment: () => 'Appointment/',
  get_encounter: (args) => `Encounter/${args.id}`,
  list_encounters: () => 'Encounter/',
  get_observation: (args) => `Observation/${args.id}`,
  list_observations: () => 'Observation/',
  get_condition: (args) => `Condition/${args.id}`,
  list_conditions: () => 'Condition/',
  get_medication: (args) => `Medication/${args.id}`,
  list_medications: () => 'Medication/',
  get_medication_request: (args) => `MedicationRequest/${args.id}`,
  list_medication_requests: () => 'MedicationRequest/',
  get_allergy_intolerance: (args) => `AllergyIntolerance/${args.id}`,
  list_allergy_intolerances: () => 'AllergyIntolerance/',
  get_diagnostic_report: (args) => `DiagnosticReport/${args.id}`,
  list_diagnostic_reports: () => 'DiagnosticReport/',
  get_document_reference: (args) => `DocumentReference/${args.id}`,
  list_document_references: () => 'DocumentReference/',
  get_care_plan: (args) => `CarePlan/${args.id}`,
  list_care_plans: () => 'CarePlan/',
  get_goal: (args) => `Goal/${args.id}`,
  list_goals: () => 'Goal/',
  get_procedure: (args) => `Procedure/${args.id}`,
  list_procedures: () => 'Procedure/',
  get_immunization: (args) => `Immunization/${args.id}`,
  list_immunizations: () => 'Immunization/',
  get_location: (args) => `Location/${args.id}`,
  list_locations: () => 'Location/',
  get_schedule: (args) => `Schedule/${args.id}`,
  list_schedules: () => 'Schedule/',
  get_slot: (args) => `Slot/${args.id}`,
  list_slots: () => 'Slot/',
  get_referral: (args) => `Referral/${args.id}`,
  list_referrals: () => 'Referral/',
  get_invoice: (args) => `Invoice/${args.id}`,
  list_invoices: () => 'Invoice/',
  get_payment: (args) => `Payment/${args.id}`,
  list_payments: () => 'Payment/',
};

async function handleToolCall(name, args = {}) {
  const token = await getAccessToken();

  async function fetchHalaxyJson(path, queryParams = {}, retry = true) {
    const params = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value);
      }
    });
    const url = `${HALAXY_API_BASE}/${path}${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    const data = await response.json();
    if (retry && data.resourceType === 'OperationOutcome' && data.issue?.[0]?.code === 'expired') {
      accessToken = null;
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
    return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
  }

  if (name === 'list_practitioner_roles') {
    const data = await buildClinicalPractitionerRoleBundle(fetchHalaxyJson);
    return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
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
    return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }], isError: true };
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
    return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }], isError: true };
  }

  if (name === 'create_patient') {
    const response = await fetch(`${HALAXY_API_BASE}/Patient`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/fhir+json',
      },
      body: JSON.stringify(args.patient),
    });
    const data = await response.json();
    return {
      content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
    };
  }

  if (name === 'create_appointment') {
    const response = await fetch(`${HALAXY_API_BASE}/Appointment/$book`, {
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
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
      };
    } catch {
      return {
        content: [{ type: 'text', text: `Response (${response.status}): ${text.substring(0, 500)}` }],
        isError: true,
      };
    }
  }

  const endpointResolver = ENDPOINTS[name];
  if (!endpointResolver) {
    throw new Error(`Unknown tool: ${name}`);
  }

  let url = `${HALAXY_API_BASE}/${endpointResolver(args)}`;
  let method = 'GET';
  let body = null;
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  if (name === 'update_patient') {
    method = 'PATCH';
    body = JSON.stringify(args.patient);
  } else if (name.startsWith('list_')) {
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
    accessToken = null;
    const newToken = await getAccessToken(true);
    headers.Authorization = `Bearer ${newToken}`;
    const retryResponse = await fetch(url, { method, headers, body });
    const retryData = await retryResponse.json();
    const scopedRetry = isPractitionerScopedTool(name)
      ? await applyPractitionerScope(name, retryData, fetchHalaxyJson)
      : retryData;
    return {
      content: [{ type: 'text', text: JSON.stringify(scopedRetry, null, 2) }],
    };
  }

  const scopedData = isPractitionerScopedTool(name)
    ? await applyPractitionerScope(name, data, fetchHalaxyJson)
    : data;

  return {
    content: [{ type: 'text', text: JSON.stringify(scopedData, null, 2) }],
  };
}

export function createMcpServer() {
  const server = new Server(
    {
      name: 'halaxy-mcp',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
      instructions: MCP_SCOPE_INSTRUCTIONS,
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOLS,
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      return await handleToolCall(name, args);
    } catch (error) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  });

  return server;
}
