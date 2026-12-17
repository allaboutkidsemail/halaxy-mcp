/** Server metadata and operator-facing instructions (aligned with aak-dashboard-mcp). */

export const MCP_SERVER_NAME = 'halaxy-mcp';
export const MCP_SERVER_VERSION = '1.1.0';

export const SERVER_INSTRUCTIONS = `Halaxy FHIR MCP — read/write Halaxy API via OAuth client credentials.

WHEN TO USE: appointments, patients, practitioners (clinical allowlist), referrals, encounters, billing.
WHEN NOT TO USE: practitioners outside the 33-person clinical allowlist (scoped tools return 403).

Workflow:
1. Load domain rules: get_reporting_guide (domain=overview|appointments|practitioners|patients) or MCP resource halaxy://reporting/guides/{domain}.
2. For API clarity load Halaxy docs resources: halaxy://api-reference/capability-statement, search-parameters, patient-schema (or live tools get_capability_statement / list_search_parameters).
3. list_* / get_* tools return FHIR in tool results as { status, body } JSON.
4. Practitioner-scoped tools filter to active internal clinical staff (see clinical-practitioners.js).
5. list_locations may synthesize clinics from Organization/ when Location/ is empty.
6. Patient coverage: list/get/create/update/replace + export_patient_ids (GET Patient/$export-ids).

Auth:
- stdio/Cursor: HALAXY_CLIENT_ID + HALAXY_CLIENT_SECRET.
- HTTP: Authorization Bearer MCP_API_KEY on POST /mcp (optional X-Dashboard-Authorization reserved for future passthrough).

Optional: HALAXY_API_BASE (default https://au-api.halaxy.com/main).`;

export function getHalaxyApiBase() {
  return (
    process.env.HALAXY_API_BASE || 'https://au-api.halaxy.com/main'
  ).replace(/\/$/, '');
}