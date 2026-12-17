# Halaxy Patient schema

Source: [Patient](https://developers.halaxy.com/reference/patient) · [Schema](https://developers.halaxy.com/reference/patient#schema)

**MCP resource:** `halaxy://api-reference/patient-schema`  
**Related tools:** `list_patients`, `get_patient`, `create_patient`, `update_patient`, `replace_patient`, `export_patient_ids`

---

## Endpoints

| Method | Path | MCP tool | Notes |
|--------|------|----------|-------|
| `GET` | `/main/Patient` | `list_patients` | Search / collection |
| `GET` | `/main/Patient/{id}` | `get_patient` | Single record |
| `POST` | `/main/Patient` | `create_patient` | Create |
| `PATCH` | `/main/Patient/{id}` | `update_patient` | Partial update |
| `PUT` | `/main/Patient/{id}` | `replace_patient` | Full replace |
| `GET` | `/main/Patient/$export-ids` | `export_patient_ids` | Performant ID list |

Patient tools are **not** practitioner-scoped — they return the full practice patient set (subject to Halaxy permissions).

---

## Core fields

| Property | Type | Notes for reports |
|----------|------|-------------------|
| `id` | string | Halaxy patient ID in the practice group |
| `active` | boolean | Derived from patient status. Active statuses: `Current`, `Claimant`, `Contact` |
| `name[]` | HumanName | `use`: `official` (legal) or `usual` (preferred); `given`, `family`, `prefix` |
| `telecom[]` | ContactPoint | `system`: `sms` \| `phone` \| `fax` \| `email`; phone format `+{country}{digits}` |
| `gender` | string | `male` \| `female` \| `other` \| custom |
| `birthDate` | date | `YYYY-MM-DD` |
| `deceasedBoolean` | boolean | From patient status |
| `address[]` | Address | `use`, `type`, `line`, `city`, `state`, `postalCode`, `country` (ISO-2) |
| `contact[]` | Backbone | Emergency / related; `id` is that contact’s Patient ID |
| `managingOrganization` | Reference | Practice group, e.g. `Organization/PG-…` |

---

## Halaxy extensions (important for filters)

| Extension URL | Meaning |
|---------------|---------|
| `…/StructureDefinition/patient-status` | Record status string (e.g. `current`, `archived`) |
| `…/StructureDefinition/patient-created` | Profile created datetime |
| `…/StructureDefinition/patient-intro-source` | Introduction source (nested extensions) |
| `…/StructureDefinition/profile-type` | `full` \| `dependant` \| `contact only` |

When filtering “active” vs “archived” for reports, prefer **patient-status** / `status` search params and `active` — do not invent status labels.

---

## Contacts

- Each `contact[].id` is itself a Patient ID — use `get_patient` for the full contact record.
- Relationship requires Halaxy coding systems: `contact-relationship` and `contact-type`.
- Priority via `patient-contactPriority` extension (`1` = primary).

---

## Attachments

`attachments` (POST/PUT only): base64 `data`, required `contentType` / `title`. Max 200MB. Supported MIME types include PDF, Word, Excel, JPEG, PNG.

---

## Reporting tips

- **New clients:** filter by `patient-created` / registration date — not by appointment count alone.
- **Demographics:** use `gender`, `birthDate`, `address.state`.
- **Bulk ID pulls:** prefer `export_patient_ids` over paging full Patient bundles when you only need references.
- Load this schema before interpreting Patient JSON so extensions are not ignored.
