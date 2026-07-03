export const ACTIVITY_LOG_TYPE_OPTIONS = [
  { value: 'authentication', label: 'Authentication' },
  { value: 'property', label: 'Property' },
  { value: 'property_review', label: 'Property Review' },
  { value: 'user', label: 'User' },
  { value: 'lead', label: 'Lead' },
  { value: 'follow_up', label: 'Follow Up' },
  { value: 'notification', label: 'Notification' },
  { value: 'report', label: 'Report' },
  { value: 'system', label: 'System' },
  { value: 'duplicate_checker', label: 'Duplicate Checker' },
];

export const activityLogTypeColors = {
  authentication: 'badge-primary',
  property: 'badge-success',
  property_review: 'badge-warning',
  user: 'badge-primary',
  lead: 'badge-neutral',
  follow_up: 'badge-neutral',
  notification: 'badge-primary',
  report: 'badge-neutral',
  system: 'badge-neutral',
  duplicate_checker: 'badge-warning',
};

const ACTIVITY_LOG_LOCATION_PART_FIELDS = [
  'activity_log_road',
  'activity_log_colony',
  'activity_log_suburb',
  'activity_log_village',
  'activity_log_mandal',
  'activity_log_district',
  'activity_log_state',
  'activity_log_pincode',
  'activity_log_country',
];

const NESTED_LOCATION_FIELD_ALIASES = {
  activity_log_latitude: ['latitude'],
  activity_log_longitude: ['longitude'],
  activity_log_road: ['road'],
  activity_log_colony: ['colony'],
  activity_log_suburb: ['suburb'],
  activity_log_village: ['village'],
  activity_log_mandal: ['mandal'],
  activity_log_district: ['district'],
  activity_log_state: ['state'],
  activity_log_pincode: ['pincode'],
  activity_log_country: ['country'],
  activity_log_location_label: ['location_label', 'label'],
  activity_log_google_maps_url: ['google_maps_url', 'maps_url'],
  activity_log_location_source: ['location_source', 'source'],
};

export function getActivityLogDetailPath(entityType, entityId) {
  if (!entityType || entityId === null) {
    return null;
  }

  const normalizedType = entityType.toLowerCase();

  if (normalizedType === 'property') {
    return `/properties/${entityId}`;
  }

  if (normalizedType === 'user') {
    return `/users/${entityId}`;
  }

  return null;
}

function hasActivityLogValue(value) {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === 'number') {
    return !Number.isNaN(value);
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed !== '' && trimmed !== 'null' && trimmed !== 'undefined';
  }

  return true;
}

function readField(source, field) {
  if (!source || typeof source !== 'object') {
    return null;
  }

  if (hasActivityLogValue(source[field])) {
    return source[field];
  }

  const aliases = NESTED_LOCATION_FIELD_ALIASES[field] ?? [];
  for (const alias of aliases) {
    if (hasActivityLogValue(source[alias])) {
      return source[alias];
    }
  }

  return null;
}

function readActivityLogField(sources, field) {
  for (const source of sources) {
    const value = readField(source, field);
    if (hasActivityLogValue(value)) {
      return value;
    }
  }

  return null;
}

function collectActivityLogSources(log) {
  if (!log || typeof log !== 'object') {
    return [];
  }

  const sources = [log];

  if (log.data && typeof log.data === 'object' && !Array.isArray(log.data)) {
    sources.push(log.data);
  }

  if (log.attributes && typeof log.attributes === 'object' && !Array.isArray(log.attributes)) {
    sources.push(log.attributes);
  }

  if (log.activity_log_location && typeof log.activity_log_location === 'object') {
    sources.push(log.activity_log_location);
  }

  if (log.activity_log_metadata && typeof log.activity_log_metadata === 'object') {
    sources.push(log.activity_log_metadata);
  }

  return sources;
}

export function normalizeActivityLogRow(log) {
  if (!log || typeof log !== 'object') {
    return log;
  }

  const sources = collectActivityLogSources(log);
  const primary = sources.find((source) => readField(source, 'activity_log_id') !== null) ?? log;
  const normalized = { ...primary };

  const fields = [
    'activity_log_id',
    'activity_log_user_id',
    'activity_log_user_name',
    'activity_log_type',
    'activity_log_description',
    'activity_log_latitude',
    'activity_log_longitude',
    'activity_log_location_label',
    'activity_log_google_maps_url',
    'activity_log_location_source',
    ...ACTIVITY_LOG_LOCATION_PART_FIELDS,
  ];

  fields.forEach((field) => {
    const value = readActivityLogField(sources, field);
    if (value !== null) {
      normalized[field] = value;
    }
  });

  return normalized;
}

export function parseActivityLogsResponse(response) {
  const payload = response?.data ?? response;

  if (Array.isArray(payload)) {
    return {
      data: payload,
      pagination: response?.pagination ?? null,
    };
  }

  if (payload && typeof payload === 'object' && Array.isArray(payload.data)) {
    return {
      data: payload.data,
      pagination: payload.pagination ?? response?.pagination ?? null,
    };
  }

  return {
    data: [],
    pagination: null,
  };
}

export function getActivityLogLocationLabel(log) {
  const normalized = normalizeActivityLogRow(log);

  if (hasActivityLogValue(normalized.activity_log_location_label)) {
    return String(normalized.activity_log_location_label).trim();
  }

  const parts = ACTIVITY_LOG_LOCATION_PART_FIELDS
    .map((field) => normalized[field])
    .filter(hasActivityLogValue)
    .map((value) => String(value).trim());

  return parts.length > 0 ? parts.join(', ') : null;
}

export function hasActivityLogCoordinates(log) {
  const normalized = normalizeActivityLogRow(log);

  return (
    hasActivityLogValue(normalized.activity_log_latitude)
    && hasActivityLogValue(normalized.activity_log_longitude)
  );
}

export function buildActivityLogGoogleMapsUrl(log) {
  const normalized = normalizeActivityLogRow(log);

  if (!hasActivityLogCoordinates(normalized)) {
    return null;
  }

  if (hasActivityLogValue(normalized.activity_log_google_maps_url)) {
    return String(normalized.activity_log_google_maps_url).trim();
  }

  return `https://www.google.com/maps?q=${normalized.activity_log_latitude},${normalized.activity_log_longitude}`;
}

export function getActivityLogLocationTooltip(log, displayText) {
  const normalized = normalizeActivityLogRow(log);
  const parts = [displayText];

  if (normalized.activity_log_location_source === 'user_current_location') {
    parts.push('Current user location used for this older activity');
  }

  return parts.filter(Boolean).join('\n\n');
}

export function hasActivityLogLocation(log) {
  const normalized = normalizeActivityLogRow(log);

  return Boolean(getActivityLogLocationLabel(normalized) || hasActivityLogCoordinates(normalized));
}
