# Halaxy patients & referrals reporting guide

Use before **new client**, **demographic**, or **funding referral breakdown** reports.

**MCP:** `get_reporting_guide` domain=`patients` · Resource `halaxy://reporting/guides/patients`

---

## Primary tools

| Tool | Purpose |
|------|---------|
| `list_patients` | FHIR Patient search (family, given, birthdate, status) — **not** practitioner-scoped |
| `get_patient` | Patient by Halaxy ID |
| `list_referrals` | Referral searchset for funding / program analysis |
| `get_referral` | Single referral |

Billing-related funding context may also use `list_invoices` / `list_payments` (see overview).

---

## Patients

- Full tenant list is available — scope reports with explicit filters (date of registration, status) when the user asks for “new clients”.
- Do not confuse **patient count** with **appointment count** or **referral count**.

---

## Funding referral breakdown (Dashboard 3)

`list_referrals` with date and optional `patient` / `requester` filters. Categorize from FHIR `category`, `type`, or Halaxy extension fields present on each `Referral` resource.

Expected program labels (map from data, do not invent):

- Mental Health Care Plan, CDMP (EPC), Private
- NDIS Self-Managed / Plan Managed / Agency Managed
- Assure Programs, Brisbane Mind (H4M) variants, Wesley PT, Insurance, Other

When clinician filter is requested, resolve `requester` or linked practitioner references to allowlisted `PR-*` IDs.

---

## Encounters and clinical add-ons

For clinical record reports (conditions, observations, medications), use the clinical `list_*` tools in `halaxy-mcp-tools.json` with `patient=` filter. Those domains are read-only for reporting.

---

## Pagination

`list_patients` and `list_referrals` auto-paginate on the dashboard unless disabled. Use merged bundle size or `total` for counts.