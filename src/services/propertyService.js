import { API_ENDPOINTS } from '../config/api';
import api from './api';
import { recordTypeLabels } from '../utils/propertyDisplay';

function pickString(...values) {
  for (const value of values) {
    if (value !== null && value !== undefined && value !== '') {
      return value;
    }
  }

  return null;
}

function pickNumber(...values) {
  for (const value of values) {
    if (value !== null && value !== undefined) {
      return value;
    }
  }

  return null;
}

function pickBoolean(...values) {
  for (const value of values) {
    if (value !== null && value !== undefined) {
      return value;
    }
  }

  return null;
}

export function normalizeAdminProperty(raw) {
  const location = raw.property_location;
  const details = raw.property_details;
  const groupAndTypes = raw.property_group_and_types;
  const owner = raw.property_owner;
  const metadata = raw.property_metadata;
  const approval = raw.property_approval;

  const recordType = pickString(raw.property_record_type);

  return {
    property_id: raw.property_id,
    property_reference_id: pickString(raw.property_reference_id),
    property_record_type: recordType,
    property_record_type_label: pickString(
      raw.property_record_type_label,
      recordType ? recordTypeLabels[recordType] : null,
    ),
    property_status: pickString(raw.property_status),
    property_owner_name: pickString(raw.property_owner_name, owner?.property_owner_name) ?? '',
    property_owner_phone: pickString(raw.property_owner_phone, owner?.property_owner_phone) ?? '',
    property_price: pickNumber(raw.property_price) ?? 0,
    property_area: pickNumber(raw.property_area, details?.property_area),
    property_area_unit: pickString(raw.property_area_unit, details?.property_area_unit),
    property_village: pickString(raw.property_village, location?.property_village),
    property_district: pickString(raw.property_district, location?.property_district),
    property_created_at: pickString(raw.property_created_at),
    property_updated_at: pickString(raw.property_updated_at),
    property_residential_type: pickString(
      raw.property_residential_type,
      groupAndTypes?.property_residential_type,
    ),
    property_commercial_type: pickString(
      raw.property_commercial_type,
      groupAndTypes?.property_commercial_type,
    ),
    property_approval_authority: pickString(
      raw.property_approval_authority,
      location?.property_authority,
      approval?.property_approval_authority,
    ),
    created_by_user: raw.created_by_user ?? null,
    property_bedrooms: pickNumber(raw.property_bedrooms, details?.property_bedrooms),
    property_facing: pickString(raw.property_facing, details?.property_facing),
    property_furnishing: pickString(raw.property_furnishing, details?.property_furnishing),
    property_lp_no: pickString(raw.property_lp_no, details?.property_lp_no),
    property_plot_no: pickString(raw.property_plot_no, details?.property_plot_no),
    property_age: pickString(raw.property_age, details?.property_age),
    property_price_per_sqft: pickNumber(raw.property_price_per_sqft, details?.property_price_per_sqft),
    property_registration_area: pickString(
      raw.property_registration_area,
      location?.property_registration_area,
    ),
    property_view_count: pickNumber(raw.property_view_count, metadata?.property_view_count),
    property_lead_count: pickNumber(raw.property_lead_count, metadata?.property_lead_count),
    property_is_featured: pickBoolean(raw.property_is_featured, metadata?.property_is_featured),
    property_mandal: pickString(raw.property_mandal, location?.property_mandal),
    property_panchayati: pickString(raw.property_panchayati, location?.property_panchayati),
    property_gvmc: pickString(raw.property_gvmc, location?.property_gvmc),
    property_vmrda: pickString(raw.property_vmrda, location?.property_vmrda),
    property_nearby_location: pickString(raw.property_nearby_location, location?.property_nearby_location),
    property_custom_nearby_location: pickString(
      raw.property_custom_nearby_location,
      location?.property_custom_nearby_location,
    ),
    property_floor_number: pickString(raw.property_floor_number, details?.property_floor_number),
    property_total_floors: pickString(raw.property_total_floors, details?.property_total_floors),
    property_under: pickString(raw.property_under, details?.property_under),
    property_construction_type: pickString(
      raw.property_construction_type,
      groupAndTypes?.property_construction_type,
    ),
    property_development_type: pickString(
      raw.property_development_type,
      groupAndTypes?.property_development_type,
    ),
    property_owner_email: pickString(raw.property_owner_email, owner?.property_owner_email),
    property_review_remarks: pickString(raw.property_review_remarks, approval?.property_review_remarks),
    property_rejected_reason: pickString(raw.property_rejected_reason, approval?.property_rejected_reason),
    property_resolution_remarks: pickString(
      raw.property_resolution_remarks,
      approval?.property_resolution_remarks,
    ),
  };
}

export async function fetchAdminProperties(params) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  const endpoint = query
    ? `${API_ENDPOINTS.admin.properties}?${query}`
    : API_ENDPOINTS.admin.properties;

  const { data: response } = await api.get(endpoint);

  return {
    ...response,
    data: response.data.map((item) => normalizeAdminProperty(item)),
  };
}

export async function getPropertyDetails(propertyId) {
  const { data } = await api.get(API_ENDPOINTS.admin.propertyDetail(propertyId));
  return data;
}

export async function updateAdminProperty(propertyId, payload) {
  const { data } = await api.put(API_ENDPOINTS.admin.propertyUpdate(propertyId), payload);
  return data;
}

export async function uploadPropertyImage(propertyId, file) {
  const formData = new FormData();
  formData.append('property_image', file);

  const { data } = await api.post(API_ENDPOINTS.properties.uploadImage(propertyId), formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return data;
}

/** @deprecated Use getPropertyDetails */
export const fetchPropertyById = getPropertyDetails;

export async function deletePropertyImage(propertyImageId) {
  const { data } = await api.delete(API_ENDPOINTS.propertyMedia.deleteImage(propertyImageId));
  return data;
}

export async function approveProperty(propertyId, propertyReviewRemarks) {
  const { data } = await api.post(
    API_ENDPOINTS.admin.propertyApprove(propertyId),
    propertyReviewRemarks ? { property_review_remarks: propertyReviewRemarks } : {},
  );
  return data;
}

export async function rejectProperty(propertyId, propertyRejectedReason) {
  const { data } = await api.post(API_ENDPOINTS.admin.propertyReject(propertyId), {
    property_rejected_reason: propertyRejectedReason,
  });
  return data;
}

export async function archiveProperty(propertyId, propertyArchivedReason) {
  const { data } = await api.post(API_ENDPOINTS.admin.propertyArchive(propertyId), {
    property_archived_reason: propertyArchivedReason,
  });
  return data;
}

export async function restoreProperty(propertyId) {
  const { data } = await api.post(API_ENDPOINTS.admin.propertyRestore(propertyId));
  return data;
}

export async function submitPropertyForReview(propertyId) {
  const { data } = await api.post(API_ENDPOINTS.properties.submitForReview(propertyId));
  return data;
}

export async function resolveProperty(propertyId, propertyResolutionRemarks) {
  const { data } = await api.post(API_ENDPOINTS.admin.propertyResolve(propertyId), {
    property_resolution_remarks: propertyResolutionRemarks,
  });
  return data;
}
