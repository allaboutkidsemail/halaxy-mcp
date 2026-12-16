import assert from 'node:assert/strict';
import test from 'node:test';
import { formatToolResult } from '../lib/tool-result.js';
import { toToolResult } from '../lib/fhir-result.js';

test('formatToolResult wraps status and body as JSON text', () => {
  const out = formatToolResult({ status: 200, body: { resourceType: 'Patient' } });
  assert.equal(out.content[0].type, 'text');
  const parsed = JSON.parse(out.content[0].text);
  assert.deepEqual(parsed, { status: 200, body: { resourceType: 'Patient' } });
  assert.equal(out.isError, undefined);
});

test('formatToolResult sets isError when status >= 400', () => {
  const out = formatToolResult({ status: 403, body: 'denied' });
  assert.equal(out.isError, true);
});

test('toToolResult maps OperationOutcome forbidden to 403', () => {
  const result = toToolResult({
    resourceType: 'OperationOutcome',
    issue: [{ code: 'forbidden' }],
  });
  assert.equal(result.status, 403);
});