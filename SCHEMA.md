# Halaxy API Query Parameters Schema

## 1. Basic Query Parameters

| Parameter | Usage | Examples |
|-----------|-------|----------|
| `[parameter]=[value]` | Basic equality search | `Patient?status=active` |
| `[parameter]=[value1],[value2]` | OR search (either value) | `Patient?status=active,inactive` |
| `[parameter]=[value1]&[parameter]=[value2]` | AND search (both values) | `Patient?status=active&gender=male` |

## 2. Common Query Parameter Types

### a. String

| Parameter | Usage | Examples |
|-----------|-------|----------|
| `[parameter]=[string]` | Exact string match | `Patient?family=Smith` |
| `[parameter]:contains=[string]` | Contains substring | `Patient?family:contains=Smi` |
| `[parameter]:exact=[string]` | Case-sensitive exact match | `Patient?family:exact=Smith` |

### b. Number

| Parameter | Usage | Examples |
|-----------|-------|----------|
| `[parameter]=[number]` | Exact number match | `Patient?_count=10` |
| `[parameter]=gt[number]` | Greater than | `Observation?value-quantity=gt100` |
| `[parameter]=lt[number]` | Less than | `Observation?value-quantity=lt50` |
| `[parameter]=ge[number]` | Greater than or equal | `Observation?value-quantity=ge100` |
| `[parameter]=le[number]` | Less than or equal | `Observation?value-quantity=le50` |

### c. Date/DateTime

| Parameter | Usage | Examples |
|-----------|-------|----------|
| `[parameter]=eq2013-01-14` | Return records that fall within the specified date | 2013-01-14T00:00 matches, 2013-01-14T10:00 matches |
| `[parameter]=ne2013-01-14` | Return records that are outside of the specified date | 2013-01-15T00:00 matches, 2013-01-14T00:00 does not match |
| `[parameter]=lt2013-01-14T10:00` | Return records that are older than the specified date | 2013-01-14 matches (part before 10am) |
| `[parameter]=gt2013-01-14T10:00` | Return records that are newer than the specified date | 2013-01-14 matches (part after 10am) |
| `[parameter]=ge2013-03-14` | Return records from the specified date and onwards | "From 21-Jan 2013 onwards" included |
| `[parameter]=le2013-03-14` | Return records from the specified date and earlier | "From 21-Jan 2013 onwards" included |

### d. References

| Parameter | Description | Examples |
|-----------|-------------|----------|
| `[parameter]=[id]` | Local reference by ID | `Patient?generalPractitioner=Practitioner/PR-12345` |
| `[parameter]=[type]/[id]` | Typed reference for multiple resource types | `Patient?generalPractitioner=Practitioner/PR-12345,Practitioner/PR-67890` (OR) `Patient?generalPractitioner=Practitioner/PR-12345&generalPractitioner=Practitioner/PR-67890` (AND) |
| `[parameter]=[url]` | Absolute URL reference | `Patient?generalPractitioner=https://au-api.halaxy.com/main/PractitionerRole/PR-123456` |

### e. Token

| Parameter | Description |
|-----------|-------------|
| `[parameter]=[code]` | Matches Coding.code or Identifier.value regardless of system. Example: `Patient?status=active` |

### f. Pagination Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| **page** | `integer` | The page number of the search results to return |
| **_count** | `integer` | The number of results to return on a single page, not including resources added from include statements |
| **pagination** | `boolean` | Defines whether to disable pagination for the route **Note:** Requests will timeout after 30 seconds if the request is too large. |