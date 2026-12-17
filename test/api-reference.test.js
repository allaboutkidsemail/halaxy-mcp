import assert from 'node:assert/strict';
import test from 'node:test';
import { listMcpResources, readMcpResource } from '../lib/resources/index.js';
import { ENDPOINTS, TOOLS } from '../lib/tools/definitions.js';

const REQUIRED_API_URIS = [
  'halaxy://api-reference/capability-statement',
  'halaxy://api-reference/search-parameters',
  'halaxy://api-reference/patient-schema',
];

test('lists API reference MCP resources', () => {
  const resources = listMcpResources();
  for (const uri of REQUIRED_API_URIS) {
    assert.ok(resources.some((resource) => resource.uri === uri), `missing ${uri}`);
  }
});

test('reads patient schema resource', () => {
  const resource = readMcpResource('halaxy://api-reference/patient-schema');
  assert.match(resource.text, /patient-status/);
  assert.match(resource.text, /export_patient_ids/);
});

test('reads capability statement resource', () => {
  const resource = readMcpResource('halaxy://api-reference/capability-statement');
  assert.match(resource.text, /\/main\/metadata/);
});

test('Patient Halaxy endpoints are covered by MCP tools', () => {
  const names = new Set(TOOLS.map((tool) => tool.name));
  for (const required of [
    'list_patients',
    'get_patient',
    'create_patient',
    'update_patient',
    'replace_patient',
    'export_patient_ids',
  ]) {
    assert.ok(names.has(required), `missing tool ${required}`);
  }
  assert.equal(ENDPOINTS.replace_patient({ id: '1' }), 'Patient/1');
  assert.equal(ENDPOINTS.export_patient_ids(), 'Patient/$export-ids');
  assert.equal(ENDPOINTS.get_capability_statement(), 'metadata');
  assert.equal(ENDPOINTS.list_search_parameters(), 'SearchParameter/');
});
