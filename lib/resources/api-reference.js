import { readFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = join(__dirname, 'api-reference');
const MANIFEST_PATH = join(__dirname, 'api-reference-manifest.json');

let cachedManifest = null;

function loadManifest() {
  if (cachedManifest) return cachedManifest;
  if (!existsSync(MANIFEST_PATH)) {
    cachedManifest = { version: 1, docs: [] };
    return cachedManifest;
  }
  cachedManifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
  return cachedManifest;
}

function resolveDocFile(doc) {
  return join(DOCS_DIR, doc.file);
}

function readDocMarkdown(doc) {
  const filePath = resolveDocFile(doc);
  if (!existsSync(filePath)) {
    throw new Error(`API reference file missing for "${doc.id}": ${filePath}`);
  }
  return readFileSync(filePath, 'utf8');
}

export function listApiReferenceResources() {
  const manifest = loadManifest();
  return manifest.docs.map((doc) => ({
    uri: doc.resourceUri,
    name: doc.title,
    description: doc.description || `Halaxy API reference: ${doc.title}`,
    mimeType: 'text/markdown',
  }));
}

export function readApiReferenceResource(uri) {
  const manifest = loadManifest();
  const doc = manifest.docs.find((entry) => entry.resourceUri === uri);

  if (!doc) {
    throw new Error(`Unknown API reference resource: ${uri}`);
  }

  return {
    uri: doc.resourceUri,
    mimeType: 'text/markdown',
    text: readDocMarkdown(doc),
  };
}

export function tryReadApiReferenceResource(uri) {
  const manifest = loadManifest();
  if (!manifest.docs.some((entry) => entry.resourceUri === uri)) {
    return null;
  }
  return readApiReferenceResource(uri);
}
