import {
  executeReportingGuideTool,
  getReportingGuideToolDefinition,
  listReportingResources,
  readReportingResource,
  REPORTING_GUIDE_TOOL_NAME,
} from './reporting-guides.js';
import {
  listApiReferenceResources,
  tryReadApiReferenceResource,
} from './api-reference.js';

export {
  executeReportingGuideTool,
  getReportingGuideToolDefinition,
  listReportingResources,
  readReportingResource,
  REPORTING_GUIDE_TOOL_NAME,
};

export function listMcpResources() {
  return [...listReportingResources(), ...listApiReferenceResources()];
}

export function readMcpResource(uri) {
  const apiDoc = tryReadApiReferenceResource(uri);
  if (apiDoc) {
    return apiDoc;
  }
  return readReportingResource(uri);
}
