# Halaxy Search Parameters

Source: [List Search Parameters](https://developers.halaxy.com/reference/findsearchparameters)

**MCP resource:** `halaxy://api-reference/search-parameters`  
**Live tool:** `list_search_parameters` → `GET /main/SearchParameter`

---

## What it is

`GET /main/SearchParameter` returns the collection of search parameters the Halaxy server can handle. Use it to verify which filters are valid for each resource before building report queries.

---

## Endpoint

| Method | Path | MCP tool |
|--------|------|----------|
| `GET` | `/main/SearchParameter` | `list_search_parameters` |

Supports standard list args: `page`, `_count`, `pagination`.

---

## Query syntax (FHIR)

Use these patterns on `list_*` tools (e.g. `list_patients`, `list_appointments`):

| Pattern | Meaning | Example |
|---------|---------|---------|
| `param=value` | Equality | `status=active` |
| `param=a,b` | OR | `status=active,inactive` |
| `param=a&param=b` | AND | `gender=male&status=active` |
| `param:contains=` | Substring | `family:contains=Smi` |
| `param:exact=` | Case-sensitive exact | `family:exact=Smith` |
| `param=geYYYY-MM-DD` | Date ≥ | `date=ge2026-01-01` |
| `param=leYYYY-MM-DD` | Date ≤ | `date=le2026-12-31` |
| `param=gt` / `lt` | Greater / less than | numbers or dates |

### Pagination

| Param | Meaning |
|-------|---------|
| `page` | Page number |
| `_count` | Page size |
| `pagination` | Set `false` to disable (watch 30s timeouts on large pulls) |

### References

Prefer typed references where needed, e.g. `generalPractitioner=Practitioner/PR-12345`.

---

## How to use for reports

1. Call `list_search_parameters` when unsure which filters Halaxy accepts for a resource.
2. Prefer params that appear in live SearchParameter results over invented filter names.
3. For date-range reports, always use inclusive `ge` / `le` pairs and paginate until complete.
4. Patient search commonly uses: `status`, `family`, `given`, `birthdate`, `gender`, `generalPractitioner`.

---

## Related

- Query parameter reference in repo: `SCHEMA.md`
- Patient schema: `halaxy://api-reference/patient-schema`
- Capability statement: `halaxy://api-reference/capability-statement`
