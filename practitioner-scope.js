import {
  ALLOWED_PRACTITIONER_IDS,
  CLINICAL_PRACTITIONERS,
} from './clinical-practitioners.js';

/** @type {Set<string> | null} */
let allowedRoleIds = null;

const PRACTITIONER_SCOPED_TOOLS = new Set([
  'get_practitioner',
  'list_practitioners',
  'get_practitioner_role',
  'list_practitioner_roles',
  'get_appointment',
  'list_appointments',
  'get_schedule',
  'list_schedules',
  'get_slot',
  'list_slots',
]);

export function isPractitionerScopedTool(toolName) {
  return PRACTITIONER_SCOPED_TOOLS.has(toolName);
}

function refId(reference) {
  if (!reference) return null;
  return reference.split('/').pop() || null;
}

export function isAllowedPractitionerId(id) {
  if (id == null) return false;
  const normalized = id.includes('/') ? id.split('/').pop() : id;
  return ALLOWED_PRACTITIONER_IDS.has(normalized);
}

function practitionerFromRole(resource) {
  return refId(resource?.practitioner?.reference);
}

export function isAllowedPractitionerRole(resource) {
  return isAllowedPractitionerId(practitionerFromRole(resource));
}

function appointmentRoleIds(appointment) {
  return (appointment?.participant || [])
    .filter((p) => p.actor?.type === 'PractitionerRole')
    .map((p) => refId(p.actor?.reference))
    .filter(Boolean);
}

function slotPractitionerIds(slot) {
  return (slot?.actor || [])
    .flatMap((a) => {
      if (a.type === 'Practitioner') return [refId(a.reference)];
      if (a.type === 'PractitionerRole') return [refId(a.reference)];
      return [];
    })
    .filter(Boolean);
}

function scheduleActorIds(schedule) {
  return (schedule?.actor || [])
    .map((a) => refId(a.reference))
    .filter(Boolean);
}

export async function ensureAllowedRoleIds(fetchJson) {
  if (allowedRoleIds) return allowedRoleIds;

  allowedRoleIds = new Set();
  let page = 1;

  while (true) {
    const bundle = await fetchJson('PractitionerRole/', {
      _count: 200,
      page,
      active: 'true',
    });

    for (const entry of bundle.entry || []) {
      const role = entry.resource;
      if (role && isAllowedPractitionerRole(role)) {
        allowedRoleIds.add(role.id);
      }
    }

    const lastPage = Number(
      bundle.link?.find((l) => l.relation === 'last')?.url?.match(/page=(\d+)/)?.[1] || page
    );
    if (page >= lastPage) break;
    page += 1;
  }

  return allowedRoleIds;
}

function roleIdsIncludeAllowed(roleIds, allowedRoles) {
  return roleIds.some((id) => allowedRoles.has(id));
}

function slotIncludesAllowed(slot, allowedRoles) {
  const actors = slot?.actor || [];
  for (const actor of actors) {
    if (actor.type === 'Practitioner' && isAllowedPractitionerId(refId(actor.reference))) {
      return true;
    }
    if (actor.type === 'PractitionerRole' && allowedRoles.has(refId(actor.reference))) {
      return true;
    }
  }
  return false;
}

function scheduleIncludesAllowed(schedule, allowedRoles) {
  for (const actor of schedule?.actor || []) {
    const id = refId(actor.reference);
    if (!id) continue;
    if (actor.type === 'Practitioner' && isAllowedPractitionerId(id)) return true;
    if (allowedRoles.has(id)) return true;
  }
  return false;
}

function filterBundleEntries(entries, predicate) {
  return (entries || []).filter((entry) => predicate(entry.resource));
}

function scopedDeniedOutcome(message) {
  return {
    resourceType: 'OperationOutcome',
    issue: [
      {
        severity: 'error',
        code: 'forbidden',
        diagnostics: message,
      },
    ],
  };
}

export async function buildClinicalPractitionerBundle(fetchJson) {
  const entries = await Promise.all(
    CLINICAL_PRACTITIONERS.map(async ({ id }) => {
      const resource = await fetchJson(`Practitioner/${id}`);
      if (resource.resourceType === 'OperationOutcome') return null;
      return { resource, search: { mode: 'match' } };
    })
  );

  const filtered = entries.filter(Boolean);
  return {
    resourceType: 'Bundle',
    type: 'searchset',
    total: filtered.length,
    entry: filtered,
    extension: [
      {
        url: 'https://terminology.halaxy.com/StructureDefinition/scoped-result',
        valueString: `Clinical staff allowlist (${filtered.length} active practitioners). Excludes administrators, bookkeepers, and external contacts.`,
      },
    ],
  };
}

export async function buildClinicalPractitionerRoleBundle(fetchJson) {
  const entries = [];

  for (const { id } of CLINICAL_PRACTITIONERS) {
    let page = 1;
    while (true) {
      const bundle = await fetchJson('PractitionerRole/', {
        practitioner: id,
        active: 'true',
        _count: 200,
        page,
      });

      for (const entry of bundle.entry || []) {
        if (isAllowedPractitionerRole(entry.resource)) {
          entries.push(entry);
        }
      }

      const lastPage = Number(
        bundle.link?.find((l) => l.relation === 'last')?.url?.match(/page=(\d+)/)?.[1] || page
      );
      if (page >= lastPage) break;
      page += 1;
    }
  }

  return {
    resourceType: 'Bundle',
    type: 'searchset',
    total: entries.length,
    entry: entries,
    extension: [
      {
        url: 'https://terminology.halaxy.com/StructureDefinition/scoped-result',
        valueString: `Clinical staff roles only (${entries.length} role(s) for ${CLINICAL_PRACTITIONERS.length} practitioners).`,
      },
    ],
  };
}

export async function applyPractitionerScope(toolName, data, fetchJson) {
  if (!isPractitionerScopedTool(toolName)) return data;
  if (!data || typeof data !== 'object') return data;

  const allowedRoles = await ensureAllowedRoleIds(fetchJson);

  if (data.resourceType === 'Practitioner') {
    return isAllowedPractitionerId(data.id)
      ? data
      : scopedDeniedOutcome(`Practitioner ${data.id} is outside the clinical staff allowlist.`);
  }

  if (data.resourceType === 'PractitionerRole') {
    return isAllowedPractitionerRole(data)
      ? data
      : scopedDeniedOutcome(`PractitionerRole ${data.id} is outside the clinical staff allowlist.`);
  }

  if (data.resourceType === 'Appointment') {
    return roleIdsIncludeAllowed(appointmentRoleIds(data), allowedRoles)
      ? data
      : scopedDeniedOutcome(`Appointment ${data.id} is not linked to a clinical staff practitioner.`);
  }

  if (data.resourceType === 'Slot') {
    return slotIncludesAllowed(data, allowedRoles)
      ? data
      : scopedDeniedOutcome(`Slot ${data.id} is not linked to a clinical staff practitioner.`);
  }

  if (data.resourceType === 'Schedule') {
    return scheduleIncludesAllowed(data, allowedRoles)
      ? data
      : scopedDeniedOutcome(`Schedule ${data.id} is not linked to a clinical staff practitioner.`);
  }

  if (data.resourceType !== 'Bundle') return data;

  let filtered;
  switch (toolName) {
    case 'list_practitioners':
      filtered = filterBundleEntries(data.entry, (r) => isAllowedPractitionerId(r?.id));
      break;
    case 'list_practitioner_roles':
      filtered = filterBundleEntries(data.entry, (r) => isAllowedPractitionerRole(r));
      break;
    case 'list_appointments':
      filtered = filterBundleEntries(data.entry, (r) =>
        roleIdsIncludeAllowed(appointmentRoleIds(r), allowedRoles)
      );
      break;
    case 'list_slots':
      filtered = filterBundleEntries(data.entry, (r) => slotIncludesAllowed(r, allowedRoles));
      break;
    case 'list_schedules':
      filtered = filterBundleEntries(data.entry, (r) => scheduleIncludesAllowed(r, allowedRoles));
      break;
    default:
      return data;
  }

  return {
    ...data,
    total: filtered.length,
    entry: filtered,
    link: undefined,
    extension: [
      ...(data.extension || []),
      {
        url: 'https://terminology.halaxy.com/StructureDefinition/scoped-result',
        valueString: `Filtered to ${filtered.length} result(s) for clinical staff allowlist (${ALLOWED_PRACTITIONER_IDS.size} practitioners). Patient data is not scoped.`,
      },
    ],
  };
}
