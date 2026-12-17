# Halaxy Capability Statement

Source: [Get Capability Statement](https://developers.halaxy.com/reference/api_metadata_get)

**MCP resource:** `halaxy://api-reference/capability-statement`  
**Live tool:** `get_capability_statement` → `GET /main/metadata`

---

## What it is

The CapabilityStatement summarises what this Halaxy FHIR server supports: resources, interactions (read/search/create/update), search parameters, and security.

Use it when:

- Confirming whether a resource type is actually supported before calling tools
- Discovering which operations and search params Halaxy exposes for reporting
- Debugging “unknown resource” or empty-bundle surprises

---

## Endpoint

| Method | Path | MCP tool |
|--------|------|----------|
| `GET` | `/main/metadata` | `get_capability_statement` |

No path parameters. Authenticate with the usual Halaxy OAuth Bearer token (handled by the MCP).

---

## How to use for reports

1. Call `get_capability_statement` (or read this resource for orientation).
2. Inspect `rest[].resource[]` for types you need (`Patient`, `Appointment`, `Referral`, etc.).
3. Prefer documented interactions only — do not invent endpoints that are missing from the CapabilityStatement or Halaxy API Reference.
4. Pair with `list_search_parameters` / `halaxy://api-reference/search-parameters` for filter syntax.

---

## Notes

- Servers: `https://au-api.halaxy.com` (AU) or `https://eu-api.halaxy.com` (EU/UK). This MCP defaults to AU via `HALAXY_API_BASE`.
- CapabilityStatement is **read-only metadata** — it does not return patient or appointment data.
