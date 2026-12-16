/** Map FHIR payloads and HTTP status to dashboard-style { status, body }. */

export function toToolResult(body, httpStatus = 200) {
  let status = httpStatus;

  if (body && typeof body === 'object' && body.resourceType === 'OperationOutcome') {
    const code = body.issue?.[0]?.code;
    if (code === 'forbidden') {
      status = 403;
    } else if (code === 'not-found') {
      status = 404;
    } else if (status < 400) {
      status = 422;
    }
  } else if (status < 400) {
    status = 200;
  }

  return { status, body };
}