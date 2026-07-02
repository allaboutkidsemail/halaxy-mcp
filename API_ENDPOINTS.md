# Halaxy API Endpoints

> Generated from the [Halaxy API Reference](https://developers.halaxy.com/reference/) (API version 1.74.3).
> Full documentation index: [developers.halaxy.com/llms.txt](https://developers.halaxy.com/llms.txt)

## Base URLs

| Region | Base URL |
|--------|----------|
| Australia & most regions | `https://au-api.halaxy.com/main/` |
| EU & UK | `https://eu-api.halaxy.com/main/` |

All endpoints below are relative to the `/main/` path on the appropriate regional server.

## Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/main/oauth/token` | Obtain a Bearer access token using client credentials ([docs](https://developers.halaxy.com/docs/authentication)) |

**Rate limit:** 500 requests per minute per OAuth client.

---

## Endpoints

Total: **49** documented API operations across **18** resource groups.

### CapabilityStatement

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `metadata` | Get Capability Statement | [api_metadata_get](https://developers.halaxy.com/reference/api_metadata_get) |

### SearchParameter

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `SearchParameter` | List Search Parameters | [findSearchParameters](https://developers.halaxy.com/reference/findsearchparameters) |

### Patient

The Patient resource represents individuals who receive care or services within the Halaxy system. [Resource reference](https://developers.halaxy.com/reference/patient)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `Patient` | List Patients | [findPatient](https://developers.halaxy.com/reference/findpatient) |
| `POST` | `Patient` | Create Patient | [createPatient](https://developers.halaxy.com/reference/createpatient) |
| `GET` | `Patient/{id}` | Get Patient | [getPatient](https://developers.halaxy.com/reference/getpatient) |
| `PATCH` | `Patient/{id}` | Update Patient | [patchPatient](https://developers.halaxy.com/reference/patchpatient) |
| `PUT` | `Patient/{id}` | Replace Patient | [updatePatient](https://developers.halaxy.com/reference/updatepatient) |
| `GET` | `Patient/$export-ids` | Export a list of patient references | [getPatientIds](https://developers.halaxy.com/reference/getpatientids) |

### Practitioner

The Practitioner resource represents a practitioner or administrator identifier within a practice group. [Resource reference](https://developers.halaxy.com/reference/practitioner)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `Practitioner` | List Practitioners | [findPractitioner](https://developers.halaxy.com/reference/findpractitioner) |
| `POST` | `Practitioner` | Create Practitioner (Professional Contact) | [createPractitioner](https://developers.halaxy.com/reference/createpractitioner) |
| `GET` | `Practitioner/{id}` | Get Practitioner | [getPractitioner](https://developers.halaxy.com/reference/getpractitioner) |

### PractitionerRole

The PractitionerRole resource represents a user's association and details with a specific clinic location within a practice group. [Resource reference](https://developers.halaxy.com/reference/practitionerrole)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `PractitionerRole` | List Practitioner Roles | [findPractitionerRole](https://developers.halaxy.com/reference/findpractitionerrole) |
| `POST` | `PractitionerRole` | Create PractitionerRole (Professional Contact) | [createPractitionerRole](https://developers.halaxy.com/reference/createpractitionerrole) |
| `GET` | `PractitionerRole/{id}` | Get Practitioner Roles | [getPractitionerRole](https://developers.halaxy.com/reference/getpractitionerrole) |

### Organization

Practice groups, clinics, funders, and external practices and organizations. [Resource reference](https://developers.halaxy.com/reference/organization)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `Organization` | List Organizations | [findOrganization](https://developers.halaxy.com/reference/findorganization) |
| `POST` | `Organization` | Create Organization (Professional Contact Practice) | [createOrganisation](https://developers.halaxy.com/reference/createorganisation) |
| `GET` | `Organization/{id}` | Get Organization | [getOrganization](https://developers.halaxy.com/reference/getorganization) |

### Appointment

The Appointment resource represents scheduled healthcare events among patients and practitioners within the Halaxy platform. [Resource reference](https://developers.halaxy.com/reference/appointment)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `Appointment` | List Appointments | [findAppointments](https://developers.halaxy.com/reference/listappointments) |
| `GET` | `Appointment/{id}` | Get Appointment | [getAppointment](https://developers.halaxy.com/reference/getappointment) |
| `PATCH` | `Appointment/{id}` | Update Appointment | [patchAppointment](https://developers.halaxy.com/reference/patchappointment) |
| `POST` | `Appointment/$book` | Create Appointment | [bookAppointment](https://developers.halaxy.com/reference/createappointment) |
| `GET` | `Appointment/$find` | Find available appointments | [findAvailableAppointments](https://developers.halaxy.com/reference/findavailableappointments) |

### HealthcareService

The HealthcareService resource represents an appointment type used by a practice group, clinic location or individual practitioner. [Resource reference](https://developers.halaxy.com/reference/healthcareservice)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `HealthcareService` | List HealthcareService | [findHealthcareService](https://developers.halaxy.com/reference/listhealthcareservice) |
| `GET` | `HealthcareService/{id}` | Get HealthcareService | [getHealthcareService](https://developers.halaxy.com/reference/gethealthcareservice) |

### Schedule

The Schedule resource represents a container for timeslots that can be booked using an appointment. [Resource reference](https://developers.halaxy.com/reference/schedule)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `Schedule` | List Schedules | [findSchedules](https://developers.halaxy.com/reference/findschedules) |
| `POST` | `Schedule` | Create Schedule | [createSchedule](https://developers.halaxy.com/reference/createschedule) |
| `GET` | `Schedule/{id}` | Get Schedule | [getSchedule](https://developers.halaxy.com/reference/getschedule) |
| `POST` | `Schedule/{id}/$generate` | Generate Schedule Slots | [generateScheduleSlots](https://developers.halaxy.com/reference/generatescheduleslots) |

### Slot

The Slot resource represents timeslots in a practitioner's schedule that are used to book or hold an appointment. [Resource reference](https://developers.halaxy.com/reference/slot)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `Slot` | List Slots | [findSlots](https://developers.halaxy.com/reference/findslots) |
| `GET` | `Slot/{id}` | Get Slot | [getSlot](https://developers.halaxy.com/reference/getslot) |

### DocumentReference

The DocumentReference resource represents a clinical note in a patient record. [Resource reference](https://developers.halaxy.com/reference/documentreference)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `POST` | `DocumentReference` | Create DocumentReference | [createNote](https://developers.halaxy.com/reference/createdocumentreference) |

### ChargeItemDefinition

The ChargeItemDefinition resource represents a fee (a service or product) provided by a practice group. [Resource reference](https://developers.halaxy.com/reference/chargeitemdefinition)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `ChargeItemDefinition` | List ChargeItemDefinitions | [findChargeItemDefinitions](https://developers.halaxy.com/reference/findchargeitemdefinitions) |
| `GET` | `ChargeItemDefinition/{id}` | Get ChargeItemDefinition | [getChargeItemDefinition](https://developers.halaxy.com/reference/getchargeitemdefinition) |

### Coverage

The Coverage resource represents a patient's membership details with a health fund. [Resource reference](https://developers.halaxy.com/reference/coverage)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `Coverage` | List Coverage | [findCoverage](https://developers.halaxy.com/reference/findcoverage) |
| `POST` | `Coverage` | Create Coverage | [createCoverage](https://developers.halaxy.com/reference/createcoverage) |
| `GET` | `Coverage/{id}` | Get Coverage | [getCoverage](https://developers.halaxy.com/reference/getcoverage) |
| `PATCH` | `Coverage/{id}` | Update Coverage | [patchCoverage](https://developers.halaxy.com/reference/patchcoverage) |

### Invoice

The Invoice resource represents Halaxy invoices, a financial document issued by a healthcare provider to a patient or organization indicating the goods and services provided with their quantities and prices. [Resource reference](https://developers.halaxy.com/reference/invoice)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `Invoice` | List Invoices | [findInvoice](https://developers.halaxy.com/reference/findinvoice) |
| `GET` | `Invoice/{id}` | Get Invoice | [getInvoice](https://developers.halaxy.com/reference/getinvoice) |

### InvoiceLine

The InvoiceLine resource represents a single fee line on a Halaxy invoice, detailing an individual service, product or charge billed to the patient or organization. [Resource reference](https://developers.halaxy.com/reference/invoiceline)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `InvoiceLine` | List Invoice Lines | [findInvoiceLine](https://developers.halaxy.com/reference/findinvoiceline) |
| `GET` | `InvoiceLine/{id}` | Get Invoice Line | [getInvoiceLine](https://developers.halaxy.com/reference/getinvoiceline) |

### PaymentTransaction

The PaymentTransaction resource represents a financial transaction related to a service or product provided, recorded on an invoice. [Resource reference](https://developers.halaxy.com/reference/paymenttransaction)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `PaymentTransaction` | List Payment Transactions | [findPaymentTransaction](https://developers.halaxy.com/reference/findpaymenttransaction) |
| `GET` | `PaymentTransaction/{id}` | Get Payment Transaction | [getPaymentTransaction](https://developers.halaxy.com/reference/getpaymenttransaction) |

### Referral

The Referral resource represents a request from one healthcare provider to another for a patient to receive specific healthcare services. [Resource reference](https://developers.halaxy.com/reference/referral)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `Referral` | List Referrals | [findReferral](https://developers.halaxy.com/reference/findreferral) |
| `POST` | `Referral` | Create Referral | [createReferral](https://developers.halaxy.com/reference/createreferral) |
| `GET` | `Referral/{id}` | Get Referral | [getReferral](https://developers.halaxy.com/reference/getreferral) |
| `PATCH` | `Referral/{id}` | Update Referral | [patchReferral](https://developers.halaxy.com/reference/patchreferral) |

### ReferralDefinition

The Referral Definition resource represents a referral template with preset properties used in referrals. [Resource reference](https://developers.halaxy.com/reference/referraldefinition)

| Method | Path | Summary | Docs |
|--------|------|---------|------|
| `GET` | `ReferralDefinition` | List ReferralDefinitions | [findReferralDefinition](https://developers.halaxy.com/reference/findreferraldefinition) |
| `GET` | `ReferralDefinition/{id}` | Get ReferralDefinition | [getReferralDefinition](https://developers.halaxy.com/reference/getreferraldefinition) |

---

## FHIR Resource Definitions

These pages describe the data models (schemas) for each resource type:

| Resource | Description | Reference |
|----------|-------------|-----------|
| Appointment | The Appointment resource represents scheduled healthcare events among patients and practitioners within the Halaxy platform | [View](https://developers.halaxy.com/reference/appointment) |
| Charge Item Definition | The ChargeItemDefinition resource represents a fee (a service or product) provided by a practice group | [View](https://developers.halaxy.com/reference/chargeitemdefinition) |
| Coverage | The Coverage resource represents a patient's membership details with a health fund | [View](https://developers.halaxy.com/reference/coverage) |
| DocumentReference | The DocumentReference resource represents a clinical note in a patient record | [View](https://developers.halaxy.com/reference/documentreference) |
| Healthcare Service | The HealthcareService resource represents an appointment type used by a practice group, clinic location or individual practitioner | [View](https://developers.halaxy.com/reference/healthcareservice) |
| Invoice | The Invoice resource represents Halaxy invoices, a financial document issued by a healthcare provider to a patient or organization indicating the goods and services provided with their quantities and prices | [View](https://developers.halaxy.com/reference/invoice) |
| Invoice Line | The InvoiceLine resource represents a single fee line on a Halaxy invoice, detailing an individual service, product or charge billed to the patient or organization. | [View](https://developers.halaxy.com/reference/invoiceline) |
| Organization | Practice groups, clinics, funders, and external practices and organizations | [View](https://developers.halaxy.com/reference/organization) |
| Patient | The Patient resource represents individuals who receive care or services within the Halaxy system | [View](https://developers.halaxy.com/reference/patient) |
| Payment Transaction | The PaymentTransaction resource represents a financial transaction related to a service or product provided, recorded on an invoice | [View](https://developers.halaxy.com/reference/paymenttransaction) |
| Practitioner | The Practitioner resource represents a practitioner or administrator identifier within a practice group | [View](https://developers.halaxy.com/reference/practitioner) |
| PractitionerRole | The PractitionerRole resource represents a user's association and details with a specific clinic location within a practice group | [View](https://developers.halaxy.com/reference/practitionerrole) |
| Referral | The Referral resource represents a request from one healthcare provider to another for a patient to receive specific healthcare services | [View](https://developers.halaxy.com/reference/referral) |
| Referral Definition | The Referral Definition resource represents a referral template with preset properties used in referrals | [View](https://developers.halaxy.com/reference/referraldefinition) |
| Schedule | The Schedule resource represents a container for timeslots that can be booked using an appointment. | [View](https://developers.halaxy.com/reference/schedule) |
| Slot | The Slot resource represents timeslots in a practitioner's schedule that are used to book or hold an appointment. | [View](https://developers.halaxy.com/reference/slot) |

---

## Additional Resources

- [Querying Resources](https://developers.halaxy.com/docs/querying-resources) — search parameters, pagination, and filtering
- [Request Structure](https://developers.halaxy.com/docs/request-structure) — headers and content types
- [Errors & Validation](https://developers.halaxy.com/docs/errors-validation) — response codes and error handling
- [Webhooks](https://developers.halaxy.com/docs/webhooks) — real-time event notifications
- [Recipes](https://developers.halaxy.com/recipes/add-a-new-patient) — step-by-step integration guides
