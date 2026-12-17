# Halaxy MCP Server

MCP server for Halaxy API integration. Supports local stdio mode (Cursor subprocess) and remote HTTP mode (DigitalOcean App Platform).

## Usage

### Local (stdio — for Cursor subprocess)

```bash
cp .env.example .env   # add your Halaxy credentials
npm install
npm run start:stdio
```

Configure Cursor with `command` + `args` pointing to `node stdio.js`.

### Remote (HTTP — for DigitalOcean)

```bash
cp .env.example .env   # add Halaxy credentials + MCP_API_KEY
npm install
npm start
```

Server listens on `PORT` (default `8080`):
- `GET /health` — health check
- `POST /mcp` — Streamable HTTP MCP endpoint (requires `Authorization: Bearer <MCP_API_KEY>` when set)

## Deploy to DigitalOcean App Platform

1. Push this repo to GitHub and update `repo` in `.do/app.yaml`.
2. Create a new App on [DigitalOcean App Platform](https://cloud.digitalocean.com/apps) from the repo (or apply the spec with `doctl apps create --spec .do/app.yaml`).
3. Set encrypted runtime secrets:
   - `HALAXY_CLIENT_ID`
   - `HALAXY_CLIENT_SECRET`
   - `MCP_API_KEY`
4. After deploy, connect Cursor using `.cursor/mcp.json.example` as a template — set the `url` to your app's `/mcp` endpoint.

### Practitioner scope

All practitioner-related tools (practitioners, roles, appointments, schedules, slots) return data **only for the 33 active internal clinical staff** defined in `clinical-practitioners.js`. Administrators, bookkeepers, and external contacts (`EP-*`) are excluded.

**Patient tools are not scoped** — `list_patients` and related endpoints return the full Halaxy patient list.

To update the clinical staff allowlist, edit `clinical-practitioners.js`.

## Reporting guides

| Mechanism | Usage |
|-----------|--------|
| MCP tool | `get_reporting_guide` with `domain` = `overview`, `appointments`, `practitioners`, or `patients` |
| MCP resource | `halaxy://reporting/guides/{domain}` |
| Sync from dashboard | In aak-dashboard: `npm run openapi:sync-halaxy-mcp-registry` |

## API reference resources

Condensed Halaxy developer docs for clearer tool use and better report interpretation:

| MCP resource | Source |
|--------------|--------|
| `halaxy://api-reference/capability-statement` | [Capability Statement](https://developers.halaxy.com/reference/api_metadata_get) |
| `halaxy://api-reference/search-parameters` | [Search Parameters](https://developers.halaxy.com/reference/findsearchparameters) |
| `halaxy://api-reference/patient-schema` | [Patient schema](https://developers.halaxy.com/reference/patient#schema) |

Live companions: `get_capability_statement`, `list_search_parameters`.

## Tool result format

Tool responses use the same envelope as **aak-dashboard-mcp**: JSON text content shaped as `{ "status": <http-code>, "body": <FHIR resource or message> }`. HTTP errors and FHIR `OperationOutcome` issues map to `status` ≥ 400 and `isError: true` on the MCP result.

## Tools

### Metadata & search
- `get_capability_statement`: Halaxy CapabilityStatement (`GET /main/metadata`)
- `list_search_parameters`: Supported search parameters (`GET /main/SearchParameter`)

### Patient Management
- `get_patient`: Get patient by ID
- `list_patients`: List all patients
- `create_patient`: Create a new patient
- `update_patient`: Patch specific fields on a patient
- `replace_patient`: Replace the entire patient record (`PUT`)
- `export_patient_ids`: Export accessible patient references (`Patient/$export-ids`)

### Practitioner Management
- `get_practitioner`: Get practitioner by ID
- `list_practitioners`: List all practitioners
- `get_practitioner_role`: Get practitioner role by ID
- `list_practitioner_roles`: List all practitioner roles

### Organization Management
- `get_organization`: Get organization by ID
- `list_organizations`: List all organizations

### Appointments & Scheduling
- `get_appointment`: Get appointment by ID
- `list_appointments`: List all appointments
- `create_appointment`: Create a new appointment
- `get_schedule`: Get schedule by ID
- `list_schedules`: List all schedules
- `get_slot`: Get slot by ID
- `list_slots`: List all slots

### Clinical Resources
- `get_encounter`: Get encounter by ID
- `list_encounters`: List all encounters
- `get_observation`: Get observation by ID
- `list_observations`: List all observations
- `get_condition`: Get condition by ID
- `list_conditions`: List all conditions
- `get_procedure`: Get procedure by ID
- `list_procedures`: List all procedures
- `get_diagnostic_report`: Get diagnostic report by ID
- `list_diagnostic_reports`: List all diagnostic reports

### Medications & Allergies
- `get_medication`: Get medication by ID
- `list_medications`: List all medications
- `get_medication_request`: Get medication request by ID
- `list_medication_requests`: List all medication requests
- `get_allergy_intolerance`: Get allergy intolerance by ID
- `list_allergy_intolerances`: List all allergy intolerances

### Care Planning
- `get_care_plan`: Get care plan by ID
- `list_care_plans`: List all care plans
- `get_goal`: Get goal by ID
- `list_goals`: List all goals

### Documents & Records
- `get_document_reference`: Get document reference by ID
- `list_document_references`: List all document references
- `get_immunization`: Get immunization by ID
- `list_immunizations`: List all immunizations

### Locations
- `get_location`: Get location by ID
- `list_locations`: List all locations

### Halaxy-Specific
- `get_referral`: Get referral by ID
- `list_referrals`: List all referrals
- `get_invoice`: Get invoice by ID
- `list_invoices`: List all invoices
- `get_payment`: Get payment by ID
- `list_payments`: List all payments