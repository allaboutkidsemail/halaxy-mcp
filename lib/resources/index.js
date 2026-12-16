import {
  executeReportingGuideTool,
  getReportingGuideToolDefinition,
  listReportingResources,
  readReportingResource,
  REPORTING_GUIDE_TOOL_NAME,
} from './reporting-guides.js';

export {
  executeReportingGuideTool,
  getReportingGuideToolDefinition,
  listReportingResources,
  readReportingResource,
  REPORTING_GUIDE_TOOL_NAME,
};

export function listMcpResources() {
  return listReportingResources();
}

export function readMcpResource(uri) {
  return readReportingResource(uri);
}