# Halaxy practitioners reporting guide

Use before **clinician capacity**, **per-PR filtering**, or **staff ↔ Halaxy** alignment reports.

**MCP:** `get_reporting_guide` domain=`practitioners` · Resource `halaxy://reporting/guides/practitioners`

---

## Primary tools

| Tool | Purpose |
|------|---------|
| `list_practitioners` | Active internal clinical staff only (~33); not full Halaxy directory |
| `get_practitioner` | Single practitioner; 403 if ID outside allowlist |
| `list_practitioner_roles` | Roles / org links for allowlisted clinicians |
| `get_practitioner_role` | Single role resource |

---

## Allowlist behaviour

halaxy-mcp replaces raw `Practitioner/` search with a curated bundle from `clinical-practitioners.js`:

- Includes active psychologists, OTs, speech, etc. used for clinical reporting.
- Excludes admin, finance, and external `EP-*` contacts.
- **Updating the list** requires editing `clinical-practitioners.js` in the halaxy-mcp repo and redeploying.

`get_practitioner` for a non-allowlisted ID returns `OperationOutcome` **forbidden** (status 403 in MCP envelope).

---

## Clinician dashboards (4 & 5)

For **total capacity / attended / cancelled / DNA**:

1. Resolve clinician → `PR-*` via `list_practitioners` (name match).
2. `list_appointments` with `practitioner=PR-...` and date range.
3. Bucket by `Appointment.status` and duration (minutes from slot/appointment timing).

For **detail breakdown** (initial vs assessment, 30/60/>60 min, non-face-to-face):

- Join appointment type + encounter class; duration from `minutesDuration` or start/end.

---

## Linking to dashboard staff

CMS/waitlist clinician names map to Halaxy via staff sync (`docs/CMS-BOOLEAN-FIELDS.md`, Halaxy practitioner fields on staff). Reporting agents should prefer **PR-* IDs** from tool data over display names when filtering.

---

## Related waitlist sync

Operational waitlist booking sync is documented in `docs/HALAXY-WAITLIST-PRACTITIONER-SYNC.md` (HTML profile + session cookie on the dashboard). That path is separate from halaxy-mcp FHIR tools.