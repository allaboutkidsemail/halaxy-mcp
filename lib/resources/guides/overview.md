# Halaxy reporting guide (overview)

Reference for LLM agents, saved reports, and developers. Describes how **halaxy-mcp** exposes live Halaxy FHIR data and how the dashboard **Halaxy reporting agent** should query it.

**Tool catalog (read-only):** `server/openapi/halaxy-mcp-tools.json`  
**Dashboard client:** `server/utils/reports/halaxyMcpClient.ts`  
**Auto-pagination:** `server/utils/reports/halaxyMcpPagination.ts`  
**Agent prompt:** `server/utils/reports/halaxyAgentPrompt.ts`  
**Sync guides into halaxy-mcp:** `npm run openapi:sync-halaxy-mcp-registry`

### MCP and external clients

| Mechanism | How to use |
|-----------|------------|
| **MCP tool** | `get_reporting_guide` with `domain=appointments` (or `practitioners`, `patients`, `overview`) |
| **MCP resource URI** | `halaxy://reporting/guides/{domain}` (bundled in halaxy-mcp after sync) |
| **API reference resources** | `halaxy://api-reference/capability-statement`, `search-parameters`, `patient-schema` |
| **Dashboard HTTP** | `GET /api/reporting/guide?domain=halaxy` (overview) |
| **Condensed rules** | `GET /api/reporting/guide?domain=halaxy&format=prompt` |
| **Catalog** | `GET /api/reporting/guide` (includes Halaxy domains) |

---

## Architecture

| Layer | Role |
|-------|------|
| Reporting Engine v2 (`dataBackend: halaxy`) | `halaxyAgent.ts` → OpenAI tool loop |
| `halaxyMcpClient.ts` | Streamable HTTP to halaxy-mcp; `{ status, body }` envelope |
| halaxy-mcp | OAuth client credentials → Halaxy AU API; FHIR tools + practitioner allowlist |
| Halaxy API | `https://au-api.halaxy.com/main` (override with `HALAXY_API_BASE`) |

Tool results use the same envelope as **aak-dashboard-mcp**: JSON text `{ "status": number, "body": <FHIR or message> }`. The dashboard unwraps `body` for bundles and OperationOutcomes.

---

## Practitioner scope (critical)

Practitioner-scoped tools (**practitioners, roles, appointments, schedules, slots**) only return data for **33 active internal clinical staff** (`clinical-practitioners.js` in halaxy-mcp). Admins, bookkeepers, and external `EP-*` contacts are excluded.

- **Patient tools are not scoped** — `list_patients` returns the full tenant patient list.
- Filtering `list_appointments` by a non-allowlisted `practitioner` returns HTTP 403 / OperationOutcome `forbidden`.
- `list_practitioners` is synthesized from the allowlist, not a raw Halaxy search.

Always use Halaxy practitioner IDs like `PR-140038` in filters. Match dashboard clinicians via staff sync docs if linking to waitlist names.

---

## Pagination and completeness

For `list_*` tools, the dashboard **auto-paginates** when `pagination` is not explicitly `false`:

- Page size default **100**, max **80** pages, max **10,000** entries (`halaxyMcpPagination.ts`).
- Prefer `reportingMeta.complete` and bundle `total` on merged results — do not count only the first page.
- Pass FHIR `date` as `geYYYY-MM-DD` and `leYYYY-MM-DD` (inclusive end) for range reports.

---

## Locations vs organizations

Clinic names (Wooloowin, Strathpine, Springwood, Mobile, Telehealth) often appear as **Organization** resources, not FHIR `Location`.

- halaxy-mcp `list_locations` falls back to Organization entries when `Location/` is empty.
- The dashboard may also call `list_organizations` when location bundles are empty (`halaxyMcpClient.ts`).
- For capacity by site, combine **appointments** (participant/location references) with **organizations** / **practitioner roles**.

---

## Domain guides

| Domain | Guide file | When to load |
|--------|------------|--------------|
| Overview | This file | Every Halaxy report |
| Appointments & scheduling | `HALAXY-APPOINTMENTS-REPORTING-GUIDE.md` | Capacity, delivered sessions, slots, calendars |
| Practitioners | `HALAXY-PRACTITIONERS-REPORTING-GUIDE.md` | Clinician capacity, filtering by PR-ID |
| Patients & referrals | `HALAXY-PATIENTS-REFERRALS-REPORTING-GUIDE.md` | Demographics, funding, referral breakdowns |

---

## Read-only reporting

Reporting agents must only call **list_*** and **get_*** tools. Create/update tools exist on the MCP for operational flows but are not used by the reporting engine.

---

## Common mistakes

| Mistake | Correct approach |
|---------|------------------|
| Treating first Bundle page as full dataset | Rely on server-side pagination or explicit page loop |
| Using non-clinical practitioner IDs in appointment filters | Use allowlisted PR-* IDs from `list_practitioners` |
| Assuming FHIR `Location` lists all clinics | Use organizations + roles; see locations section above |
| Inventing funding counts without `list_referrals` | Filter referrals by patient/practitioner and category in FHIR data |
| Ignoring `Appointment.status` | Map fulfilled / cancelled / noshow explicitly for delivered vs lost capacity |

---

## Related docs

- `docs/HALAXY-REPORTS.md` — business dashboard requirements (capacity, funding, clinician detail)
- `docs/HALAXY-WAITLIST-PRACTITIONER-SYNC.md` — Halaxy ↔ waitlist practitioner matching (dashboard, not MCP)
- `docs/REPORTING-ENGINE-ARCHITECTURE.md` — Halaxy agent path