import assert from 'node:assert/strict';
import test from 'node:test';
import {
  executeReportingGuideTool,
  getReportingGuideToolDefinition,
  listReportingResources,
  readReportingResource,
  REPORTING_GUIDE_TOOL_NAME,
} from '../lib/resources/reporting-guides.js';

test('defines get_reporting_guide tool', () => {
  const def = getReportingGuideToolDefinition();
  assert.equal(def.name, REPORTING_GUIDE_TOOL_NAME);
  assert.match(def.description, /Halaxy/);
});

test('lists reporting guide catalog', () => {
  const catalog = executeReportingGuideTool({ domain: 'list' });
  assert.ok(Array.isArray(catalog.guides));
  assert.ok(catalog.guides.length >= 4);
  assert.match(catalog.usage, /get_reporting_guide/);
});

test('loads overview guide markdown', () => {
  const guide = executeReportingGuideTool({ domain: 'overview' });
  assert.equal(guide.domain, 'overview');
  assert.match(guide.content, /halaxy-mcp/);
  assert.equal(guide.resourceUri, 'halaxy://reporting/guides/overview');
});

test('lists MCP resources', () => {
  const resources = listReportingResources();
  assert.ok(resources.some((resource) => resource.uri === 'halaxy://reporting/guides/appointments'));
});

test('reads resource by URI', () => {
  const resource = readReportingResource('halaxy://reporting/guides/practitioners');
  assert.match(resource.text, /allowlist/);
});