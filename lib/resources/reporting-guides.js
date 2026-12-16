import { readFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const GUIDES_DIR = join(__dirname, 'guides');
const MANIFEST_PATH = join(__dirname, 'manifest.json');

export const REPORTING_GUIDE_TOOL_NAME = 'get_reporting_guide';

let cachedManifest = null;

function loadManifest() {
  if (cachedManifest) return cachedManifest;
  if (!existsSync(MANIFEST_PATH)) {
    cachedManifest = { version: 1, guides: [] };
    return cachedManifest;
  }
  cachedManifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
  return cachedManifest;
}

function resolveGuideFile(guide) {
  const name = guide.file?.split('/').pop() || `${guide.domain}.md`;
  return join(GUIDES_DIR, name);
}

function readGuideMarkdown(guide) {
  const filePath = resolveGuideFile(guide);
  if (!existsSync(filePath)) {
    throw new Error(`Guide file missing for domain "${guide.domain}": ${filePath}`);
  }
  return readFileSync(filePath, 'utf8');
}

function getOverviewPromptGuide() {
  return `Halaxy FHIR reporting (halaxy-mcp):
- Tool results: { status, body } envelope; body is FHIR Bundle or resource.
- Practitioner-scoped tools use 33-person clinical allowlist; patient tools are unscoped.
- list_* auto-paginates on the dashboard client (up to 10k entries).
- Clinics: Organization names; list_locations may synthesize from Organization.
- Date ranges: ge/le YYYY-MM-DD; map Appointment.status for delivered vs cancelled/DNA.
- Resource: halaxy://reporting/guides/overview for full markdown.`;
}

export function getReportingGuideToolDefinition() {
  return {
    name: REPORTING_GUIDE_TOOL_NAME,
    description:
      '[Reporting] Load Halaxy domain reporting skills (markdown). Call with domain=overview or appointments before Halaxy FHIR analysis. Omit domain to list guides. MCP resource halaxy://reporting/guides/{domain}.',
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          description: 'Guide domain: overview, appointments, practitioners, patients. Omit or "list" for catalog.',
        },
        format: {
          type: 'string',
          enum: ['full', 'prompt'],
          description: 'full = complete markdown; prompt = condensed agent rules.',
        },
      },
    },
  };
}

export function listReportingGuideCatalog() {
  const manifest = loadManifest();
  return {
    guides: manifest.guides.map((guide) => ({
      domain: guide.domain,
      title: guide.title,
      description: guide.description || `${guide.title} — FHIR tool semantics for accurate reports.`,
      resourceUri: guide.resourceUri,
    })),
    usage:
      'Call get_reporting_guide with domain (e.g. appointments) or read MCP resource halaxy://reporting/guides/overview.',
  };
}

export function getReportingGuide(domain, options = {}) {
  const normalized = String(domain || '').trim().toLowerCase();
  const manifest = loadManifest();
  const guide = manifest.guides.find((entry) => entry.domain === normalized);

  if (!guide) {
    const available = manifest.guides.map((entry) => entry.domain).join(', ') || '(none)';
    throw new Error(`Unknown reporting guide "${domain}". Available: ${available}`);
  }

  const format = options.format === 'prompt' ? 'prompt' : 'full';
  const content = format === 'prompt' && guide.domain === 'overview'
    ? getOverviewPromptGuide()
    : readGuideMarkdown(guide);

  return {
    domain: guide.domain,
    title: guide.title,
    description: guide.description || `${guide.title} reporting guide`,
    format: 'markdown',
    content,
    resourceUri: guide.resourceUri,
    version: String(manifest.version || 1),
  };
}

export function executeReportingGuideTool(args = {}) {
  const domainArg = typeof args.domain === 'string' ? args.domain.trim() : '';
  const formatArg = typeof args.format === 'string' ? args.format.trim().toLowerCase() : 'full';

  if (!domainArg || domainArg === 'all' || domainArg === 'list') {
    return listReportingGuideCatalog();
  }

  return getReportingGuide(domainArg, {
    format: formatArg === 'prompt' ? 'prompt' : 'full',
  });
}

export function listReportingResources() {
  const manifest = loadManifest();
  return manifest.guides.map((guide) => ({
    uri: guide.resourceUri,
    name: guide.title,
    description: guide.description || `Reporting guide: ${guide.title}`,
    mimeType: 'text/markdown',
  }));
}

export function readReportingResource(uri) {
  const manifest = loadManifest();
  const guide = manifest.guides.find((entry) => entry.resourceUri === uri);

  if (!guide) {
    throw new Error(`Unknown reporting guide resource: ${uri}`);
  }

  const content = readGuideMarkdown(guide);
  return {
    uri: guide.resourceUri,
    mimeType: 'text/markdown',
    text: content,
  };
}