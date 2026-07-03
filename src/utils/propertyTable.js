import {
  displayValue,
  formatDate,
  formatPrice,
  hasValue,
  recordTypeLabels,
  statusLabels,
} from './propertyDisplay';

export const PROPERTY_TABLE_COLUMNS = [
  { id: 'property_id', label: 'ID', mandatory: true },
  { id: 'property_reference_id', label: 'Reference ID', mandatory: true },
  { id: 'property_record_type', label: 'Record Type', mandatory: true },
  { id: 'property_status', label: 'Status', mandatory: true },
  { id: 'property_owner_name', label: 'Owner Name', mandatory: true },
  { id: 'property_owner_phone', label: 'Owner Phone', mandatory: true },
  { id: 'property_price', label: 'Price', mandatory: true },
  { id: 'property_area', label: 'Area', mandatory: true },
  { id: 'property_area_unit', label: 'Area Unit', mandatory: true },
  { id: 'property_residential_type', label: 'Residential Type', mandatory: true },
  { id: 'property_commercial_type', label: 'Commercial Type', mandatory: true },
  { id: 'property_village', label: 'Village', mandatory: true },
  { id: 'property_district', label: 'District', mandatory: true },
  { id: 'property_approval_authority', label: 'Approval Authority', mandatory: true },
  { id: 'created_by', label: 'Created By', mandatory: true },
  { id: 'property_created_at', label: 'Created At', mandatory: true },
  { id: 'property_updated_at', label: 'Updated At', mandatory: true },
  { id: 'property_bedrooms', label: 'Bedrooms', mandatory: false },
  { id: 'property_facing', label: 'Facing', mandatory: false },
  { id: 'property_furnishing', label: 'Furnishing', mandatory: false },
  { id: 'property_lp_no', label: 'LP No', mandatory: false },
  { id: 'property_plot_no', label: 'Plot No', mandatory: false },
  { id: 'property_age', label: 'Age', mandatory: false },
  { id: 'property_price_per_sqft', label: 'Price/Sqft', mandatory: false },
  { id: 'property_registration_area', label: 'Registration Area', mandatory: false },
  { id: 'property_view_count', label: 'Views', mandatory: false },
  { id: 'property_lead_count', label: 'Leads', mandatory: false },
  { id: 'property_is_featured', label: 'Featured', mandatory: false },
];

export const MANDATORY_COLUMN_IDS = PROPERTY_TABLE_COLUMNS.filter((column) => column.mandatory).map(
  (column) => column.id,
);

export const OPTIONAL_COLUMN_IDS = PROPERTY_TABLE_COLUMNS.filter((column) => !column.mandatory).map(
  (column) => column.id,
);

export const DEFAULT_VISIBLE_COLUMNS = [...MANDATORY_COLUMN_IDS];

export const COLUMN_VISIBILITY_STORAGE_KEY = 'vizagland_properties_table_columns';

const REVIEW_ACTION_STATUSES = ['draft', 'lead', 'pending_review'];

const RESOLVABLE_STATUSES = [
  'pending_review',
  'request_changes',
  'approved',
  'rejected',
];

export function getPropertyListActions(recordType, status) {
  if (recordType === 'original') {
    return {
      showView: true,
      showApprove: false,
      showReject: false,
      showResolve: false,
      showArchive: false,
      showRestore: false,
      showSubmitForReview: false,
      isReadOnlyOriginal: true,
    };
  }

  const canReview = REVIEW_ACTION_STATUSES.includes(status);

  return {
    showView: true,
    showApprove: canReview,
    showReject: canReview,
    showResolve: RESOLVABLE_STATUSES.includes(status),
    showArchive: status !== 'archived',
    showRestore: status === 'archived',
    showSubmitForReview: status === 'draft' || status === 'lead',
    isReadOnlyOriginal: false,
  };
}

export function getColumnCellValue(property, columnId) {
  switch (columnId) {
    case 'property_id':
      return String(property.property_id);
    case 'property_reference_id':
      return property.property_reference_id;
    case 'property_record_type':
      return recordTypeLabels[property.property_record_type];
    case 'property_status':
      return statusLabels[property.property_status] ?? property.property_status;
    case 'property_owner_name':
      return displayValue(property.property_owner_name);
    case 'property_owner_phone':
      return displayValue(property.property_owner_phone);
    case 'property_price':
      return formatPrice(property.property_price);
    case 'property_area':
      return property.property_area == null ? '—' : String(property.property_area);
    case 'property_area_unit':
      return displayValue(property.property_area_unit);
    case 'property_residential_type':
      return displayValue(property.property_residential_type);
    case 'property_commercial_type':
      return displayValue(property.property_commercial_type);
    case 'property_village':
      return displayValue(property.property_village);
    case 'property_district':
      return displayValue(property.property_district);
    case 'property_approval_authority':
      return displayValue(property.property_approval_authority);
    case 'created_by':
      return displayValue(property.created_by_user?.user_full_name);
    case 'property_created_at':
      return formatDate(property.property_created_at);
    case 'property_updated_at':
      return formatDate(property.property_updated_at);
    case 'property_bedrooms':
      return property.property_bedrooms == null ? '—' : String(property.property_bedrooms);
    case 'property_facing':
      return displayValue(property.property_facing);
    case 'property_furnishing':
      return displayValue(property.property_furnishing);
    case 'property_lp_no':
      return displayValue(property.property_lp_no);
    case 'property_plot_no':
      return displayValue(property.property_plot_no);
    case 'property_age':
      return displayValue(property.property_age);
    case 'property_price_per_sqft':
      return property.property_price_per_sqft == null
        ? '—'
        : new Intl.NumberFormat('en-IN').format(property.property_price_per_sqft);
    case 'property_registration_area':
      return displayValue(property.property_registration_area);
    case 'property_view_count':
      return property.property_view_count == null ? '—' : String(property.property_view_count);
    case 'property_lead_count':
      return property.property_lead_count == null ? '—' : String(property.property_lead_count);
    case 'property_is_featured':
      return property.property_is_featured == null
        ? '—'
        : property.property_is_featured
          ? 'Yes'
          : 'No';
    default:
      return '—';
  }
}

export function normalizeVisibleColumns(columns) {
  if (!Array.isArray(columns)) {
    return DEFAULT_VISIBLE_COLUMNS;
  }

  const validIds = new Set(PROPERTY_TABLE_COLUMNS.map((column) => column.id));
  const visibleSet = new Set(columns.filter((id) => validIds.has(id)));

  MANDATORY_COLUMN_IDS.forEach((id) => visibleSet.add(id));

  return PROPERTY_TABLE_COLUMNS.filter((column) => visibleSet.has(column.id)).map(
    (column) => column.id,
  );
}

export function getVisibleColumnDefs(visibleColumnIds) {
  const visibleSet = new Set(visibleColumnIds);
  return PROPERTY_TABLE_COLUMNS.filter((column) => visibleSet.has(column.id));
}

export function toggleVisibleColumn(visibleColumnIds, columnId) {
  if (MANDATORY_COLUMN_IDS.includes(columnId)) {
    return normalizeVisibleColumns(visibleColumnIds);
  }

  const visibleSet = new Set(visibleColumnIds);

  if (visibleSet.has(columnId)) {
    visibleSet.delete(columnId);
  } else {
    visibleSet.add(columnId);
  }

  return normalizeVisibleColumns([...visibleSet]);
}

export function loadVisibleColumns() {
  try {
    const stored = localStorage.getItem(COLUMN_VISIBILITY_STORAGE_KEY);
    if (!stored) {
      return DEFAULT_VISIBLE_COLUMNS;
    }

    const parsed = JSON.parse(stored);
    const normalized = normalizeVisibleColumns(parsed);

    return normalized.length > 0 ? normalized : DEFAULT_VISIBLE_COLUMNS;
  } catch {
    return DEFAULT_VISIBLE_COLUMNS;
  }
}

export function saveVisibleColumns(columns) {
  localStorage.setItem(COLUMN_VISIBILITY_STORAGE_KEY, JSON.stringify(columns));
}

export function propertyHasExpandableData(property) {
  return [
    property.property_mandal,
    property.property_panchayati,
    property.property_gvmc,
    property.property_vmrda,
    property.property_nearby_location,
    property.property_custom_nearby_location,
    property.property_floor_number,
    property.property_total_floors,
    property.property_under,
    property.property_construction_type,
    property.property_development_type,
    property.property_owner_email,
    property.property_view_count,
    property.property_lead_count,
    property.property_is_featured,
    property.property_review_remarks,
    property.property_rejected_reason,
    property.property_resolution_remarks,
  ].some(hasValue);
}

function escapeCsvValue(value) {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}

export function downloadPropertyTableCsv(properties, visibleColumns, filename) {
  const headers = visibleColumns.map(
    (columnId) => PROPERTY_TABLE_COLUMNS.find((column) => column.id === columnId)?.label ?? columnId,
  );

  const rows = properties.map((property) =>
    visibleColumns.map((columnId) => escapeCsvValue(getColumnCellValue(property, columnId))).join(','),
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadPropertyTableExcel(properties, visibleColumns, filename) {
  const headers = visibleColumns.map(
    (columnId) => PROPERTY_TABLE_COLUMNS.find((column) => column.id === columnId)?.label ?? columnId,
  );

  const tableRows = properties
    .map((property) => {
      const cells = visibleColumns
        .map((columnId) => `<td>${getColumnCellValue(property, columnId)}</td>`)
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');

  const headerRow = headers.map((header) => `<th>${header}</th>`).join('');
  const html = `<table><thead><tr>${headerRow}</tr></thead><tbody>${tableRows}</tbody></table>`;
  const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
