export const PROPERTY_FIELD_SECTIONS = [
  { value: 'property_details', label: 'Property Details' },
  { value: 'property_location', label: 'Location' },
  { value: 'property_owner', label: 'Owner Details' },
  { value: 'property_approval', label: 'Approval' },
  { value: 'property_group_and_types', label: 'Group & Types' },
  { value: 'property_other_services', label: 'Other Services' },
  { value: 'property_media', label: 'Media' },
];

export const PROPERTY_FIELD_DATA_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'integer', label: 'Integer' },
  { value: 'email', label: 'Email' },
  { value: 'select', label: 'Select' },
  { value: 'file', label: 'File' },
];

export function getSectionLabel(sectionKey, fallback) {
  const match = PROPERTY_FIELD_SECTIONS.find((section) => section.value === sectionKey);
  return match?.label ?? fallback ?? sectionKey;
}
