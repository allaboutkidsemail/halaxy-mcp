/**
 * Active internal clinical staff (PR-*), excluding Administrator and Bookkeeper.
 * Reports, practitioner lists, appointments, schedules, and slots are scoped to this set.
 * Patient queries are not scoped — use the full Halaxy patient list.
 */
export const CLINICAL_PRACTITIONERS = [
  { id: 'PR-139570', name: 'Ms Vicky Jebsen', profession: 'Counsellor' },
  { id: 'PR-140048', name: 'Dr Carla Pinchbeck', profession: 'Psychologist' },
  { id: 'PR-257191', name: 'Dr Jayne Orr', profession: 'Psychologist' },
  { id: 'PR-263668', name: 'Bonnie Duncan', profession: 'Psychologist' },
  { id: 'PR-342646', name: 'Chase Carpenter', profession: 'Speech Pathologist' },
  { id: 'PR-359182', name: 'Margaret Wills', profession: 'Counsellor' },
  { id: 'PR-362722', name: 'Brenda Hughes', profession: 'Psychologist' },
  { id: 'PR-449741', name: "Mr Cameron O'Reilly", profession: 'Occupational Therapist' },
  { id: 'PR-506081', name: 'Tracy Mitchell', profession: 'Psychologist' },
  { id: 'PR-537411', name: 'Ms Maree Richardson', profession: 'Speech Pathologist' },
  { id: 'PR-550311', name: 'Simona Tanasie', profession: 'Psychologist' },
  { id: 'PR-634251', name: 'Dr Atholl Murray', profession: 'Psychologist' },
  { id: 'PR-666081', name: 'Mrs Debbie Walker', profession: 'Speech Pathologist' },
  { id: 'PR-783301', name: 'Dr Clea Headley', profession: 'Psychologist' },
  { id: 'PR-889521', name: 'Tsun Fai (Kelvin) Ip', profession: 'Psychologist' },
  { id: 'PR-922861', name: 'Vy Chuang', profession: 'Speech Pathologist' },
  { id: 'PR-929561', name: 'Ashley Haysom', profession: 'Occupational Therapist' },
  { id: 'PR-960561', name: 'Nicole Mothershaw', profession: 'Occupational Therapist' },
  { id: 'PR-960751', name: 'Jessica Taylor', profession: 'Psychologist' },
  { id: 'PR-1103651', name: 'Carter Blair', profession: 'Physiotherapist' },
  { id: 'PR-1129621', name: 'Chelsea Hockenhull', profession: 'Occupational Therapist' },
  { id: 'PR-1477671', name: 'Saskia Wright', profession: 'Occupational Therapist' },
  { id: 'PR-1537371', name: 'Brooke Johnston', profession: 'Exercise Physiologist' },
  { id: 'PR-1610951', name: 'Kelli Rippon', profession: 'Psychologist' },
  { id: 'PR-1643471', name: 'Pratiksha Gopal', profession: 'Social Worker' },
  { id: 'PR-1674941', name: 'Kate Campton', profession: 'Counsellor' },
  { id: 'PR-1696251', name: 'Nathan Levey', profession: 'Exercise Physiologist' },
  { id: 'PR-1882931', name: 'Sam', profession: 'Psychologist' },
  { id: 'PR-1925411', name: 'Elsabe le Roux', profession: 'Psychologist' },
  { id: 'PR-1925611', name: 'Lien Ngo', profession: 'Speech Pathologist' },
  { id: 'PR-1961967', name: 'Lisa Blackburn', profession: 'Physiotherapist' },
  { id: 'PR-1963615', name: 'Lachlan Scott', profession: 'Speech Pathologist' },
  { id: 'PR-2001101', name: 'Melanie Whitelaw', profession: 'Psychologist' },
];

export const ALLOWED_PRACTITIONER_IDS = new Set(
  CLINICAL_PRACTITIONERS.map((p) => p.id)
);

export const MCP_SCOPE_INSTRUCTIONS = `Practitioner scope: All practitioner-related data (practitioners, roles, appointments, schedules, slots, and report aggregates) is limited to ${CLINICAL_PRACTITIONERS.length} active internal clinical staff — PR-* profiles excluding Administrator and Bookkeeper. External contacts (EP-*) and admin staff are excluded. Patient data is not scoped; use the full patient list when needed.`;
