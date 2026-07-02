# Create Patient in Halaxy

## Endpoint
`POST https://au-api.halaxy.com/main/Patient`

## Headers
```
Authorization: Bearer {access_token}
Content-Type: application/fhir+json
Accept: application/fhir+json
```

## Minimal Required Payload
```json
{
  "resourceType": "Patient",
  "active": true,
  "name": [
    {
      "use": "official",
      "family": "Smith",
      "given": ["John"]
    }
  ],
  "gender": "male",
  "birthDate": "2020-01-01"
}
```

## Full Example Payload
```json
{
  "resourceType": "Patient",
  "active": true,
  "name": [
    {
      "use": "official",
      "family": "Dean",
      "given": ["Bailey", "Martin"]
    }
  ],
  "gender": "male",
  "birthDate": "2023-04-02",
  "telecom": [
    {
      "system": "phone",
      "value": "0411812329",
      "use": "mobile"
    },
    {
      "system": "email",
      "value": "email@example.com",
      "use": "home"
    }
  ],
  "address": [
    {
      "use": "home",
      "line": ["525 Burpengary Road"],
      "city": "Narangba",
      "state": "QLD",
      "postalCode": "4504",
      "country": "AU"
    }
  ],
  "contact": [
    {
      "relationship": [
        {
          "coding": [
            {
              "system": "http://terminology.hl7.org/CodeSystem/v2-0131",
              "code": "C",
              "display": "Emergency Contact"
            }
          ]
        }
      ],
      "name": {
        "family": "Dean",
        "given": ["Kelee"]
      },
      "telecom": [
        {
          "system": "phone",
          "value": "0411812329",
          "use": "mobile"
        }
      ]
    }
  ]
}
```

## Gender Values
- `male`
- `female`
- `other`
- `unknown`

## Telecom System Values
- `phone`
- `fax`
- `email`
- `pager`
- `url`
- `sms`

## Telecom Use Values
- `home`
- `work`
- `temp`
- `old`
- `mobile`
