# Halaxy appointments & scheduling reporting guide

Use before reports on **session capacity**, **delivered sessions**, **cancellations**, or **calendar availability**.

**MCP:** `get_reporting_guide` domain=`appointments` · Resource `halaxy://reporting/guides/appointments`

---

## Primary tools

| Tool | Purpose |
|------|---------|
| `list_appointments` | Searchset of `Appointment` — date, status, patient, practitioner |
| `get_appointment` | Single appointment by Halaxy ID |
| `list_slots` | Availability slots (clinical staff only) |
| `list_schedules` | Schedules tied to practitioners (clinical staff only) |
| `list_encounters` | Delivered encounters; use with appointments for attended vs booked |

---

## Date filters

Halaxy accepts FHIR search parameters on `date` / `start`:

- Range: pass `date` or `start` as **`geYYYY-MM-DD`** and **`leYYYY-MM-DD`** in separate query params when the tool schema allows, or combine per Halaxy API behaviour.
- **Always set both ends** of the range for monthly/quarterly reports (derive from “today” in the agent prompt).

---

## Appointment.status semantics

Typical reporting buckets (verify codes in returned resources):

| Theme | FHIR signal |
|-------|-------------|
| Delivered / attended | `fulfilled` + matching `Encounter` |
| Cancelled | `cancelled` |
| Did not attend | `noshow` or local equivalent |
| Booked future | `booked` / `pending` with start in range |

Late cancellations and “not filled” capacity often require **slot** + **appointment** joins — compare `list_slots` (busy/free) with cancelled appointments in the same window.

---

## Session capacity vs delivered (Dashboard 1)

1. `list_appointments` for the date range (all locations — aggregate in agent, include every site row).
2. `list_slots` with `start=ge...` and `start=le...` for capacity baseline.
3. Group by organization/participant display (Wooloowin, Strathpine, Springwood, Mobile, Telehealth, Total).

See `docs/HALAXY-REPORTS.md` for column definitions.

---

## Initial sessions (Dashboard 2)

Distinguish **initial** vs **assessment** sessions using:

- Appointment type / service type / description fields on `Appointment`
- Linked `Encounter` class and type when present

Use separate counts for **attended** (past + fulfilled) vs **booked** (future statuses).

---

## Practitioner filter

`practitioner` parameter must be an allowlisted Halaxy ID (`PR-*`). For multi-clinician reports, call per clinician or fetch the bundle and filter client-side on `participant` actors.

---

## Pagination

Use dashboard auto-pagination (default for `list_appointments` / `list_slots`). Report totals from full bundle `entry` length or aggregates — not a single `_count` page.