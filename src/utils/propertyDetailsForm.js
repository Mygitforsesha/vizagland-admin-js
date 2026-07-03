export const PROPERTY_AMENITY_OPTIONS = [
  'Parking',
  'Swimming Pool',
  'Gym',
  'Security',
  'Power Backup',
  'Lift',
  'Garden',
  'Club House',
  'Children Play Area',
  'Water Supply',
  'Gas Pipeline',
  'Intercom',
];

export const PROPERTY_AREA_UNIT_OPTIONS = [
  { value: 'sqft', label: 'Sq. Ft.' },
  { value: 'sqm', label: 'Sq. M.' },
  { value: 'acres', label: 'Acres' },
  { value: 'hectares', label: 'Hectares' },
];

function toInputValue(value) {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value);
}

function toOptionalNumber(value) {
  if (value === '' || value === null || value === undefined) {
    return null;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function toOptionalInteger(value) {
  if (value === '' || value === null || value === undefined) {
    return null;
  }

  const parsed = Number.parseInt(String(value), 10);
  return Number.isNaN(parsed) ? null : parsed;
}

export function buildPropertyFormState(property) {
  const details = property.property_details ?? {};
  const location = property.property_location ?? {};
  const owner = property.property_owner ?? {};
  const metadata = property.property_metadata ?? {};
  const approval = property.property_approval ?? {};
  const otherServices = property.property_other_services ?? {};

  return {
    property_price: toInputValue(details.property_price),
    property_price_range: toInputValue(details.property_price_range),
    property_area: toInputValue(details.property_area),
    property_area_unit: toInputValue(details.property_area_unit),
    property_price_per_sqft: toInputValue(details.property_price_per_sqft),
    property_age: toInputValue(details.property_age),
    property_facing: toInputValue(details.property_facing),
    property_total_floors: toInputValue(details.property_total_floors),
    property_floor_number: toInputValue(details.property_floor_number),
    property_furnishing: toInputValue(details.property_furnishing),
    property_under: toInputValue(details.property_under),
    property_lp_no: toInputValue(details.property_lp_no),
    property_plot_no: toInputValue(details.property_plot_no),
    property_year: toInputValue(details.property_year),
    property_bedrooms: toInputValue(details.property_bedrooms),
    property_is_featured: metadata.property_is_featured ? 'yes' : 'no',
    property_seo_url_slug: '',
    property_priority: '',
    property_village: toInputValue(location.property_village),
    property_nearby_location: toInputValue(location.property_nearby_location),
    property_custom_nearby_location: toInputValue(location.property_custom_nearby_location),
    property_district: toInputValue(location.property_district),
    property_mandal: toInputValue(location.property_mandal),
    property_panchayati: toInputValue(location.property_panchayati),
    property_gvmc: toInputValue(location.property_gvmc),
    property_vmrda: toInputValue(location.property_vmrda),
    property_registration_area: toInputValue(location.property_registration_area),
    property_authority: toInputValue(location.property_authority),
    property_latitude: toInputValue(property.property_latitude),
    property_longitude: toInputValue(property.property_longitude),
    property_owner_name: toInputValue(owner.property_owner_name),
    property_owner_phone: toInputValue(owner.property_owner_phone),
    property_owner_email: toInputValue(owner.property_owner_email),
    property_other_service_name: toInputValue(otherServices.property_service_name),
    property_approval_authority: toInputValue(approval.property_approval_authority),
    property_review_remarks: toInputValue(approval.property_review_remarks),
    property_amenities: {},
  };
}

export function buildVerifiedDetailsPayload(form) {
  return {
    property_price: toOptionalNumber(form.property_price),
    property_price_range: form.property_price_range.trim() || null,
    property_area: toOptionalNumber(form.property_area),
    property_area_unit: form.property_area_unit.trim() || null,
    property_price_per_sqft: toOptionalNumber(form.property_price_per_sqft),
    property_age: form.property_age.trim() || null,
    property_facing: form.property_facing.trim() || null,
    property_total_floors: form.property_total_floors.trim() || null,
    property_floor_number: form.property_floor_number.trim() || null,
    property_furnishing: form.property_furnishing.trim() || null,
    property_under: form.property_under.trim() || null,
    property_lp_no: form.property_lp_no.trim() || null,
    property_plot_no: form.property_plot_no.trim() || null,
    property_year: toOptionalInteger(form.property_year),
    property_bedrooms: toOptionalInteger(form.property_bedrooms),
    property_is_featured: form.property_is_featured === 'yes',
  };
}

export function buildLocationDetailsPayload(form) {
  return {
    property_village: form.property_village.trim() || null,
    property_nearby_location: form.property_nearby_location.trim() || null,
    property_custom_nearby_location: form.property_custom_nearby_location.trim() || null,
    property_district: form.property_district.trim() || null,
    property_mandal: form.property_mandal.trim() || null,
    property_panchayati: form.property_panchayati.trim() || null,
    property_gvmc: form.property_gvmc.trim() || null,
    property_vmrda: form.property_vmrda.trim() || null,
    property_registration_area: form.property_registration_area.trim() || null,
    property_authority: form.property_authority.trim() || null,
    property_latitude: toOptionalNumber(form.property_latitude),
    property_longitude: toOptionalNumber(form.property_longitude),
  };
}

export function buildAdminRemarksPayload(form) {
  return {
    property_approval_authority: form.property_approval_authority.trim() || null,
    property_review_remarks: form.property_review_remarks.trim() || null,
  };
}

export function buildOwnerDetailsPayload(form) {
  return {
    property_owner_name: form.property_owner_name.trim() || null,
    property_owner_phone: form.property_owner_phone.trim() || null,
    property_owner_email: form.property_owner_email.trim() || null,
    property_other_service_name: form.property_other_service_name.trim() || null,
  };
}
