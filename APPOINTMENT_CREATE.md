# Create Appointment in Halaxy

## Endpoint
`POST https://au-api.halaxy.com/main/Appointment/$book`

## Headers
```
Authorization: Bearer {access_token}
Content-Type: application/fhir+json
Accept: application/fhir+json
```

## Required Fields
- `resourceType`: "Appointment"
- `status`: booked | proposed | pending | arrived | fulfilled | cancelled | noshow
- `start`: ISO 8601 datetime
- `end`: ISO 8601 datetime  
- `participant`: Array with at least patient and practitioner

## Minimal Example (Parameters Format)
```json
{
  "resourceType": "Parameters",
  "parameter": [
    {
      "name": "appt-resource",
      "resource": {
        "start": "2025-10-15T15:00:00+10:00",
        "end": "2025-10-15T16:00:00+10:00",
        "minutesDuration": 60,
        "resourceType": "Appointment",
        "participant": [
          {
            "actor": {
              "reference": "https://au-api.halaxy.com/main/PractitionerRole/PR-144054",
              "type": "PractitionerRole"
            }
          }
        ]
      }
    },
    {
      "name": "patient-id",
      "valueReference": {
        "reference": "https://au-api.halaxy.com/main/Patient/151238875",
        "type": "Patient"
      }
    },
    {
      "name": "location-type",
      "valueCode": "clinic"
    },
    {
      "name": "status",
      "valueCode": "pending"
    },
    {
      "name": "charge-item-definition-id",
      "valueReference": {
        "reference": "https://au-api.halaxy.com/main/ChargeItemDefinition/27534",
        "type": "ChargeItemDefinition"
      }
    }
  ]
}
```

## Important Notes
- Must use `Appointment/$book` endpoint (FHIR operation)
- Requires FHIR Parameters format, not direct Appointment resource
- Must use **PractitionerRole** reference, not Practitioner
- `charge-item-definition-id` is required and will create an invoice automatically
- Patient reference must be full URL format
- Status is set via parameter, not in the Appointment resource

## Status Values
- `proposed`: Appointment proposed
- `pending`: Pending confirmation
- `booked`: Confirmed appointment
- `arrived`: Patient has arrived
- `fulfilled`: Appointment completed
- `cancelled`: Appointment cancelled
- `noshow`: Patient did not show

## Participant Status Values
- `accepted`: Participant has accepted
- `declined`: Participant has declined
- `tentative`: Tentatively accepted
- `needs-action`: Needs action from participant
